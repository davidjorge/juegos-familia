import { clamp, createLoop, easeInOut, fitCanvas, loadSvg } from '../../../platform/engine';
import type { AudioApi } from '../../../platform/types';
import { CUSTOM_MAX, customLevel, type CustomMaze } from '../core/levels';
import { DIRS } from '../core/maze';
import { DOOR_COLORS } from '../core/objects';
import { doorSvg, drawShadow, drawSprite, drawTile, HAND_SVG, keySvg, PORTAL_SVG, roundRect } from '../render/draw';
import type { Theme } from '../themes';

/** Herramientas del editor: dibujar camino o poner un tipo de objeto. */
export type Tool = 'path' | 'item' | 'door' | 'enemy' | 'portal';

export interface EditorState {
  /** El laberinto ya se puede jugar y ganar. */
  playable: boolean;
  /** Lo siguiente que pone la herramienta de puertas, o null si ya no caben más. */
  nextDoor: { kind: 'door' | 'key'; color: number } | null;
}

export interface EditorOptions {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
  theme: Theme;
  characterId: string;
  audio: AudioApi;
  /** Espacio reservado abajo para la barra de herramientas. */
  bottomInset?: number;
  onChange(state: EditorState): void;
}

export interface EditorScene {
  destroy(): void;
  clear(): void;
  setTool(tool: Tool): void;
  /** Cambia el tamaño de la cuadrícula; conserva lo dibujado que quepa. */
  resize(w: number, h: number): void;
  /** El laberinto, o null si todavía no se puede ganar. */
  getMaze(): CustomMaze | null;
}

interface DraftDoor {
  cell: number;
  /** null mientras falta poner su llave. */
  key: number | null;
  color: number;
}

interface Sprites {
  character: HTMLImageElement;
  goal: HTMLImageElement;
  hand: HTMLImageElement;
  item: HTMLImageElement;
  enemy: HTMLImageElement;
  portal: HTMLImageElement;
  keys: HTMLImageElement[];
  doors: HTMLImageElement[];
}

/**
 * Editor del modo crear. Con la herramienta de camino, arrastrar el dedo
 * dibuja camino entre casillas vecinas y tocar una casilla la borra. El
 * personaje queda donde empezó el primer trazo y la meta donde terminó;
 * trazar desde la meta la lleva más lejos. Con las demás herramientas, tocar
 * una casilla del camino pone el objeto, y tocarlo otra vez lo quita.
 */
export function createEditorScene(o: EditorOptions): EditorScene {
  const { canvas, theme, audio } = o;
  const ctx = canvas.getContext('2d')!;
  let w = o.w, h = o.h;
  let tiles = new Array<number>(w * h).fill(0);
  let start: number | null = null;
  let goal: number | null = null;
  let items: number[] = [];
  let enemies: number[] = [];
  let portals: number[] = [];
  let doors: DraftDoor[] = [];
  let tool: Tool = 'path';

  let sprites: Sprites | null = null;
  let stroke: { first: number; last: number; moved: boolean } | null = null;
  let view = { w: 0, h: 0 };
  let cell = 1, ox = 0, oy = 0;
  let time = 0;
  let idle = 0;

  const character = theme.characters.find((c) => c.id === o.characterId) ?? theme.characters[0];
  void Promise.all([
    loadSvg(character.svg), loadSvg(theme.goal), loadSvg(HAND_SVG), loadSvg(theme.item), loadSvg(theme.enemy), loadSvg(PORTAL_SVG),
    Promise.all(DOOR_COLORS.map((c) => loadSvg(keySvg(c)))),
    Promise.all(DOOR_COLORS.map((c) => loadSvg(doorSvg(c)))),
  ]).then(([c, g, hand, item, enemy, portal, keys, doorImgs]) => {
    sprites = { character: c, goal: g, hand, item, enemy, portal, keys, doors: doorImgs };
  });

  /** Lo dibujado hasta ahora. Las puertas sin llave y un portal sin pareja no cuentan. */
  function draft(): CustomMaze | null {
    if (start === null || goal === null) return null;
    return {
      w, h, tiles: [...tiles], start, goal,
      items: [...items],
      doors: doors.flatMap((d) => (d.key === null ? [] : [{ cell: d.cell, key: d.key, color: d.color }])),
      enemies: [...enemies],
      portals: portals.length === 2 ? [...portals] : [],
    };
  }

  function state(): EditorState {
    const maze = draft();
    const pending = doors.find((d) => d.key === null);
    const free = DOOR_COLORS.findIndex((_, i) => !doors.some((d) => d.color === i));
    return {
      playable: maze !== null && customLevel(maze) !== null,
      nextDoor: pending ? { kind: 'key', color: pending.color } : free >= 0 && doors.length < CUSTOM_MAX.doors ? { kind: 'door', color: free } : null,
    };
  }
  const notify = () => o.onChange(state());

  const center = (c: number) => ({ x: ox + ((c % w) + 0.5) * cell, y: oy + (Math.floor(c / w) + 0.5) * cell });

  function cellAt(e: PointerEvent): number | null {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left - ox) / cell), y = Math.floor((e.clientY - r.top - oy) / cell);
    return x >= 0 && y >= 0 && x < w && y < h ? y * w + x : null;
  }

  // ---------- Objetos ----------

  function objectAt(c: number): Exclude<Tool, 'path'> | null {
    if (items.includes(c)) return 'item';
    if (enemies.includes(c)) return 'enemy';
    if (portals.includes(c)) return 'portal';
    if (doors.some((d) => d.cell === c || d.key === c)) return 'door';
    return null;
  }

  /** Quita lo que haya en la casilla; una puerta se va junto con su llave. */
  function removeAt(c: number) {
    items = items.filter((x) => x !== c);
    enemies = enemies.filter((x) => x !== c);
    portals = portals.filter((x) => x !== c);
    doors = doors.filter((d) => d.cell !== c && d.key !== c);
  }

  /** Quita los objetos que quedaron sin camino debajo, o sobre el inicio o la meta. */
  function prune() {
    const gone = (c: number) => !tiles[c] || c === start || c === goal;
    items = items.filter((c) => !gone(c));
    enemies = enemies.filter((c) => !gone(c));
    portals = portals.filter((c) => !gone(c));
    doors = doors.filter((d) => !gone(d.cell) && (d.key === null || !gone(d.key)));
  }

  /** Pone el objeto de la herramienta en la casilla. Devuelve false si no se pudo. */
  function place(c: number): boolean {
    if (!tiles[c] || c === start || c === goal) return false;
    const had = objectAt(c);
    removeAt(c);
    // Tocar un objeto con su misma herramienta solo lo quita.
    if (had === tool) return true;
    switch (tool) {
      case 'item':
        if (items.length >= CUSTOM_MAX.items) return false;
        items.push(c);
        return true;
      case 'enemy':
        if (enemies.length >= CUSTOM_MAX.enemies) return false;
        enemies.push(c);
        return true;
      case 'portal':
        // Solo hay una pareja: el tercero reemplaza al más viejo.
        if (portals.length >= 2) portals.shift();
        portals.push(c);
        return true;
      case 'door': {
        const next = state().nextDoor;
        if (!next) return false;
        if (next.kind === 'key') doors.find((d) => d.key === null)!.key = c;
        else doors.push({ cell: c, key: null, color: next.color });
        return true;
      }
      default:
        return false;
    }
  }

  // ---------- Camino ----------

  function connect(a: number, b: number) {
    const dx = (b % w) - (a % w), dy = Math.floor(b / w) - Math.floor(a / w);
    const dir = DIRS.find((d) => d.dx === dx && d.dy === dy);
    if (!dir) return;
    tiles[a] |= dir.bit;
    tiles[b] |= dir.opp;
  }

  function erase(c: number) {
    for (const d of DIRS) {
      if (!(tiles[c] & d.bit)) continue;
      const n = (Math.floor(c / w) + d.dy) * w + (c % w) + d.dx;
      tiles[n] &= ~d.opp;
    }
    tiles[c] = 0;
    if (start !== null && !tiles[start]) start = null;
    if (goal !== null && !tiles[goal]) goal = null;
    prune();
  }

  // ---------- Entrada ----------

  function onDown(e: PointerEvent) {
    const c = cellAt(e);
    if (c === null || stroke) return;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Puntero no capturable: se sigue sin captura.
    }
    stroke = { first: c, last: c, moved: false };
    idle = 0;
  }

  function onMove(e: PointerEvent) {
    const c = cellAt(e);
    if (!stroke || tool !== 'path' || c === null || c === stroke.last) return;
    // Avanza casilla por casilla hasta la del dedo, primero en horizontal.
    while (stroke.last !== c) {
      const lx = stroke.last % w, ly = Math.floor(stroke.last / w);
      const cx = c % w, cy = Math.floor(c / w);
      const next = lx !== cx ? ly * w + lx + Math.sign(cx - lx) : (ly + Math.sign(cy - ly)) * w + lx;
      connect(stroke.last, next);
      stroke.last = next;
    }
    stroke.moved = true;
    audio.play('step');
  }

  function onUp() {
    if (!stroke) return;
    const { first, last, moved } = stroke;
    stroke = null;
    if (tool !== 'path') {
      audio.play(place(first) ? 'snap' : 'nope');
    } else if (!moved) {
      if (tiles[first]) {
        erase(first);
        audio.play('pick');
      }
    } else {
      if (start === null) start = first;
      // La meta solo se mueve al alargar el camino desde ella; un callejón nuevo no la cambia.
      if ((goal === null || first === goal) && last !== start) goal = last;
      prune();
      audio.play('snap');
    }
    notify();
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  // ---------- Dibujo ----------

  function draw() {
    const c = theme.colors;
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, view.w, view.h);

    // Casillas vacías como huellas claras, para que se vea dónde dibujar.
    for (let i = 0; i < w * h; i++) {
      const x = ox + (i % w) * cell, y = oy + Math.floor(i / w) * cell;
      if (tiles[i]) {
        drawTile(ctx, x, y, cell, tiles[i], theme);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        roundRect(ctx, x + cell * 0.06, y + cell * 0.06, cell * 0.88, cell * 0.88, cell * 0.14);
        ctx.fill();
      }
    }
    if (!sprites) return;
    const s = sprites;

    const bob = Math.sin(time * 3) * cell * 0.025;
    // Lo que está a medias (puerta sin llave, portal sin pareja) parpadea.
    const half = 0.45 + 0.3 * Math.sin(time * 6);

    ctx.globalAlpha = portals.length === 2 ? 1 : half;
    for (const p of portals) {
      const at = center(p);
      ctx.save();
      ctx.translate(at.x, at.y);
      ctx.rotate(time * 2.2);
      ctx.drawImage(s.portal, -cell * 0.41, -cell * 0.41, cell * 0.82, cell * 0.82);
      ctx.restore();
    }
    for (const d of doors) {
      ctx.globalAlpha = d.key === null ? half : 1;
      const at = center(d.cell);
      drawSprite(ctx, s.doors[d.color], at.x, at.y, cell * 0.94);
      if (d.key !== null) {
        const key = center(d.key);
        drawSprite(ctx, s.keys[d.color], key.x, key.y + bob * 2, cell * 0.62);
      }
    }
    ctx.globalAlpha = 1;
    for (const item of items) {
      const at = center(item);
      drawSprite(ctx, s.item, at.x, at.y + bob * 2, cell * 0.56);
    }
    for (const e of enemies) {
      const at = center(e);
      drawShadow(ctx, at.x, at.y + cell * 0.28, cell * 0.24);
      ctx.save();
      ctx.translate(at.x, at.y);
      ctx.rotate(Math.sin(time * 6 + e) * 0.18);
      ctx.drawImage(s.enemy, -cell * 0.35, -cell * 0.35, cell * 0.7, cell * 0.7);
      ctx.restore();
    }

    if (goal !== null) {
      const g = center(goal);
      drawShadow(ctx, g.x, g.y + cell * 0.3, cell * 0.3);
      drawSprite(ctx, s.goal, g.x, g.y + bob, cell * 0.8);
    }
    if (start !== null) {
      const at = center(start);
      drawShadow(ctx, at.x, at.y + cell * 0.3, cell * 0.26);
      drawSprite(ctx, s.character, at.x, at.y - cell * 0.04, cell * 0.78);
    }

    // Pista: con el tablero vacío, la mano traza una fila.
    if (start === null && !stroke && idle > 2.5) {
      const row = Math.floor(h / 2);
      const a = center(row * w), b = center(row * w + w - 1);
      const cycle = ((idle - 2.5) % 2.4) / 2.4;
      const k = easeInOut(clamp(cycle / 0.7, 0, 1));
      const size = clamp(cell * 0.6, 60, 110);
      ctx.globalAlpha = cycle > 0.85 ? (1 - cycle) / 0.15 : Math.min(1, cycle / 0.08);
      ctx.drawImage(s.hand, a.x + (b.x - a.x) * k - size * 0.4, a.y - size * 0.1, size, size);
      ctx.globalAlpha = 1;
    }
  }

  if (import.meta.env.DEV) Object.assign(window, { __labEditor: { center, draft } });

  const loop = createLoop((dt) => {
    view = fitCanvas(canvas, ctx);
    if (!view.w || !view.h) return;
    time += dt;
    idle += dt;
    const landscape = view.w >= view.h;
    const padX = landscape ? 112 : 16, padTop = landscape ? 16 : 112;
    const padBottom = (landscape ? 16 : 112) + (o.bottomInset ?? 0);
    cell = Math.max(20, Math.min((view.w - padX * 2) / w, (view.h - padTop - padBottom) / h, 220));
    ox = (view.w - cell * w) / 2;
    oy = padTop + (view.h - padTop - padBottom - cell * h) / 2;
    draw();
  });

  return {
    destroy() {
      loop.stop();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    },
    clear() {
      tiles.fill(0);
      start = goal = null;
      items = [];
      enemies = [];
      portals = [];
      doors = [];
      idle = 0;
      notify();
    },
    setTool(next) {
      tool = next;
    },
    resize(nw, nh) {
      // Cada casilla conserva su columna y fila; lo que queda fuera se pierde.
      const move = (c: number): number | null => (c % w < nw && Math.floor(c / w) < nh ? Math.floor(c / w) * nw + (c % w) : null);
      const next = new Array<number>(nw * nh).fill(0);
      tiles.forEach((mask, c) => {
        const to = move(c);
        if (to === null) return;
        const x = c % w, y = Math.floor(c / w);
        for (const d of DIRS) {
          if (mask & d.bit && x + d.dx < nw && y + d.dy < nh) next[to] |= d.bit;
        }
      });
      const moved = (list: number[]) => list.flatMap((c) => move(c) ?? []);
      const at = (c: number | null) => (c === null ? null : move(c));
      items = moved(items);
      enemies = moved(enemies);
      portals = moved(portals);
      doors = doors.flatMap((d) => {
        const doorCell = move(d.cell), key = at(d.key);
        return doorCell === null || (d.key !== null && key === null) ? [] : [{ ...d, cell: doorCell, key }];
      });
      start = at(start);
      goal = at(goal);
      tiles = next;
      w = nw;
      h = nh;
      if (start !== null && !tiles[start]) start = null;
      if (goal !== null && !tiles[goal]) goal = null;
      prune();
      stroke = null;
      notify();
    },
    getMaze() {
      const maze = draft();
      const level = maze && customLevel(maze);
      if (!maze || !level) return null;
      // Se guarda ya limpio: solo los objetos que el nivel acepta.
      return { ...maze, items: level.items, doors: level.doors, portals: level.portals[0] ?? [] };
    },
  };
}
