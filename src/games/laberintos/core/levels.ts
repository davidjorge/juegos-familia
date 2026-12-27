import { findPath, generateMaze, linked, pickMissing, type Maze } from './maze';
import { buildPieces, corridorRoute, pickPatrols, placeDoors, placeItems, solvable, warpMap, type Door } from './objects';
import { createRng } from './rng';

/** recorrer, armar con piezas, o programar la ruta con flechas. */
export type LevelType = 'solve' | 'build' | 'code';

export interface LevelDef {
  type: LevelType;
  w: number;
  h: number;
  branches: number;
  branchLen: number;
  /** Los callejones pueden salir de otros callejones. */
  deep: boolean;
  maxPath?: number;
  /** Armar: piezas faltantes. */
  missing: number;
  /** Armar: el hueco muestra la silueta de la pieza. */
  ghost: boolean;
  /** Armar: piezas sobrantes que no encajan. */
  extra: number;
  /** Armar: las piezas llegan giradas y se rotan con un toque. */
  rotate: boolean;
  /** Recorrer: objetos que hay que recoger antes de la meta. */
  collect: number;
  /** Recorrer: puertas con llave. */
  doors: number;
  /** Recorrer: obstáculos móviles. */
  enemies: number;
}

export interface BuiltLevel {
  def: LevelDef;
  maze: Maze;
  /** Casillas sin pieza al empezar (vacío si no es armar). */
  missing: number[];
  /** Piezas de la bandeja, como máscaras de conexiones. */
  pieces: number[];
  items: number[];
  doors: Door[];
  /** Ruta de ida y vuelta de cada obstáculo; con una sola casilla, aparece y desaparece ahí. */
  patrols: number[][];
  /** Parejas de portales: entrar a uno lleva al otro. */
  portals: number[][];
}

/** Laberinto hecho en el modo crear. Los campos opcionales faltan en los guardados antes de existir. */
export interface CustomMaze extends Pick<Maze, 'w' | 'h' | 'tiles' | 'start' | 'goal'> {
  items?: number[];
  doors?: Door[];
  /** Casilla donde se puso cada obstáculo. */
  enemies?: number[];
  /** Las dos casillas del teletransportador. */
  portals?: number[];
}

/** Topes del modo crear. */
export const CUSTOM_MAX = { items: 6, doors: 3, enemies: 4 };

const BASE: LevelDef = {
  type: 'solve', w: 3, h: 3, branches: 0, branchLen: 1, deep: false,
  missing: 0, ghost: false, extra: 0, rotate: false, collect: 0, doors: 0, enemies: 0,
};

type Opts = Partial<Omit<LevelDef, 'type' | 'w' | 'h'>>;
const solve = (w: number, h: number, o: Opts = {}): LevelDef => ({ ...BASE, ...o, type: 'solve', w, h });
const build = (w: number, h: number, missing: number, o: Opts = {}): LevelDef => ({ ...BASE, ...o, type: 'build', w, h, missing });
const code = (w: number, h: number, o: Opts = {}): LevelDef => ({ ...BASE, maxPath: 10, ...o, type: 'code', w, h });
/** Laberinto ramificado para 5 años en adelante. */
const maze = (branches: number, branchLen: number, o: Opts = {}): Opts => ({ branches, branchLen, deep: true, ...o });

const TABLE: Record<number, LevelDef[]> = {
  3: [
    solve(3, 2, { maxPath: 4 }),
    solve(3, 3, { maxPath: 6 }),
    build(3, 3, 1, { ghost: true }),
    solve(4, 3),
    build(4, 3, 1, { ghost: true }),
    solve(4, 3),
    build(4, 3, 2, { ghost: true }),
    solve(4, 4),
    build(4, 4, 2, { ghost: true }),
    solve(4, 4, { branches: 1 }),
    build(4, 4, 2, { ghost: true }),
    solve(5, 4, { branches: 1 }),
  ],
  4: [
    solve(4, 3, { branches: 1 }),
    solve(4, 4, { branches: 1, branchLen: 2 }),
    build(4, 4, 2),
    solve(5, 4, { branches: 2, branchLen: 2 }),
    build(5, 4, 3, { branches: 1 }),
    solve(5, 4, { branches: 2, branchLen: 2 }),
    build(5, 4, 3, { branches: 1, branchLen: 2 }),
    solve(6, 4, { branches: 3, branchLen: 2 }),
    build(6, 4, 3, { branches: 2, branchLen: 2 }),
    solve(6, 5, { branches: 3, branchLen: 2 }),
    build(6, 5, 4, { branches: 2, branchLen: 2 }),
    solve(6, 5, { branches: 3, branchLen: 3 }),
  ],
  // 5 años: recoger objetos y piezas sobrantes.
  5: [
    solve(6, 4, maze(3, 2, { collect: 2 })),
    solve(6, 5, maze(4, 2, { collect: 3 })),
    build(6, 4, 3, maze(2, 2, { extra: 1 })),
    solve(7, 5, maze(4, 3, { collect: 3 })),
    build(6, 5, 4, maze(2, 2, { extra: 1 })),
    solve(7, 5, maze(5, 3, { collect: 3 })),
    build(7, 5, 4, maze(3, 2, { extra: 2 })),
    solve(8, 5, maze(5, 3, { collect: 3 })),
    build(7, 5, 5, maze(3, 2, { extra: 2 })),
    solve(8, 6, maze(6, 3, { collect: 3 })),
    build(8, 5, 5, maze(3, 3, { extra: 2 })),
    solve(8, 6, maze(7, 4, { collect: 3 })),
  ],
  // 6 años: llaves y puertas, y piezas giradas.
  6: [
    solve(8, 5, maze(5, 3, { doors: 1 })),
    solve(8, 6, maze(6, 3, { doors: 1 })),
    build(7, 5, 4, maze(2, 2, { rotate: true })),
    solve(8, 6, maze(6, 3, { doors: 2 })),
    build(7, 5, 4, maze(3, 2, { rotate: true, extra: 1 })),
    solve(9, 6, maze(7, 3, { doors: 2 })),
    build(8, 5, 5, maze(3, 2, { rotate: true, extra: 1 })),
    solve(9, 6, maze(7, 4, { doors: 2, collect: 2 })),
    build(8, 6, 5, maze(4, 2, { rotate: true, extra: 2 })),
    solve(10, 6, maze(8, 4, { doors: 3 })),
    build(8, 6, 6, maze(4, 3, { rotate: true, extra: 2 })),
    solve(10, 7, maze(9, 4, { doors: 3, collect: 3 })),
  ],
  // 7 años: obstáculos móviles y programar la ruta con flechas.
  7: [
    solve(9, 6, maze(7, 3, { enemies: 1 })),
    code(4, 3, { maxPath: 5, branches: 1 }),
    solve(10, 6, maze(8, 3, { enemies: 2 })),
    code(5, 3, { maxPath: 7, branches: 2 }),
    solve(10, 7, maze(9, 4, { enemies: 2, collect: 3 })),
    code(5, 4, { maxPath: 8, branches: 2, branchLen: 2 }),
    solve(11, 7, maze(10, 4, { enemies: 3, doors: 1 })),
    code(6, 4, { maxPath: 9, branches: 3, branchLen: 2 }),
    solve(12, 7, maze(11, 4, { enemies: 3, collect: 3 })),
    code(6, 5, { maxPath: 10, branches: 3, branchLen: 2 }),
    solve(12, 8, maze(12, 4, { enemies: 3, doors: 2 })),
    solve(12, 8, maze(13, 4, { enemies: 4, doors: 2, collect: 3 })),
  ],
};

/** Edades con niveles disponibles. */
export const AGES = Object.keys(TABLE).map(Number);

export function getLevels(age: number): LevelDef[] {
  return TABLE[age] ?? [];
}

/** Edad disponible más cercana a la pedida. */
export function closestAge(age: number): number {
  return AGES.reduce((best, a) => (Math.abs(a - age) < Math.abs(best - age) ? a : best), AGES[0]);
}

/** Construye el nivel: siempre el mismo laberinto para la misma edad e índice. */
export function buildLevel(age: number, index: number): BuiltLevel {
  const def = getLevels(age)[index];
  if (!def) throw new Error(`Nivel inexistente: edad ${age}, índice ${index}`);
  const minPath = def.type === 'build' ? def.missing * 2 + 1 : def.doors ? def.doors * 2 + 3 : 3;
  const place = (maze: Maze, seed: number): BuiltLevel => {
    const rng = createRng(seed * 7 + 3);
    const missing = def.type === 'build' ? pickMissing(maze, def.missing, seed) : [];
    const taken = new Set([maze.start, maze.goal, ...missing]);
    const doors = placeDoors(maze, def.doors, rng, taken);
    // Ni llaves ni objetos dentro de la ruta de un obstáculo: no se podrían alcanzar.
    const patrols = pickPatrols(maze, def.enemies, rng, new Set(doors.flatMap((d) => [d.cell, d.key])));
    for (const route of patrols) route.slice(1).forEach((c) => taken.add(c));
    const items = placeItems(maze, def.collect, rng, taken);
    const pieces = def.type === 'build' ? buildPieces(maze, missing, def.extra, def.rotate, rng) : [];
    return { def, maze, missing, pieces, items, doors, patrols, portals: [] };
  };

  // Reintenta con otra semilla si el camino salió corto o faltan callejones para los obstáculos.
  let seed = age * 1000 + index * 37 + 11;
  let level = place(generateMaze({ ...def, seed }), seed);
  const enough = (l: BuiltLevel) => l.maze.solution.length >= minPath && l.patrols.length >= def.enemies;
  for (let i = 0; i < 60 && !enough(level); i++) {
    seed++;
    level = place(generateMaze({ ...def, seed }), seed);
  }
  return level;
}

/** Nivel de recorrer a partir de un laberinto creado por un niño, o null si no se puede ganar. */
export function customLevel(m: CustomMaze): BuiltLevel | null {
  const maze: Maze = { w: m.w, h: m.h, tiles: m.tiles, start: m.start, goal: m.goal, solution: [], branches: [] };
  if (!maze.tiles[m.start] || !maze.tiles[m.goal] || m.start === m.goal) return null;

  // Un objeto por casilla, siempre sobre el camino y fuera del inicio y la meta.
  const used = new Set([m.start, m.goal]);
  const claim = (c: number) => Boolean(maze.tiles[c]) && !used.has(c) && Boolean(used.add(c));
  const pair = m.portals ?? [];
  const portals = pair.length === 2 && pair[0] !== pair[1] && pair.every(claim) ? [[pair[0], pair[1]]] : [];
  const doors = (m.doors ?? []).slice(0, CUSTOM_MAX.doors).filter((d) => d.cell !== d.key && claim(d.cell) && claim(d.key));
  const items = (m.items ?? []).slice(0, CUSTOM_MAX.items).filter(claim);
  const spots = (m.enemies ?? []).slice(0, CUSTOM_MAX.enemies).filter(claim);

  const warp = warpMap(portals);
  if (!solvable(maze, items, doors, warp)) return null;
  maze.solution = findPath(maze, m.start, m.goal, undefined, warp) ?? [m.start];

  // El obstáculo recorre su pasillo solo si no tapa un paso obligado (los cruces de
  // las puntas no cuentan: ahí solo pasa); si no, aparece y desaparece en su casilla.
  const optional = (c: number) =>
    linked(maze.w, maze.h, maze.tiles, c).length > 2 || solvable(maze, items, doors, warp, new Set([c]));
  const patrols = spots.map((cell) => {
    const route = corridorRoute(maze, cell, used);
    return route.length > 1 && route.every(optional) ? route : [cell];
  });

  const def = solve(m.w, m.h, { collect: items.length, doors: doors.length, enemies: patrols.length });
  return { def, maze, missing: [], pieces: [], items, doors, patrols, portals };
}
