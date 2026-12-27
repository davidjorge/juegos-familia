import { getSetting } from '../settings';
import type { AudioApi, SfxName } from '../types';

let ctx: AudioContext | null = null;

function audioCtx(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** iOS solo permite audio después de un toque: se activa con el primero. */
export function unlockAudioOnFirstTouch(): void {
  window.addEventListener('pointerdown', () => audioCtx(), { once: true });
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.18, slideTo?: number) {
  const ac = audioCtx();
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const SOUNDS: Record<SfxName, () => void> = {
  tap: () => tone(520, 0, 0.09, 'triangle', 0.15),
  pick: () => tone(440, 0, 0.1, 'sine', 0.15, 660),
  snap: () => { tone(660, 0, 0.09, 'triangle'); tone(990, 0.07, 0.14, 'triangle'); },
  nope: () => tone(300, 0, 0.18, 'sine', 0.12, 220),
  step: () => tone(700, 0, 0.05, 'sine', 0.05),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.2)),
  collect: () => { tone(880, 0, 0.08, 'triangle', 0.16); tone(1320, 0.06, 0.16, 'triangle', 0.16); },
  door: () => [392, 523, 784].forEach((f, i) => tone(f, i * 0.08, 0.2, 'triangle', 0.17)),
  hit: () => tone(260, 0, 0.26, 'sawtooth', 0.09, 130),
  rotate: () => tone(600, 0, 0.07, 'sine', 0.12, 760),
  warp: () => [330, 494, 740, 988].forEach((f, i) => tone(f, i * 0.05, 0.16, 'sine', 0.15, f * 1.5)),
};

/** Voz en español del dispositivo, prefiriendo la de México. */
function spanishVoice(): SpeechSynthesisVoice | undefined {
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('es'));
  const rank = (v: SpeechSynthesisVoice) => ['es-mx', 'es-us', 'es-419', 'es-es'].indexOf(v.lang.toLowerCase().replace('_', '-'));
  return voices.sort((a, b) => (rank(a) < 0 ? 9 : rank(a)) - (rank(b) < 0 ? 9 : rank(b)))[0];
}

export const audio: AudioApi = {
  play(name) {
    if (getSetting('muted')) return;
    try {
      SOUNDS[name]();
    } catch {
      // Sin audio disponible: el juego sigue en silencio.
    }
  },
  say(text) {
    if (getSetting('muted') || getSetting('voiceOff') || !('speechSynthesis' in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      const voice = spanishVoice();
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? 'es-MX';
      u.rate = 0.95;
      u.pitch = 1.1;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch {
      // Sin voz disponible.
    }
  },
};
