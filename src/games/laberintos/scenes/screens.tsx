import { useEffect, useRef, useState } from 'preact/hooks';
import type { AudioApi, Sticker } from '../../../platform/types';
import { IconButton, Screen, Svg } from '../../../platform/ui/components';
import { icons } from '../../../platform/ui/icons';
import { AGES, getLevels, type BuiltLevel, type LevelDef } from '../core/levels';
import { E, N, S, W } from '../core/maze';
import { hasBonus, isDone, isUnlocked, nextLevel, type LabProgress, type LabSelection } from '../core/progress';
import { getTheme, THEMES, type Theme } from '../themes';
import { createPlayScene, type PlayResult, type PlayScene } from './playScene';

// ---------- Preparar partida ----------

interface SetupProps {
  sel: LabSelection;
  audio: AudioApi;
  onChange(sel: LabSelection): void;
  onPlay(): void;
  onCreate(): void;
  onExit(): void;
}

export function Setup({ sel, audio, onChange, onPlay, onCreate, onExit }: SetupProps) {
  const theme = getTheme(sel.theme);
  const pick = (next: LabSelection, say: string) => {
    audio.play('tap');
    audio.say(say);
    onChange(next);
  };
  return (
    <Screen class="lab-setup">
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Salir del juego" onClick={onExit} />
      </div>
      <div class="lab-row">
        {THEMES.map((t) => (
          <button
            key={t.id}
            class={`lab-choice lab-theme ${t.id === sel.theme ? 'selected' : ''}`}
            style={{ background: t.colors.bg }}
            aria-label={`Tema ${t.name}`}
            onClick={() => pick({ ...sel, theme: t.id, character: t.characters[0].id }, t.name)}
          >
            <Svg src={t.icon} />
          </button>
        ))}
      </div>
      <div class="lab-row">
        {theme.characters.map((c) => (
          <button
            key={c.id}
            class={`lab-choice ${c.id === sel.character ? 'selected' : ''}`}
            aria-label={c.name}
            onClick={() => pick({ ...sel, character: c.id }, c.name)}
          >
            <Svg src={c.svg} />
          </button>
        ))}
      </div>
      <div class="lab-row">
        {AGES.map((a) => (
          <button
            key={a}
            class={`lab-choice lab-age ${a === sel.age ? 'selected' : ''}`}
            aria-label={`${a} años`}
            onClick={() => pick({ ...sel, age: a }, `${a} años`)}
          >
            {a}
          </button>
        ))}
      </div>
      <div class="lab-setup-actions">
        <IconButton icon={icons.pencil} label="Crear laberintos" class="lab-create-btn" onClick={onCreate} />
        <button
          class="lab-play-btn"
          aria-label="Jugar"
          onClick={() => {
            audio.play('tap');
            onPlay();
          }}
        >
          <Svg src={icons.play} />
        </button>
      </div>
    </Screen>
  );
}

// ---------- Mapa de niveles ----------

interface MapProps {
  sel: LabSelection;
  progress: LabProgress;
  audio: AudioApi;
  unlockAll: boolean;
  onPick(index: number): void;
  onBack(): void;
}

const TYPE_ICON = { solve: icons.path, build: icons.puzzle, code: icons.arrows };

export function LevelMap({ sel, progress, audio, unlockAll, onPick, onBack }: MapProps) {
  const theme = getTheme(sel.theme);
  const levels = getLevels(sel.age);
  const current = nextLevel(progress, sel.age, levels.length);
  const character = theme.characters.find((c) => c.id === sel.character) ?? theme.characters[0];
  return (
    <Screen class="lab-map">
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Volver" onClick={onBack} />
      </div>
      <div class="corner corner-right lab-map-who">
        <Svg src={character.svg} />
        <span class="lab-age-badge">{sel.age}</span>
      </div>
      <div class="lab-nodes" style={{ '--theme': theme.colors.bg }}>
        {levels.map((level, i) => {
          const done = isDone(progress, sel.age, i);
          const open = unlockAll || isUnlocked(progress, sel.age, i);
          const state = done ? 'done' : open ? 'open' : 'locked';
          return (
            <button
              key={i}
              class={`lab-node ${state} ${i === current && !done ? 'current' : ''}`}
              disabled={!open}
              aria-label={`Nivel ${i + 1}`}
              onClick={() => {
                audio.play('tap');
                onPick(i);
              }}
            >
              <Svg src={open ? TYPE_ICON[level.type] : icons.lock} />
              {done && <Svg src={icons.star} class="lab-node-star" />}
              {hasBonus(progress, sel.age, i) && <Svg src={icons.star} class="lab-node-star lab-node-bonus" />}
            </button>
          );
        })}
      </div>
    </Screen>
  );
}

// ---------- Partida ----------

/** Frase que se dice al empezar el nivel. */
function instruction(def: LevelDef, theme: Theme): string {
  if (def.type === 'code') return 'Pon las flechas para llegar a la meta';
  if (def.type === 'build') return def.rotate ? 'Toca las piezas para girarlas y arma el camino' : 'Arma el camino';
  if (def.enemies) return 'Cuidado con los obstáculos';
  if (def.doors) return 'Busca la llave para abrir la puerta';
  if (def.collect) return `Junta ${theme.itemName}`;
  return 'Sigue el camino';
}

const CHEERS = ['¡Muy bien!', '¡Excelente!', '¡Lo lograste!', '¡Bravo!'];
const ARROWS = [
  { bit: N, icon: icons.up, label: 'Arriba' },
  { bit: W, icon: icons.left, label: 'Izquierda' },
  { bit: S, icon: icons.down, label: 'Abajo' },
  { bit: E, icon: icons.right, label: 'Derecha' },
];
const MAX_MOVES = 12;
/** Alto del panel de flechas, reservado en el tablero. */
const CODE_PANEL = 196;

interface PlayProps {
  level: BuiltLevel;
  theme: Theme;
  characterId: string;
  audio: AudioApi;
  hasNext: boolean;
  /** Guarda el avance y devuelve la calcomanía nueva, si tocó una. */
  onWin(result: PlayResult): Promise<Sticker | null>;
  onNext(): void;
  onMap(): void;
}

export function Play({ level, theme, characterId, audio, hasNext, onWin, onNext, onMap }: PlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scene = useRef<PlayScene | null>(null);
  const [won, setWon] = useState<PlayResult | null>(null);
  const [sticker, setSticker] = useState<Sticker | null>(null);
  const isCode = level.def.type === 'code';

  // Programa de flechas.
  const [moves, setMoves] = useState<number[]>([]);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);
  const [failed, setFailed] = useState(-1);

  useEffect(() => {
    scene.current = createPlayScene({
      canvas: canvasRef.current!,
      level,
      theme,
      characterId,
      audio,
      bottomInset: isCode ? CODE_PANEL : 0,
      onWin: (result) => {
        setWon(result);
        setRunning(false);
        audio.say(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
        void onWin(result).then(setSticker);
      },
      onProgram: (event) => {
        if (event.type === 'step') return setStep(event.index);
        setRunning(false);
        setStep(-1);
        setFailed(event.index);
      },
    });
    audio.say(instruction(level.def, theme));
    return () => scene.current?.destroy();
  }, []);

  const edit = (next: number[]) => {
    audio.play('tap');
    setFailed(-1);
    setMoves(next);
  };

  return (
    <div class="lab-play">
      <canvas ref={canvasRef} />
      <div class="corner corner-left">
        <IconButton icon={icons.grid} label="Mapa de niveles" onClick={onMap} />
      </div>

      {isCode && !won && (
        <div class="lab-code" style={{ height: `${CODE_PANEL}px` }}>
          <div class="lab-code-seq" aria-label="Secuencia de flechas">
            {Array.from({ length: MAX_MOVES }, (_, i) => {
              const arrow = ARROWS.find((a) => a.bit === moves[i]);
              const state = i === failed ? 'failed' : i === step ? 'active' : '';
              return (
                <span key={i} class={`lab-code-slot ${arrow ? 'filled' : ''} ${state}`}>
                  {arrow && <Svg src={arrow.icon} />}
                </span>
              );
            })}
          </div>
          <div class="lab-code-keys">
            {ARROWS.map((a) => (
              <button
                key={a.bit}
                class="lab-code-key"
                aria-label={a.label}
                disabled={running || moves.length >= MAX_MOVES}
                onClick={() => edit([...moves, a.bit])}
              >
                <Svg src={a.icon} />
              </button>
            ))}
            <button class="lab-code-key lab-code-erase" aria-label="Borrar la última flecha" disabled={running || !moves.length} onClick={() => edit(moves.slice(0, -1))}>
              <Svg src={icons.erase} />
            </button>
            <button
              class="lab-code-key lab-code-run"
              aria-label="Ejecutar"
              disabled={running || !moves.length}
              onClick={() => {
                audio.play('tap');
                setFailed(-1);
                setRunning(true);
                scene.current?.run(moves);
              }}
            >
              <Svg src={icons.play} />
            </button>
          </div>
        </div>
      )}

      {won && (
        <div class="lab-win">
          <div class="lab-win-stars">
            <Svg src={icons.star} class="lab-win-star" />
            {won.perfect && <Svg src={icons.star} class="lab-win-star lab-win-bonus" />}
          </div>
          {sticker && (
            <span class="lab-win-sticker" aria-label="Calcomanía nueva">
              <Svg src={sticker.svg} />
            </span>
          )}
          <div class="lab-win-actions">
            <IconButton icon={icons.grid} label="Mapa de niveles" onClick={onMap} />
            {hasNext && <IconButton icon={icons.next} label="Siguiente nivel" class="lab-next" onClick={onNext} />}
          </div>
        </div>
      )}
    </div>
  );
}
