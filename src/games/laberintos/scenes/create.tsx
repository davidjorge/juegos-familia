import { useEffect, useRef, useState } from 'preact/hooks';
import type { AudioApi, Profile } from '../../../platform/types';
import { AvatarBadge, HoldButton, IconButton, Screen, Svg } from '../../../platform/ui/components';
import { icons } from '../../../platform/ui/icons';
import type { CustomMaze } from '../core/levels';
import { DIRS } from '../core/maze';
import { DOOR_COLORS } from '../core/objects';
import { doorSvg, keySvg, PORTAL_SVG } from '../render/draw';
import type { Theme } from '../themes';
import { createEditorScene, type EditorScene, type EditorState, type Tool } from './editorScene';

/** Laberinto guardado en el documento compartido del juego. */
export interface SavedMaze extends CustomMaze {
  id: string;
  author: Pick<Profile, 'id' | 'name' | 'avatar' | 'color'>;
  createdAt: number;
}

export interface CreatedDoc {
  v: 1;
  mazes: SavedMaze[];
}

export const emptyCreated = (): CreatedDoc => ({ v: 1, mazes: [] });
/** Se conservan los más recientes. */
export const MAX_SAVED = 30;

/**
 * Tamaños de cuadrícula del editor: el de la edad y, después, los más
 * grandes (con casillas más chicas).
 */
export function editorSizes(age: number): { w: number; h: number }[] {
  const byAge: Record<number, [number, number]> = { 3: [4, 3], 4: [5, 4], 5: [6, 4], 6: [7, 5], 7: [8, 5] };
  const [w, h] = byAge[age] ?? byAge[4];
  const bigger = [[9, 6], [12, 8], [15, 10]].filter(([bw]) => bw > w);
  return [[w, h], ...bigger].map(([sw, sh]) => ({ w: sw, h: sh }));
}

/** Miniatura del laberinto como SVG. */
function preview(m: CustomMaze, theme: Theme): string {
  const lines = m.tiles
    .flatMap((mask, c) => {
      const x = (c % m.w) * 10 + 5, y = Math.floor(c / m.w) * 10 + 5;
      return DIRS.filter((d) => mask & d.bit).map((d) => `M${x} ${y} l${d.dx * 5} ${d.dy * 5}`);
    })
    .join(' ');
  const dot = (c: number, color: string, r = 3.6) =>
    `<circle cx="${(c % m.w) * 10 + 5}" cy="${Math.floor(c / m.w) * 10 + 5}" r="${r}" fill="${color}" stroke="#fff" stroke-width="${r / 3}"/>`;
  const square = (c: number, color: string) =>
    `<rect x="${(c % m.w) * 10 + 1.5}" y="${Math.floor(c / m.w) * 10 + 1.5}" width="7" height="7" rx="1.5" fill="${color}" stroke="#fff" stroke-width="0.9"/>`;
  const objects = [
    ...(m.portals ?? []).map((c) => dot(c, '#5E35B1', 3)),
    ...(m.doors ?? []).flatMap((d) => [square(d.cell, DOOR_COLORS[d.color]), dot(d.key, DOOR_COLORS[d.color], 2)]),
    ...(m.items ?? []).map((c) => dot(c, '#FF9800', 2)),
    ...(m.enemies ?? []).map((c) => dot(c, '#3b3b3b', 2.4)),
  ].join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m.w * 10} ${m.h * 10}">` +
    `<path d="${lines}" stroke="${theme.colors.roadEdge}" stroke-width="6" stroke-linecap="round" fill="none"/>` +
    `<path d="${lines}" stroke="${theme.colors.road}" stroke-width="4" stroke-linecap="round" fill="none"/>` +
    objects + dot(m.start, '#4CAF50') + dot(m.goal, '#FFC107') +
    `</svg>`
  );
}

interface ListProps {
  mazes: SavedMaze[];
  profile: Profile;
  theme: Theme;
  audio: AudioApi;
  onNew(): void;
  onPlay(maze: SavedMaze): void;
  onDelete(maze: SavedMaze): void;
  onBack(): void;
}

/** Laberintos creados por todos los perfiles, más el botón para crear uno. */
export function CreatedList({ mazes, profile, theme, audio, onNew, onPlay, onDelete, onBack }: ListProps) {
  return (
    <Screen class="lab-created">
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Volver" onClick={onBack} />
      </div>
      <div class="lab-created-grid">
        <button
          class="lab-card lab-card-new"
          aria-label="Crear un laberinto"
          onClick={() => {
            audio.play('tap');
            onNew();
          }}
        >
          <Svg src={icons.plus} />
        </button>
        {mazes.map((m) => (
          <div key={m.id} class="lab-card" style={{ background: theme.colors.bg }}>
            <button
              class="lab-card-play"
              aria-label={`Jugar el laberinto de ${m.author.name}`}
              onClick={() => {
                audio.play('tap');
                onPlay(m);
              }}
            >
              <Svg src={preview(m, theme)} />
            </button>
            <AvatarBadge profile={m.author} class="avatar-sm lab-card-author" />
            {m.author.id === profile.id && (
              <span class="lab-card-delete">
                <HoldButton icon={icons.trash} label="Borrar: mantén presionado" ms={1200} onHold={() => onDelete(m)} />
              </span>
            )}
          </div>
        ))}
      </div>
    </Screen>
  );
}

interface EditorProps {
  sizes: { w: number; h: number }[];
  theme: Theme;
  characterId: string;
  audio: AudioApi;
  onDone(maze: CustomMaze): void;
  onBack(): void;
}

/** Alto de la barra de herramientas, reservado en el tablero. */
const TOOLBAR = 104;

/** Editor: dibujar el camino con el dedo y poner objetos sobre él. */
export function Editor({ sizes, theme, characterId, audio, onDone, onBack }: EditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scene = useRef<EditorScene | null>(null);
  const [state, setState] = useState<EditorState>({ playable: false, nextDoor: { kind: 'door', color: 0 } });
  const [tool, setTool] = useState<Tool>('path');
  const [size, setSize] = useState(0);

  useEffect(() => {
    scene.current = createEditorScene({
      canvas: canvasRef.current!, ...sizes[0], theme, characterId, audio, bottomInset: TOOLBAR, onChange: setState,
    });
    audio.say('Dibuja tu camino con el dedo');
    return () => scene.current?.destroy();
  }, []);

  const next = state.nextDoor;
  const tools: { id: Tool; icon: string; label: string; off?: boolean }[] = [
    { id: 'path', icon: icons.path, label: 'Camino' },
    { id: 'item', icon: theme.item, label: theme.itemName.replace(/^las? |^los? /, '').replace(/^./, (c) => c.toUpperCase()) },
    {
      id: 'door',
      icon: next?.kind === 'key' ? keySvg(DOOR_COLORS[next.color]) : doorSvg(DOOR_COLORS[next?.color ?? 0]),
      label: next?.kind === 'key' ? 'Llave' : 'Puerta',
      off: !next,
    },
    { id: 'enemy', icon: theme.enemy, label: 'Obstáculo' },
    { id: 'portal', icon: PORTAL_SVG, label: 'Teletransportador' },
  ];

  const pick = (t: Tool, label: string) => {
    audio.play('tap');
    audio.say(label);
    setTool(t);
    scene.current?.setTool(t);
  };

  const grow = () => {
    const to = (size + 1) % sizes.length;
    audio.play('tap');
    setSize(to);
    scene.current?.resize(sizes[to].w, sizes[to].h);
  };

  return (
    <div class="lab-play">
      <canvas ref={canvasRef} />
      <div class="corner corner-left">
        <IconButton icon={icons.back} label="Volver" onClick={onBack} />
      </div>
      <div class="corner corner-right lab-editor-actions">
        <IconButton icon={icons.trash} label="Borrar todo" onClick={() => scene.current?.clear()} />
        <IconButton
          icon={icons.play}
          label="Jugar mi laberinto"
          class={`lab-next ${state.playable ? '' : 'disabled'}`}
          onClick={() => {
            const maze = scene.current?.getMaze();
            if (maze) onDone(maze);
          }}
        />
      </div>
      <div class="lab-tools" style={{ height: `${TOOLBAR}px` }}>
        {tools.map((t) => (
          <button
            key={t.id}
            class={`lab-tool ${tool === t.id ? 'active' : ''} ${t.off ? 'off' : ''}`}
            aria-label={t.label}
            aria-pressed={tool === t.id}
            onClick={() => pick(t.id, t.label)}
          >
            <Svg src={t.icon} />
          </button>
        ))}
        {sizes.length > 1 && (
          <button class="lab-tool lab-tool-size" aria-label="Cambiar el tamaño del laberinto" onClick={grow}>
            <Svg src={icons.grid} />
            <span>
              {sizes[size].w}×{sizes[size].h}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
