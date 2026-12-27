import { createRng, randInt, shuffle, type Rng } from './rng';

/** Conexiones de una casilla como máscara de bits. */
export const N = 1, E = 2, S = 4, W = 8;

export const DIRS = [
  { bit: N, opp: S, dx: 0, dy: -1 },
  { bit: E, opp: W, dx: 1, dy: 0 },
  { bit: S, opp: N, dx: 0, dy: 1 },
  { bit: W, opp: E, dx: -1, dy: 0 },
] as const;

export interface Maze {
  w: number;
  h: number;
  /** Máscara de conexiones por casilla; 0 = casilla vacía (sin camino). */
  tiles: number[];
  start: number;
  goal: number;
  /** Casillas del camino solución, de inicio a meta. */
  solution: number[];
  /** Callejones: cada uno empieza en su casilla raíz y sigue con sus casillas. */
  branches: number[][];
}

export interface MazeParams {
  w: number;
  h: number;
  seed: number;
  /** Cantidad de callejones sin salida. */
  branches?: number;
  /** Largo máximo de cada callejón. */
  branchLen?: number;
  /** Largo máximo del camino solución, en casillas. */
  maxPath?: number;
  /** Los callejones también pueden salir de otros callejones. */
  deep?: boolean;
}

export const cellX = (m: { w: number }, c: number) => c % m.w;
export const cellY = (m: { w: number }, c: number) => Math.floor(c / m.w);

/** Casillas vecinas conectadas según la máscara. */
export function linked(w: number, h: number, tiles: readonly number[], c: number): number[] {
  const x = c % w, y = Math.floor(c / w);
  const out: number[] = [];
  for (const d of DIRS) {
    if (!(tiles[c] & d.bit)) continue;
    const nx = x + d.dx, ny = y + d.dy;
    if (nx >= 0 && ny >= 0 && nx < w && ny < h) out.push(ny * w + nx);
  }
  return out;
}

/** Portales: entrar a una casilla lleva a su pareja. */
export type Warp = ReadonlyMap<number, number>;

/**
 * Ruta más corta entre dos casillas siguiendo el camino, o null si no hay.
 * Las casillas de `blocked` no se pueden pisar. Con `warp`, la ruta incluye
 * el portal por el que se entra y, enseguida, la casilla a la que lleva.
 */
export function findPath(maze: Maze, from: number, to: number, blocked?: ReadonlySet<number>, warp?: Warp): number[] | null {
  if (!maze.tiles[from] || !maze.tiles[to] || blocked?.has(to)) return null;
  const prev = bfs(maze.w, maze.h, maze.tiles, from, blocked, warp);
  if (prev[to] === -2) return null;
  const path = [to];
  while (path[0] !== from) {
    const at = path[0];
    // A un portal solo se llega saliendo por él: antes va su pareja.
    const entered = warp?.get(at);
    if (entered !== undefined) path.unshift(entered);
    path.unshift(prev[at]);
  }
  return path;
}

/** BFS: devuelve el padre de cada casilla (-1 origen, -2 no alcanzada). */
function bfs(w: number, h: number, tiles: readonly number[], from: number, blocked?: ReadonlySet<number>, warp?: Warp): number[] {
  const prev = new Array<number>(w * h).fill(-2);
  prev[from] = -1;
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    for (const step of linked(w, h, tiles, queue[i])) {
      if (blocked?.has(step)) continue;
      const n = warp?.get(step) ?? step;
      if (prev[n] === -2) {
        prev[n] = queue[i];
        queue.push(n);
      }
    }
  }
  return prev;
}

/** Casillas alcanzables desde `from` sin pisar las de `blocked`. */
export function reachable(maze: Maze, from: number, blocked?: ReadonlySet<number>): Set<number> {
  const prev = bfs(maze.w, maze.h, maze.tiles, from, blocked);
  return new Set(prev.flatMap((p, c) => (p === -2 ? [] : [c])));
}

/** Última casilla alcanzada por BFS: la más lejana del origen. */
function farthest(w: number, h: number, tiles: readonly number[], from: number) {
  const prev = bfs(w, h, tiles, from);
  let cur = from;
  const dist = new Array<number>(w * h).fill(0);
  const queue = [from];
  for (let i = 0; i < queue.length; i++) {
    for (const n of linked(w, h, tiles, queue[i])) {
      if (prev[n] === queue[i] && dist[n] === 0 && n !== from) {
        dist[n] = dist[queue[i]] + 1;
        queue.push(n);
        if (dist[n] > dist[cur]) cur = n;
      }
    }
  }
  return { cell: cur, prev };
}

/** Árbol de expansión aleatorio sobre toda la cuadrícula. */
function spanningTree(w: number, h: number, rng: Rng): number[] {
  const tree = new Array<number>(w * h).fill(0);
  const seen = new Array<boolean>(w * h).fill(false);
  const stack = [randInt(rng, 0, w * h - 1)];
  seen[stack[0]] = true;
  while (stack.length) {
    const c = stack[stack.length - 1];
    const x = c % w, y = Math.floor(c / w);
    let moved = false;
    for (const d of shuffle(rng, DIRS)) {
      const nx = x + d.dx, ny = y + d.dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const n = ny * w + nx;
      if (seen[n]) continue;
      tree[c] |= d.bit;
      tree[n] |= d.opp;
      seen[n] = true;
      stack.push(n);
      moved = true;
      break;
    }
    if (!moved) stack.pop();
  }
  return tree;
}

export function generateMaze(p: MazeParams): Maze {
  const { w, h } = p;
  const rng = createRng(p.seed);
  const tree = spanningTree(w, h, rng);

  // Camino solución: el más largo del árbol (su diámetro).
  const a = farthest(w, h, tree, 0).cell;
  const far = farthest(w, h, tree, a);
  let solution = [far.cell];
  while (solution[0] !== a) solution.unshift(far.prev[solution[0]]);
  if (p.maxPath && solution.length > p.maxPath) solution = solution.slice(0, p.maxPath);
  // El inicio queda a la izquierda de la meta para leerse de izquierda a derecha.
  if (solution[0] % w > solution[solution.length - 1] % w) solution.reverse();

  const kept = new Set(solution);
  const freeNeighbors = (c: number) => linked(w, h, tree, c).filter((n) => !kept.has(n));

  const start = solution[0], goal = solution[solution.length - 1];
  const branches: number[][] = [];
  for (let b = 0; b < (p.branches ?? 0); b++) {
    const pool = p.deep ? [...kept] : solution;
    const roots = pool.filter((c) => c !== start && c !== goal && freeNeighbors(c).length > 0);
    if (!roots.length) break;
    let cur = roots[randInt(rng, 0, roots.length - 1)];
    const branch = [cur];
    const len = randInt(rng, 1, p.branchLen ?? 1);
    for (let i = 0; i < len; i++) {
      const options = freeNeighbors(cur);
      if (!options.length) break;
      cur = options[randInt(rng, 0, options.length - 1)];
      kept.add(cur);
      branch.push(cur);
    }
    branches.push(branch);
  }

  // Cada casilla conserva solo las conexiones hacia casillas que quedaron.
  const tiles = new Array<number>(w * h).fill(0);
  for (const c of kept) {
    const x = c % w, y = Math.floor(c / w);
    for (const d of DIRS) {
      if (!(tree[c] & d.bit)) continue;
      if (kept.has((y + d.dy) * w + (x + d.dx))) tiles[c] |= d.bit;
    }
  }

  return { w, h, tiles, start, goal, solution, branches };
}

/**
 * Elige casillas del camino solución para quitar en el modo armar.
 * Nunca el inicio ni la meta, y evita huecos contiguos cuando se puede.
 */
export function pickMissing(maze: Maze, count: number, seed: number): number[] {
  const rng = createRng(seed);
  const pool = shuffle(rng, maze.solution.slice(1, -1));
  const index = new Map(maze.solution.map((c, i) => [c, i]));
  const picked: number[] = [];
  const far = (c: number) => picked.every((q) => Math.abs(index.get(q)! - index.get(c)!) > 1);
  for (const c of pool) if (picked.length < count && far(c)) picked.push(c);
  for (const c of pool) if (picked.length < count && !picked.includes(c)) picked.push(c);
  return picked;
}
