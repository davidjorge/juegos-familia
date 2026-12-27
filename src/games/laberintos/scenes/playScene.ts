import { clamp, Confetti, createLoop, easeInOut, easeOutBack, fitCanvas, loadSvg } from '../../../platform/engine';
import type { AudioApi } from '../../../platform/types';
import type { BuiltLevel } from '../core/levels';
import { cellX, cellY, DIRS, findPath } from '../core/maze';
import { DOOR_COLORS, rotateMask, safeCell, shapeClass, warpMap } from '../core/objects';
import { createRng } from '../core/rng';
import { isResting, setTarget, stepWalker, walkerAt, walkerPos } from '../core/walker';
import { doorSvg, drawShadow, drawSlot, drawSprite, drawTile, HAND_SVG, keySvg, PORTAL_SVG } from '../render/draw';
import type { Theme } from '../themes';

/** Casillas por segundo: siguiendo el dedo, caminando solo y los obstáculos. */
const FOLLOW_SPEED = 5;
const AUTO_SPEED = 2.8;
const ENEMY_SPEED = 1.5;
/** Obstáculo fijo: segundos del ciclo, cuántos pasa visible y cuánto tarda en salir o esconderse. */
const BLINK = { cycle: 3.4, shown: 1.8, fade: 0.25 };
/** Segundos sin avance antes de mostrar la pista. */
const HINT_AFTER = 6;
/** Movimiento máximo, en píxeles, para que un toque cuente como toque y no como arrastre. */
const TAP_SLOP = 12;

export interface PlayResult {
  /** Terminó un nivel con obstáculos sin chocar con ninguno. */
  perfect: boolean;
}

/** Avance de un programa de flechas: paso ejecutado o flecha que falló (-1: se acabaron sin llegar). */
export type ProgramEvent = { type: 'step'; index: number } | { type: 'fail'; index: number };

export interface PlayOptions {
  canvas: HTMLCanvasElement;
  level: BuiltLevel;
  theme: Theme;
  characterId: string;
  audio: AudioApi;
  /** Espacio reservado abajo para controles (programar con flechas). */
  bottomInset?: number;
  onWin(result: PlayResult): void;
  onProgram?(event: ProgramEvent): void;
}

export interface PlayScene {
  destroy(): void;
  /** Ejecuta una secuencia de flechas (bits de dirección). */
  run(moves: number[]): void;
}

interface Piece {
  mask: number;
  /** Casilla donde quedó colocada. */
  slot: number | null;
  /** Posición del centro mientras se arrastra. */
  drag: { x: number; y: number } | null;
  /** Regreso animado a la bandeja. */
  ret: { x: number; y: number; t: number } | null;
  /** Momento en que se colocó, para la animación de encaje. */
  placedAt: number;
  /** Animación de giro: 1 recién girada, 0 en reposo. */
  spin: number;
}

interface Enemy {
  route: number[];
  /** Posición a lo largo de la ruta, de 0 a route.length - 1. */
  pos: number;
  dir: 1 | -1;
  /** Pausa al fondo del callejón. */
  wait: number;
  /** Desfase del ciclo de los obstáculos fijos, que aparecen y desaparecen. */
  phase: number;
}

interface Layout {
  cell: number;
  ox: number;
  oy: number;
  pieceSize: number;
  homes: { x: number; y: number }[];
}

interface Sprites {
  character: HTMLImageElement;
  goal: HTMLImageElement;
  hand: HTMLImageElement;
  item: HTMLImageElement;
  enemy: HTMLImageElement;
  decor: HTMLImageElement[];
  keys: HTMLImageElement[];
  doors: HTMLImageElement[];
  portal: HTMLImageElement;
}

type Point = { x: number; y: number };

/** Mantiene el arrastre aunque el dedo salga del canvas; si el navegador no puede, se sigue sin captura. */
function capture(canvas: HTMLCanvasElement, e: PointerEvent): void {
  try {
    canvas.setPointerCapture(e.pointerId);
  } catch {
    // Puntero no capturable (por ejemplo, un evento sintético de prueba).
  }
}

export function createPlayScene(o: PlayOptions): PlayScene {
  const { canvas, level, theme, audio } = o;
  const { maze, def } = level;
  const ctx = canvas.getContext('2d')!;
  const isBuild = def.type === 'build';
  const isCode = def.type === 'code';
  const rng = createRng(maze.start * 131 + maze.goal * 17 + maze.w);
  /** En laberintos grandes el dedo se adelanta más casillas. */
  const maxSteps = maze.w >= 8 ? 5 : 3;

  const walker = walkerAt(maze.start);
  const confetti = new Confetti();
  const filled = new Set<number>();
  const pieces: Piece[] = level.pieces.map((mask) => ({ mask, slot: null, drag: null, ret: null, placedAt: 0, spin: 0 }));

  const collected = new Set<number>();
  const openedAt = new Map<number, number>();
  const closedDoors = new Set(level.doors.map((d) => d.cell));
  const danger = new Set(level.patrols.flat());
  const enemies: Enemy[] = level.patrols.map((route, i) => ({ route, pos: route.length - 1 - (i % 2) * 0.5, dir: -1, wait: 0, phase: i * 1.3 }));
  const warp = warpMap(level.portals);

  // Fondo y decoración fijos por nivel.
  const blobs = Array.from({ length: 14 }, () => ({ x: rng(), y: rng(), r: 0.05 + rng() * 0.09 }));
  const decor = maze.tiles
    .map((_mask, c) => ({ c, kind: Math.floor(rng() * theme.decor.length), show: rng() < 0.75, dx: rng() - 0.5, dy: rng() - 0.5 }))
    .filter((d) => d.show && !maze.tiles[d.c]);

  let sprites: Sprites | null = null;
  let phase: 'play' | 'walk' | 'won' = 'play';
  let facingLeft = false;
  let idle = 0;
  let time = 0;
  let walkDelay = 0;
  let pointerDown = false;
  /** Tras teletransportarse, el dedo no guía hasta soltarlo: evita rebotar entre portales. */
  let holdFollow = false;
  let warpedAt = -9;
  let dragging: Piece | null = null;
  let downAt: Point | null = null;
  let dragMoved = false;
  let hits = 0;
  let invulnerable = 0;
  let goalNudge = 0;
  let program: { moves: number[]; i: number } | null = null;
  let resetIn = 0;
  let bump: { dx: number; dy: number; t: number } | null = null;
  let view = { w: 0, h: 0 };
  let lay: Layout = { cell: 1, ox: 0, oy: 0, pieceSize: 1, homes: [] };
  let destroyed = false;
  let winTimer = 0;

  const character = theme.characters.find((c) => c.id === o.characterId) ?? theme.characters[0];
  void Promise.all([
    loadSvg(character.svg), loadSvg(theme.goal), loadSvg(HAND_SVG), loadSvg(theme.item), loadSvg(theme.enemy),
    Promise.all(theme.decor.map(loadSvg)),
    Promise.all(DOOR_COLORS.map((c) => loadSvg(keySvg(c)))),
    Promise.all(DOOR_COLORS.map((c) => loadSvg(doorSvg(c)))),
    loadSvg(PORTAL_SVG),
  ]).then(([c, g, h, item, enemy, d, keys, doors, portal]) => {
    sprites = { character: c, goal: g, hand: h, item, enemy, decor: d, keys, doors, portal };
  });

  const allCollected = () => collected.size === level.items.length;

  // ---------- Geometría ----------

  function computeLayout(): Layout {
    const { w, h } = view;
    const landscape = w >= h;
    const tray = isBuild ? clamp((landscape ? w : h) * 0.2, 120, 230) : 0;
    const hud = level.items.length ? 60 : 0;
    const left = landscape ? 104 : 16;
    const top = (landscape ? 16 : 104) + hud;
    const right = landscape ? (isBuild ? tray : 104) : 16;
    const bottom = (landscape ? 16 : isBuild ? tray : 16) + (o.bottomInset ?? 0);
    const availW = w - left - right, availH = h - top - bottom;
    const cell = Math.max(20, Math.min(availW / maze.w, availH / maze.h, 240));
    const ox = left + (availW - cell * maze.w) / 2;
    const oy = top + (availH - cell * maze.h) / 2;

    const n = pieces.length;
    const along = (landscape ? h : w) - 32;
    const pieceSize = n ? Math.min(cell * 0.9, tray - 28, along / n - 14) : 0;
    const homes = pieces.map((_, i) => {
      const offset = (i - (n - 1) / 2) * (pieceSize + 14);
      // La bandeja queda pegada al tablero, sin salirse de la pantalla.
      return landscape
        ? { x: Math.min(w - tray / 2, ox + cell * maze.w + tray / 2 + 12), y: h / 2 + offset }
        : { x: w / 2 + offset, y: Math.min(h - tray / 2, oy + cell * maze.h + tray / 2 + 12) };
    });
    return { cell, ox, oy, pieceSize, homes };
  }

  const cellCenter = (c: number): Point => ({
    x: lay.ox + (cellX(maze, c) + 0.5) * lay.cell,
    y: lay.oy + (cellY(maze, c) + 0.5) * lay.cell,
  });

  function piecePos(p: Piece, i: number): Point {
    if (p.drag) return p.drag;
    const home = lay.homes[i];
    if (p.ret) {
      const k = easeInOut(p.ret.t);
      return { x: p.ret.x + (home.x - p.ret.x) * k, y: p.ret.y + (home.y - p.ret.y) * k };
    }
    return home;
  }

  /** Posición del obstáculo en unidades de casilla. */
  function enemyPos(e: Enemy): Point {
    if (e.route.length < 2) return { x: cellX(maze, e.route[0]) + 0.5, y: cellY(maze, e.route[0]) + 0.5 };
    const i = Math.min(Math.floor(e.pos), e.route.length - 2);
    const f = e.pos - i;
    const a = e.route[i], b = e.route[i + 1];
    return {
      x: cellX(maze, a) + (cellX(maze, b) - cellX(maze, a)) * f + 0.5,
      y: cellY(maze, a) + (cellY(maze, b) - cellY(maze, a)) * f + 0.5,
    };
  }

  /** Tamaño del obstáculo de 0 a 1: los fijos salen y se esconden; los que caminan siempre se ven. */
  function enemyScale(e: Enemy): number {
    if (e.route.length > 1) return 1;
    const t = (time + e.phase) % BLINK.cycle;
    if (t < BLINK.fade) return t / BLINK.fade;
    if (t < BLINK.shown) return 1;
    return Math.max(0, 1 - (t - BLINK.shown) / BLINK.fade);
  }

  /** Casilla con camino más cercana al punto, si está a menos de una casilla. */
  function nearestPathCell(px: number, py: number): number | null {
    let best: number | null = null;
    let bestDist = Math.max(lay.cell, 60);
    maze.tiles.forEach((mask, c) => {
      if (!mask) return;
      const p = cellCenter(c);
      const dist = Math.hypot(p.x - px, p.y - py);
      if (dist < bestDist) {
        bestDist = dist;
        best = c;
      }
    });
    return best;
  }

  /** Ruta hacia lo siguiente que hay que hacer: la meta si ya se puede, o el objeto o llave más cercano. */
  function objectivePath(): number[] | null {
    if (allCollected()) {
      const toGoal = findPath(maze, walker.to, maze.goal, closedDoors, warp);
      if (toGoal) return toGoal;
    }
    const targets = [
      ...level.items.filter((c) => !collected.has(c)),
      ...level.doors.filter((d) => closedDoors.has(d.cell)).map((d) => d.key),
    ];
    let best: number[] | null = null;
    for (const t of targets) {
      const path = findPath(maze, walker.to, t, closedDoors, warp);
      if (path && (!best || path.length < best.length)) best = path;
    }
    return best;
  }

  // ---------- Entrada ----------

  function pointerPos(e: PointerEvent): Point {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function follow(x: number, y: number) {
    if (holdFollow) return;
    const target = nearestPathCell(x, y);
    if (target !== null && setTarget(maze, walker, target, maxSteps, closedDoors)) idle = 0;
  }

  function onDown(e: PointerEvent) {
    if (phase !== 'play' || pointerDown || isCode) return;
    pointerDown = true;
    capture(canvas, e);
    const { x, y } = pointerPos(e);
    if (!isBuild) return follow(x, y);

    let bestDist = Math.max(lay.pieceSize * 0.8, 50);
    pieces.forEach((p, i) => {
      if (p.slot !== null) return;
      const pos = piecePos(p, i);
      const dist = Math.hypot(pos.x - x, pos.y - y);
      if (dist < bestDist) {
        bestDist = dist;
        dragging = p;
      }
    });
    if (dragging) {
      downAt = { x, y };
      dragMoved = false;
      dragging.ret = null;
      idle = 0;
      audio.play('pick');
    }
  }

  function onMove(e: PointerEvent) {
    if (!pointerDown || phase !== 'play') return;
    const { x, y } = pointerPos(e);
    if (!isBuild) return follow(x, y);
    if (!dragging || !downAt) return;
    if (!dragMoved && Math.hypot(x - downAt.x, y - downAt.y) > TAP_SLOP) dragMoved = true;
    // Con piezas que giran, un toque corto no las mueve.
    if (dragMoved || !def.rotate) dragging.drag = { x, y };
  }

  function onUp() {
    pointerDown = false;
    holdFollow = false;
    if (!dragging) return;
    const p = dragging;
    dragging = null;

    if (def.rotate && !dragMoved) {
      p.drag = null;
      p.mask = rotateMask(p.mask);
      p.spin = 1;
      idle = 0;
      audio.play('rotate');
      return;
    }
    const pos = p.drag ?? downAt!;
    p.drag = null;

    // Hueco libre más cercano al punto donde se soltó.
    let slot: number | null = null;
    let bestDist = lay.cell * 0.75;
    for (const c of level.missing) {
      if (filled.has(c)) continue;
      const center = cellCenter(c);
      const dist = Math.hypot(center.x - pos.x, center.y - pos.y);
      if (dist < bestDist) {
        bestDist = dist;
        slot = c;
      }
    }

    if (slot !== null && maze.tiles[slot] === p.mask) {
      p.slot = slot;
      p.placedAt = time;
      filled.add(slot);
      idle = 0;
      audio.play('snap');
      if (filled.size === level.missing.length) walkDelay = 0.6;
    } else {
      p.ret = { x: pos.x, y: pos.y, t: 0 };
      if (slot !== null) audio.play('nope');
    }
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  // ---------- Actualización ----------

  function win() {
    phase = 'won';
    program = null;
    confetti.burst(view.w, view.h);
    audio.play('win');
    const result = { perfect: enemies.length > 0 && hits === 0 };
    winTimer = window.setTimeout(() => !destroyed && o.onWin(result), 1100);
  }

  /** Llega a una casilla. Devuelve true si un portal se lo llevó a otra parte. */
  function arrive(c: number): boolean {
    const exit = warp.get(c);
    if (exit !== undefined) {
      Object.assign(walker, walkerAt(exit));
      holdFollow = pointerDown;
      warpedAt = time;
      audio.play('warp');
      return true;
    }
    if (level.items.includes(c) && !collected.has(c)) {
      collected.add(c);
      audio.play('collect');
    }
    const door = level.doors.find((d) => d.key === c && closedDoors.has(d.cell));
    if (door) {
      closedDoors.delete(door.cell);
      openedAt.set(door.cell, time);
      audio.play('door');
    }
    if (c === maze.goal) {
      if (allCollected()) win();
      else goalNudge = 0.5;
    }
    return false;
  }

  function updateEnemies(dt: number) {
    for (const e of enemies) {
      if (e.route.length < 2) continue;
      if (e.wait > 0) {
        e.wait -= dt;
        continue;
      }
      e.pos += e.dir * ENEMY_SPEED * dt;
      const end = e.route.length - 1;
      if (e.pos >= end) {
        e.pos = end;
        e.dir = -1;
        e.wait = 0.9;
      } else if (e.pos <= 0) {
        e.pos = 0;
        e.dir = 1;
      }
    }
    if (phase !== 'play' || invulnerable > 0) return;
    const me = walkerPos(maze, walker);
    for (const e of enemies) {
      const at = enemyPos(e);
      if (enemyScale(e) > 0.6 && Math.hypot(at.x - me.x, at.y - me.y) < 0.6) {
        hits++;
        invulnerable = 1.6;
        audio.play('hit');
        Object.assign(walker, walkerAt(safeCell(maze, walker.to, danger)));
        break;
      }
    }
  }

  /** Ejecuta el programa de flechas un paso a la vez. */
  function updateProgram() {
    if (!program || !isResting(walker) || resetIn > 0 || bump) return;
    const index = program.i;
    if (index >= program.moves.length) {
      // Se acabaron las flechas sin llegar a la meta.
      program = null;
      resetIn = 0.7;
      audio.play('nope');
      o.onProgram?.({ type: 'fail', index: -1 });
      return;
    }
    const dir = DIRS.find((d) => d.bit === program!.moves[index])!;
    if (maze.tiles[walker.to] & dir.bit) {
      walker.route = [(cellY(maze, walker.to) + dir.dy) * maze.w + cellX(maze, walker.to) + dir.dx];
      program.i++;
      o.onProgram?.({ type: 'step', index });
    } else {
      program = null;
      bump = { dx: dir.dx, dy: dir.dy, t: 0 };
      resetIn = 0.9;
      audio.play('nope');
      o.onProgram?.({ type: 'fail', index });
    }
  }

  function update(dt: number) {
    time += dt;
    idle += dt;
    invulnerable = Math.max(0, invulnerable - dt);
    goalNudge = Math.max(0, goalNudge - dt);
    confetti.update(dt, view.h);

    for (const p of pieces) {
      if (p.ret && (p.ret.t += dt * 3.2) >= 1) p.ret = null;
      p.spin = Math.max(0, p.spin - dt * 5);
    }
    if (bump && (bump.t += dt * 3) >= 1) bump = null;
    if (resetIn > 0 && (resetIn -= dt) <= 0 && phase === 'play') Object.assign(walker, walkerAt(maze.start));

    if (walkDelay > 0 && (walkDelay -= dt) <= 0) {
      phase = 'walk';
      walker.route = maze.solution.slice(1);
    }

    updateEnemies(dt);
    if (phase === 'won') return;
    updateProgram();

    const speed = phase === 'walk' || isCode ? AUTO_SPEED : FOLLOW_SPEED;
    const arrived = stepWalker(walker, speed * dt);
    const dx = cellX(maze, walker.to) - cellX(maze, walker.from);
    if (dx !== 0 && walker.t < 1) facingLeft = dx < 0;
    if (arrived.length) {
      audio.play('step');
      idle = 0;
      for (const c of arrived) if (arrive(c)) break;
    }
  }

  // ---------- Dibujo ----------

  function drawHand(s: Sprites, points: Point[], tapOnly = false) {
    const cycle = ((idle - HINT_AFTER) % 2.4) / 2.4;
    const size = clamp(lay.cell * 0.6, 60, 110);
    let x = points[0].x, y = points[0].y;
    if (tapOnly) {
      // Dos toquecitos sobre la pieza.
      y -= Math.abs(Math.sin(cycle * Math.PI * 4)) * size * 0.18;
    } else {
      const k = easeInOut(clamp(cycle / 0.7, 0, 1)) * (points.length - 1);
      const i = Math.min(Math.floor(k), points.length - 2);
      const f = k - i;
      x = points[i].x + (points[i + 1].x - points[i].x) * f;
      y = points[i].y + (points[i + 1].y - points[i].y) * f;
    }
    ctx.globalAlpha = cycle > 0.85 ? (1 - cycle) / 0.15 : Math.min(1, cycle / 0.08);
    ctx.drawImage(s.hand, x - size * 0.4, y - size * 0.1, size, size);
    ctx.globalAlpha = 1;
  }

  function drawHint(s: Sprites) {
    if (phase !== 'play' || pointerDown || idle < HINT_AFTER || isCode) return;
    if (isBuild) {
      const fits = (p: Piece, c: number) =>
        def.rotate ? shapeClass(maze.tiles[c]) === shapeClass(p.mask) : maze.tiles[c] === p.mask;
      for (let i = 0; i < pieces.length; i++) {
        const p = pieces[i];
        if (p.slot !== null) continue;
        const slot = level.missing.find((c) => !filled.has(c) && fits(p, c));
        if (slot === undefined) continue;
        // Si todavía no está girada como el hueco, la pista es tocarla.
        if (maze.tiles[slot] === p.mask) drawHand(s, [lay.homes[i], cellCenter(slot)]);
        else drawHand(s, [lay.homes[i]], true);
        return;
      }
      return;
    }
    if (!isResting(walker)) return;
    // La mano llega, como mucho, hasta el portal por el que hay que entrar.
    const path = objectivePath() ?? [];
    const portalAt = path.findIndex((c, i) => i > 0 && warp.has(c));
    const points = path.slice(0, Math.min(maxSteps, portalAt < 0 ? maxSteps : portalAt) + 1).map(cellCenter);
    if (points.length >= 2) drawHand(s, points);
  }

  function drawPieceAt(p: Piece, x: number, y: number, size: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((-Math.PI / 2) * easeInOut(p.spin));
    drawTile(ctx, -size / 2, -size / 2, size, p.mask, theme);
    ctx.restore();
  }

  function draw() {
    const { w, h } = view;
    const { cell, ox, oy } = lay;
    const c = theme.colors;

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = c.bg2;
    for (const b of blobs) {
      ctx.beginPath();
      ctx.arc(b.x * w, b.y * h, b.r * Math.max(w, h), 0, Math.PI * 2);
      ctx.fill();
    }
    if (!sprites) return;
    const s = sprites;

    // Bandeja de piezas.
    if (lay.homes.length && pieces.some((p) => p.slot === null)) {
      const first = lay.homes[0], last = lay.homes[lay.homes.length - 1];
      const m = lay.pieceSize / 2 + 14;
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.roundRect(first.x - m, first.y - m, last.x - first.x + m * 2, last.y - first.y + m * 2, 26);
      ctx.fill();
    }

    for (const d of decor) {
      const p = cellCenter(d.c);
      drawSprite(ctx, s.decor[d.kind], p.x + d.dx * cell * 0.16, p.y + d.dy * cell * 0.16, cell * 0.72);
    }

    // Camino: piezas fijas y huecos.
    const pulse = (Math.sin(time * 4) + 1) / 2;
    maze.tiles.forEach((mask, cellIndex) => {
      if (!mask) return;
      const x = ox + cellX(maze, cellIndex) * cell, y = oy + cellY(maze, cellIndex) * cell;
      if (level.missing.includes(cellIndex)) {
        if (!filled.has(cellIndex)) drawSlot(ctx, x, y, cell, mask, theme, def.ghost, pulse);
      } else {
        drawTile(ctx, x, y, cell, mask, theme);
      }
    });

    // Piezas colocadas, con un pequeño rebote al encajar.
    for (const p of pieces) {
      if (p.slot === null) continue;
      const center = cellCenter(p.slot);
      const size = cell * easeOutBack(clamp((time - p.placedAt) / 0.3, 0, 1) * 0.3 + 0.7);
      drawTile(ctx, center.x - size / 2, center.y - size / 2, size, p.mask, theme);
    }

    const bob = Math.sin(time * 3) * cell * 0.025;

    // Portales: giran, y dan un pulso al usarse.
    const zap = 1 + Math.max(0, 1 - (time - warpedAt) / 0.4) * 0.35;
    for (const portal of warp.keys()) {
      const at = cellCenter(portal);
      ctx.save();
      ctx.translate(at.x, at.y);
      ctx.rotate(time * 2.2);
      const size = cell * 0.82 * zap;
      ctx.drawImage(s.portal, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    // Puertas y llaves: al tomar la llave, la puerta se encoge y desaparece.
    for (const d of level.doors) {
      const at = cellCenter(d.cell);
      const opened = openedAt.get(d.cell);
      const k = opened === undefined ? 1 : 1 - clamp((time - opened) / 0.45, 0, 1);
      if (k > 0) {
        ctx.globalAlpha = k;
        drawSprite(ctx, s.doors[d.color], at.x, at.y, cell * (0.6 + 0.34 * k));
        ctx.globalAlpha = 1;
      }
      if (opened === undefined) {
        const key = cellCenter(d.key);
        drawSprite(ctx, s.keys[d.color], key.x, key.y + bob * 2, cell * 0.62);
      }
    }

    // Objetos para recoger.
    for (const item of level.items) {
      if (collected.has(item)) continue;
      const at = cellCenter(item);
      drawSprite(ctx, s.item, at.x, at.y + bob * 2, cell * 0.56);
    }

    // Meta: apagada mientras falten objetos.
    const goal = cellCenter(maze.goal);
    const shake = goalNudge > 0 ? Math.sin(goalNudge * 50) * cell * 0.05 : 0;
    drawShadow(ctx, goal.x, goal.y + cell * 0.3, cell * 0.3);
    ctx.globalAlpha = allCollected() ? 1 : 0.45;
    drawSprite(ctx, s.goal, goal.x + shake, goal.y + bob, cell * 0.8);
    ctx.globalAlpha = 1;

    // Obstáculos móviles.
    for (const e of enemies) {
      const at = enemyPos(e);
      const ex = ox + at.x * cell, ey = oy + at.y * cell;
      const k = enemyScale(e);
      // La sombra se queda aunque el obstáculo se esconda: marca dónde vuelve a salir.
      drawShadow(ctx, ex, ey + cell * 0.28, cell * 0.24);
      if (k <= 0) continue;
      ctx.save();
      ctx.translate(ex, ey + cell * 0.28 * (1 - k));
      ctx.rotate(Math.sin(time * 6 + e.route[0]) * 0.18);
      ctx.drawImage(s.enemy, -cell * 0.35 * k, -cell * 0.35 * k, cell * 0.7 * k, cell * 0.7 * k);
      ctx.restore();
    }

    // Personaje: parpadea tras un choque y empuja contra la pared si la flecha falla.
    const pos = walkerPos(maze, walker);
    const push = bump ? Math.sin(bump.t * Math.PI) * cell * 0.22 : 0;
    const px = ox + pos.x * cell + (bump?.dx ?? 0) * push, py = oy + pos.y * cell + (bump?.dy ?? 0) * push;
    const moving = walker.t < 1 || walker.route.length > 0;
    const hop = moving ? Math.abs(Math.sin(time * 14)) * cell * 0.06 : phase === 'won' ? Math.abs(Math.sin(time * 9)) * cell * 0.14 : 0;
    drawShadow(ctx, px, py + cell * 0.3, cell * 0.26);
    if (invulnerable <= 0 || Math.floor(time * 12) % 2 === 0) {
      drawSprite(ctx, s.character, px, py - cell * 0.04 - hop, cell * 0.78, facingLeft);
    }

    // Piezas sueltas: la que se arrastra va encima y más grande.
    pieces.forEach((p, i) => {
      if (p.slot !== null) return;
      const at = piecePos(p, i);
      const size = p.drag ? cell : lay.pieceSize;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = p.drag ? 18 : 6;
      ctx.shadowOffsetY = p.drag ? 8 : 3;
      ctx.fillStyle = theme.colors.tile;
      ctx.beginPath();
      ctx.roundRect(at.x - size / 2 + 2, at.y - size / 2 + 2, size - 4, size - 4, size * 0.14);
      ctx.fill();
      ctx.restore();
      drawPieceAt(p, at.x, at.y, size);
    });

    // Marcador de objetos recogidos.
    if (level.items.length) {
      const size = 46, gap = 10;
      const total = level.items.length * size + (level.items.length - 1) * gap;
      const x0 = w / 2 - total / 2;
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.roundRect(x0 - 14, 10, total + 28, size + 12, 20);
      ctx.fill();
      level.items.forEach((_, i) => {
        ctx.globalAlpha = i < collected.size ? 1 : 0.28;
        ctx.drawImage(s.item, x0 + i * (size + gap), 16, size, size);
      });
      ctx.globalAlpha = 1;
    }

    drawHint(s);
    confetti.draw(ctx);
  }

  // Solo en desarrollo: acceso a la geometría para pruebas automáticas en el navegador.
  if (import.meta.env.DEV) {
    Object.assign(window, { __lab: { level, cellCenter, pieceHome: (i: number) => lay.homes[i], masks: () => pieces.map((p) => p.mask) } });
  }

  const loop = createLoop((dt) => {
    view = fitCanvas(canvas, ctx);
    if (!view.w || !view.h) return;
    lay = computeLayout();
    update(dt);
    draw();
  });

  return {
    destroy() {
      destroyed = true;
      loop.stop();
      clearTimeout(winTimer);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    },
    run(moves) {
      if (phase !== 'play' || program || resetIn > 0) return;
      Object.assign(walker, walkerAt(maze.start));
      program = { moves, i: 0 };
      idle = 0;
    },
  };
}
