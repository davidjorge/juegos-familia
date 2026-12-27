import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { audio } from '../audio/sfx';
import type { Profile } from '../types';
import { avatarSvg } from './avatars';

/** Inserta un SVG en línea; el tamaño lo da la clase CSS. */
export function Svg({ src, class: cls = '' }: { src: string; class?: string }) {
  return <span class={`svg ${cls}`} dangerouslySetInnerHTML={{ __html: src }} />;
}

interface IconButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
  class?: string;
}

/** Botón redondo de ícono con sonido de toque. */
export function IconButton({ icon, label, onClick, class: cls = '' }: IconButtonProps) {
  return (
    <button
      class={`icon-btn ${cls}`}
      aria-label={label}
      onClick={() => {
        audio.play('tap');
        onClick();
      }}
    >
      <Svg src={icon} />
    </button>
  );
}

/** Botón que solo responde tras mantenerlo presionado: candado para adultos. */
export function HoldButton({ icon, label, onHold, ms = 3000 }: { icon: string; label: string; onHold: () => void; ms?: number }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(0);
  const stop = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };
  const start = () => {
    setHolding(true);
    timer.current = window.setTimeout(() => {
      setHolding(false);
      onHold();
    }, ms);
  };
  return (
    <button
      class={`icon-btn hold-btn ${holding ? 'holding' : ''}`}
      style={{ '--hold-ms': `${ms}ms` }}
      aria-label={label}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
    >
      <Svg src={icon} />
    </button>
  );
}

export function AvatarBadge({ profile, class: cls = '' }: { profile: Pick<Profile, 'avatar' | 'color'>; class?: string }) {
  return (
    <span class={`avatar ${cls}`} style={{ background: profile.color }}>
      <Svg src={avatarSvg(profile.avatar)} />
    </span>
  );
}

export function Screen({ class: cls = '', children }: { class?: string; children: ComponentChildren }) {
  return <div class={`screen ${cls}`}>{children}</div>;
}
