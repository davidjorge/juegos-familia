import { findPath, linked, reachable, type Maze, type Warp } from './maze';
import { randInt, shuffle, type Rng } from './rng';

/** Objetos que se colocan sobre el laberinto: puertas, llaves, objetos, obstáculos y piezas. */

export const DOOR_COLORS = ['#E53935', '#1E88E5', '#FDD835'];

export interface Door {
  /** Casilla de la puerta, sobre el camino solución. */
  cell: number;
  /** Casilla de su llave. */
  key: number;
  /** Índice en DOOR_COLORS. */
  color: number;
}

const bitCount = (mask: number) => (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1) + ((mask >> 3) & 1);
export const isDeadEnd = (mask: number) => bitCount(mask) === 1;

/** Gira una pieza 90° a la derecha, `times` veces. */
export function rotateMask(mask: number, times = 1): number {
  let m = mask;
  for (let i = 0; i < (times & 3); i++) m = ((m << 1) | (m >> 3)) & 15;
  return m;
}

/** Forma de la pieza sin importar su giro. */
export function shapeClass(mask: number): number {
  return Math.min(mask, rotateMask(mask, 1), rotateMask(mask, 2), rotateMask(mask, 3));
}

/**
 * Coloca puertas repartidas sobre la solución. La llave de cada puerta queda
 * en la zona que se alcanza sin cruzarla y después de la puerta anterior.
 */
export function placeDoors(maze: Maze, count: number, rng: Rng, taken: Set<number>): Door[] {
  const sol = maze.solution;
  const doors: Door[] = [];
  let before = new Set<number>();
  for (let i = 0; i < count; i++) {
    const idx = Math.min(sol.length - 2, Math.max(2, Math.round(((i + 1) * (sol.length - 1)) / (count + 1))));
    const cell = sol[idx];
    if (idx <= 0 || idx >= sol.length - 1 || taken.has(cell)) continue;
    const zone = reachable(maze, maze.start, new Set([cell]));
    const free = [...zone].filter((c) => c !== maze.start && !taken.has(c));
    const fresh = free.filter((c) => !before.has(c));
    const pool = fresh.length ? fresh : free;
    if (!pool.length) continue;
    const deadEnds = pool.filter((c) => isDeadEnd(maze.tiles[c]));
    const options = deadEnds.length ? deadEnds : pool;
    const key = options[randInt(rng, 0, options.length - 1)];
    taken.add(cell);
    taken.add(key);
    doors.push({ cell, key, color: doors.length % DOOR_COLORS.length });
    before = zone;
  }
  return doors;
}

/** Coloca objetos para recoger, primero al fondo de los callejones. */
export function placeItems(maze: Maze, count: number, rng: Rng, taken: Set<number>): number[] {
  const free = maze.tiles.flatMap((mask, c) => (mask && !taken.has(c) ? [c] : []));
  const deadEnds = shuffle(rng, free.filter((c) => isDeadEnd(maze.tiles[c])));
  const rest = shuffle(rng, free.filter((c) => !isDeadEnd(maze.tiles[c])));
  const items = [...deadEnds, ...rest].slice(0, count);
  items.forEach((c) => taken.add(c));
  return items;
}

/**
 * Rutas de los obstáculos móviles: callejones de 2 casillas o más que salen
 * de la solución. El obstáculo va y viene, y cruza el camino en la raíz.
 */
export function pickPatrols(maze: Maze, count: number, rng: Rng, avoid: ReadonlySet<number>): number[][] {
  const index = new Map(maze.solution.map((c, i) => [c, i]));
  const roots = new Set<number>();
  const routes: number[][] = [];
  for (const branch of shuffle(rng, maze.branches)) {
    if (routes.length >= count) break;
    const root = branch[0];
    const at = index.get(root);
    if (branch.length < 3 || at === undefined || at < 2 || roots.has(root)) continue;
    if (branch.some((c) => avoid.has(c) || c === maze.goal)) continue;
    roots.add(root);
    routes.push(branch);
  }
  return routes;
}

/**
 * Piezas de la bandeja del modo armar: las que faltan más `extra` sobrantes
 * que no encajan en ningún hueco. Con `rotate` llegan giradas.
 */
export function buildPieces(maze: Maze, missing: number[], extra: number, rotate: boolean, rng: Rng): number[] {
  const needed = missing.map((c) => maze.tiles[c]);
  const pieces = needed.map((m) => (rotate ? rotateMask(m, randInt(rng, 1, 3)) : m));
  const fits = (m: number) => (rotate ? needed.some((n) => shapeClass(n) === shapeClass(m)) : needed.includes(m));
  // Sobrantes: curvas, rectas y cruces en T que no encajan.
  const spare = shuffle(rng, [3, 6, 12, 9, 5, 10, 7, 14, 13, 11]).filter((m) => !fits(m));
  for (let i = 0; i < extra && i < spare.length; i++) {
    if (rotate && pieces.some((p) => shapeClass(p) === shapeClass(spare[i]))) continue;
    pieces.push(spare[i]);
  }
  return shuffle(rng, pieces);
}

/**
 * Casilla segura para regresar tras chocar con un obstáculo: unas casillas
 * atrás por el camino recorrido y fuera de las rutas de los obstáculos.
 */
export function safeCell(maze: Maze, from: number, danger: ReadonlySet<number>, back = 3): number {
  const path = findPath(maze, maze.start, from) ?? [maze.start];
  let i = Math.max(0, path.length - 1 - back);
  while (i > 0 && danger.has(path[i])) i--;
  return path[i];
}

/** Mapa de portales a partir de sus parejas de casillas. */
export function warpMap(portals: readonly (readonly number[])[]): Map<number, number> {
  const warp = new Map<number, number>();
  for (const [a, b] of portals) {
    warp.set(a, b);
    warp.set(b, a);
  }
  return warp;
}

/**
 * ¿Se puede ganar? Busca sobre (casilla, puertas abiertas, objetos recogidos),
 * así que también detecta trampas sin regreso creadas con portales y puertas.
 * Las casillas de `blocked` no se pueden pisar.
 */
export function solvable(maze: Maze, items: readonly number[], doors: readonly Door[], warp: Warp, blocked?: ReadonlySet<number>): boolean {
  const cells = maze.w * maze.h;
  const doorAt = new Map(doors.map((d, i) => [d.cell, i]));
  const keyAt = new Map(doors.map((d, i) => [d.key, i]));
  const itemAt = new Map(items.map((c, i) => [c, i]));
  const allItems = (1 << items.length) - 1;
  const combos = 1 << (doors.length + items.length);
  const seen = new Uint8Array(cells * combos);
  const queue = [maze.start];
  seen[maze.start] = 1;
  for (let i = 0; i < queue.length; i++) {
    const pos = queue[i] % cells, state = Math.floor(queue[i] / cells);
    const open = state & ((1 << doors.length) - 1);
    for (const step of linked(maze.w, maze.h, maze.tiles, pos)) {
      if (blocked?.has(step)) continue;
      const door = doorAt.get(step);
      if (door !== undefined && !(open & (1 << door))) continue;
      const at = warp.get(step) ?? step;
      let next = state;
      const key = keyAt.get(at), item = itemAt.get(at);
      if (key !== undefined) next |= 1 << key;
      if (item !== undefined) next |= 1 << (doors.length + item);
      if (at === maze.goal && next >> doors.length === allItems) return true;
      const id = at + cells * next;
      if (!seen[id]) {
        seen[id] = 1;
        queue.push(id);
      }
    }
  }
  return false;
}

/**
 * Ruta de un obstáculo puesto a mano: va y viene por su pasillo, hasta
 * `reach` casillas a cada lado, y se detiene en cruces, puntas y casillas
 * de `stop`. Devuelve solo la casilla si está en un cruce.
 */
export function corridorRoute(maze: Maze, cell: number, stop: ReadonlySet<number>, reach = 2): number[] {
  const next = (c: number) => linked(maze.w, maze.h, maze.tiles, c);
  const sides = next(cell);
  if (sides.length > 2) return [cell];
  const walk = (first: number): number[] => {
    const out: number[] = [];
    let prev = cell, cur = first;
    while (out.length < reach && !stop.has(cur) && cur !== cell) {
      out.push(cur);
      const onward = next(cur).filter((n) => n !== prev);
      if (onward.length !== 1) break;
      prev = cur;
      cur = onward[0];
    }
    return out;
  };
  const a = sides[0] === undefined ? [] : walk(sides[0]);
  const b = sides[1] === undefined ? [] : walk(sides[1]).filter((c) => !a.includes(c));
  return [...a.reverse(), cell, ...b];
}
