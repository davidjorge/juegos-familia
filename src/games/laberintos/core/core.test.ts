import { describe, expect, it } from 'vitest';
import { AGES, buildLevel, closestAge, customLevel, getLevels } from './levels';
import { DIRS, findPath, generateMaze, linked, reachable, type Maze } from './maze';
import { buildPieces, corridorRoute, rotateMask, safeCell, shapeClass, solvable, warpMap } from './objects';
import { createRng } from './rng';
import { emptyProgress, isUnlocked, markDone, nextLevel } from './progress';
import { setTarget, stepWalker, walkerAt, walkerPos } from './walker';

const allLevels = AGES.flatMap((age) => getLevels(age).map((_, i) => ({ age, i })));

describe('generador de laberintos', () => {
  it('es determinista con la misma semilla', () => {
    const p = { w: 6, h: 5, seed: 42, branches: 3, branchLen: 2 };
    expect(generateMaze(p)).toEqual(generateMaze(p));
  });

  it('las conexiones son simétricas y no salen de la cuadrícula', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const m = generateMaze({ w: 5, h: 4, seed, branches: 3, branchLen: 3 });
      m.tiles.forEach((mask, c) => {
        const x = c % m.w, y = Math.floor(c / m.w);
        for (const d of DIRS) {
          if (!(mask & d.bit)) continue;
          const nx = x + d.dx, ny = y + d.dy;
          expect(nx >= 0 && ny >= 0 && nx < m.w && ny < m.h).toBe(true);
          expect(m.tiles[ny * m.w + nx] & d.opp).toBeTruthy();
        }
      });
    }
  });

  it('la solución une inicio y meta por casillas conectadas', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const m = generateMaze({ w: 6, h: 5, seed, branches: 2, branchLen: 2 });
      expect(m.solution[0]).toBe(m.start);
      expect(m.solution.at(-1)).toBe(m.goal);
      for (let i = 1; i < m.solution.length; i++) {
        expect(linked(m.w, m.h, m.tiles, m.solution[i - 1])).toContain(m.solution[i]);
      }
      expect(findPath(m, m.start, m.goal)).toEqual(m.solution);
    }
  });

  it('respeta maxPath', () => {
    const m = generateMaze({ w: 4, h: 4, seed: 7, maxPath: 5 });
    expect(m.solution.length).toBeLessThanOrEqual(5);
  });

  it('sin callejones, solo la solución tiene camino', () => {
    const m = generateMaze({ w: 4, h: 4, seed: 3 });
    expect(m.tiles.filter(Boolean).length).toBe(m.solution.length);
  });
});

describe('niveles', () => {
  it('hay 12 niveles por edad', () => {
    for (const age of AGES) expect(getLevels(age)).toHaveLength(12);
  });

  it.each(allLevels)('edad $age nivel $i se puede jugar', ({ age, i }) => {
    const level = buildLevel(age, i);
    const { def, maze, missing, items, doors, patrols, pieces } = level;
    expect(maze.solution.length).toBeGreaterThanOrEqual(3);
    expect(buildLevel(age, i)).toEqual(level);

    // Nada se encima: inicio, meta, puertas, llaves y objetos en casillas distintas con camino.
    const placed = [maze.start, maze.goal, ...doors.flatMap((d) => [d.cell, d.key]), ...items];
    expect(new Set(placed).size).toBe(placed.length);
    for (const c of placed) expect(maze.tiles[c]).toBeTruthy();

    expect(items).toHaveLength(def.collect);
    expect(doors).toHaveLength(def.doors);
    expect(patrols).toHaveLength(def.enemies);

    // Cada llave se alcanza con su puerta y las siguientes cerradas.
    doors.forEach((d, n) => {
      const closed = new Set(doors.slice(n).map((x) => x.cell));
      expect(reachable(maze, maze.start, closed).has(d.key)).toBe(true);
      expect(maze.solution).toContain(d.cell);
    });

    // Los obstáculos van por un callejón que cruza la solución lejos del inicio.
    for (const route of patrols) {
      expect(route.length).toBeGreaterThanOrEqual(3);
      expect(maze.solution.indexOf(route[0])).toBeGreaterThanOrEqual(2);
      for (let k = 1; k < route.length; k++) expect(linked(maze.w, maze.h, maze.tiles, route[k - 1])).toContain(route[k]);
    }

    if (def.type === 'build') {
      // Cada hueco tiene una pieza que encaja, girándola si hace falta.
      const pool = pieces.map(shapeClass);
      for (const c of missing) {
        const at = def.rotate ? pool.indexOf(shapeClass(maze.tiles[c])) : pieces.indexOf(maze.tiles[c]);
        expect(at).toBeGreaterThanOrEqual(0);
        if (def.rotate) pool.splice(at, 1);
      }
      expect(pieces.length).toBeGreaterThanOrEqual(missing.length);
      expect(pieces.length).toBeLessThanOrEqual(missing.length + def.extra);
    }
    if (def.type === 'code') expect(maze.solution.length - 1).toBeLessThanOrEqual(12);
    if (def.type === 'build') {
      expect(missing).toHaveLength(def.missing);
      expect(new Set(missing).size).toBe(missing.length);
      for (const c of missing) {
        expect(maze.solution).toContain(c);
        expect(c).not.toBe(maze.start);
        expect(c).not.toBe(maze.goal);
      }
    } else {
      expect(missing).toHaveLength(0);
    }
  });

  it('elige la edad disponible más cercana', () => {
    expect(closestAge(3)).toBe(3);
    expect(closestAge(7)).toBe(7);
    expect(closestAge(9)).toBe(7);
  });
});

describe('personaje', () => {
  const maze = generateMaze({ w: 5, h: 4, seed: 9 });

  it('recorre la ruta hasta el destino', () => {
    const wk = walkerAt(maze.start);
    expect(setTarget(maze, wk, maze.solution[2], 3)).toBe(true);
    expect(stepWalker(wk, 10)).toEqual(maze.solution.slice(1, 3));
    expect(wk.to).toBe(maze.solution[2]);
  });

  it('no va a destinos más lejanos que el límite', () => {
    const wk = walkerAt(maze.start);
    expect(setTarget(maze, wk, maze.goal, 3)).toBe(false);
    expect(stepWalker(wk, 10)).toEqual([]);
  });

  it('a media casilla puede regresar', () => {
    const wk = walkerAt(maze.start);
    setTarget(maze, wk, maze.solution[1], 3);
    stepWalker(wk, 0.3);
    const before = walkerPos(maze, wk);
    expect(setTarget(maze, wk, maze.start, 3)).toBe(true);
    expect(walkerPos(maze, wk).x).toBeCloseTo(before.x);
    expect(walkerPos(maze, wk).y).toBeCloseTo(before.y);
    expect(stepWalker(wk, 1)).toEqual([maze.start]);
  });
});

describe('objetos', () => {
  it('girar cuatro veces deja la pieza igual', () => {
    for (let m = 1; m < 16; m++) {
      expect(rotateMask(m, 4)).toBe(m);
      expect(shapeClass(rotateMask(m, 1))).toBe(shapeClass(m));
    }
    expect(rotateMask(1)).toBe(2);
    expect(rotateMask(8)).toBe(1);
  });

  it('las piezas sobrantes no encajan en ningún hueco', () => {
    const maze = generateMaze({ w: 6, h: 5, seed: 5, branches: 2, branchLen: 2 });
    const missing = maze.solution.slice(1, 4);
    const needed = missing.map((c) => maze.tiles[c]);
    const pieces = buildPieces(maze, missing, 2, false, createRng(1));
    const spare = [...pieces];
    for (const n of needed) spare.splice(spare.indexOf(n), 1);
    for (const s of spare) expect(needed).not.toContain(s);
  });

  it('la casilla segura queda fuera de la ruta del obstáculo', () => {
    const level = buildLevel(7, 0);
    const danger = new Set(level.patrols.flat());
    const root = level.patrols[0][0];
    const safe = safeCell(level.maze, root, danger);
    expect(danger.has(safe)).toBe(false);
    expect(level.maze.solution).toContain(safe);
  });
});

describe('progreso', () => {
  it('desbloquea en orden', () => {
    let p = emptyProgress();
    expect(isUnlocked(p, 3, 0)).toBe(true);
    expect(isUnlocked(p, 3, 1)).toBe(false);
    p = markDone(p, 3, 0);
    expect(isUnlocked(p, 3, 1)).toBe(true);
    expect(isUnlocked(p, 4, 1)).toBe(false);
    expect(nextLevel(p, 3, 12)).toBe(1);
  });

  it('guarda la estrella extra aparte', () => {
    const p = markDone(emptyProgress(), 7, 0, true);
    expect(p.done[7]).toEqual([0]);
    expect(p.bonus[7]).toEqual([0]);
    expect(markDone(emptyProgress(), 7, 0).bonus[7]).toBeUndefined();
  });

  it('no duplica niveles terminados', () => {
    const p = markDone(markDone(emptyProgress(), 3, 0), 3, 0);
    expect(p.done[3]).toEqual([0]);
  });
});

/** Pasillo horizontal de `n` casillas en una sola fila, de izquierda a derecha. */
function corridor(n: number): Maze {
  const tiles = Array.from({ length: n }, (_, i) => (i > 0 ? 8 : 0) | (i < n - 1 ? 2 : 0));
  return { w: n, h: 1, tiles, start: 0, goal: n - 1, solution: [], branches: [] };
}

/** Dos filas de `n`: la de arriba es un pasillo; abajo solo existen las casillas de `stubs`, unidas hacia arriba. */
function withStubs(n: number, stubs: number[]): Maze {
  const top = corridor(n).tiles.map((m, i) => (stubs.includes(i) ? m | 4 : m));
  const bottom = Array.from({ length: n }, (_, i) => (stubs.includes(i) ? 1 : 0));
  return { w: n, h: 2, tiles: [...top, ...bottom], start: 0, goal: n - 1, solution: [], branches: [] };
}

describe('modo crear: objetos y portales', () => {
  it('los niveles con obstáculos no esconden objetos ni llaves dentro de su ruta', () => {
    for (const { age, i } of allLevels) {
      const l = buildLevel(age, i);
      const inner = new Set(l.patrols.flatMap((r) => r.slice(1)));
      expect(l.items.some((c) => inner.has(c))).toBe(false);
      expect(l.doors.some((d) => inner.has(d.key))).toBe(false);
    }
  });

  it('la ruta con portal entra por uno y sale por el otro', () => {
    // Dos pasillos sueltos, 0-1 y 3-4, unidos solo por el portal 1 <-> 3.
    const m = corridor(5);
    m.tiles = [2, 8, 0, 2, 8];
    const warp = warpMap([[1, 3]]);
    expect(findPath(m, 0, 4)).toBeNull();
    expect(findPath(m, 0, 4, undefined, warp)).toEqual([0, 1, 3, 4]);
    expect(solvable(m, [], [], warp)).toBe(true);
    expect(solvable(m, [], [], new Map())).toBe(false);
  });

  it('una puerta necesita su llave antes de ella', () => {
    const m = corridor(6);
    expect(solvable(m, [], [{ cell: 3, key: 1, color: 0 }], new Map())).toBe(true);
    expect(solvable(m, [], [{ cell: 3, key: 4, color: 0 }], new Map())).toBe(false);
  });

  it('hay que poder recoger todos los objetos', () => {
    const m = withStubs(5, [2]);
    expect(solvable(m, [7], [], new Map())).toBe(true);
    // Con la casilla 2 tapada no se llega ni al objeto ni a la meta.
    expect(solvable(m, [7], [], new Map(), new Set([2]))).toBe(false);
  });

  it('detecta la trampa de un portal que deja encerrado', () => {
    // 0-1-2 y 4-5-6-7 sueltos; portal 1 <-> 5. La puerta en 6 tapa la meta y su llave quedó en 2,
    // detrás del portal: al entrar a 1 se sale en 5 y desde ahí solo se vuelve a 1 pasando por 4.
    const m = corridor(8);
    m.tiles = [2, 10, 8, 0, 2, 10, 10, 8];
    const warp = warpMap([[1, 5]]);
    expect(solvable(m, [], [{ cell: 6, key: 2, color: 0 }], warp)).toBe(true);
    // Sin la casilla 4 no hay cómo volver a entrar al portal para llegar a la llave.
    expect(solvable(m, [], [{ cell: 6, key: 2, color: 0 }], warp, new Set([4]))).toBe(false);
  });

  it('el obstáculo recorre su pasillo y se detiene en cruces y objetos', () => {
    const m = corridor(9);
    expect(corridorRoute(m, 4, new Set())).toEqual([6, 5, 4, 3, 2]);
    expect(corridorRoute(m, 4, new Set([3]))).toEqual([6, 5, 4]);
    const cross = withStubs(5, [2]);
    expect(corridorRoute(cross, 2, new Set())).toEqual([2]);
    expect(corridorRoute(cross, 7, new Set())).toEqual([2, 7]);
  });

  it('arma el nivel de un laberinto guardado sin objetos', () => {
    const { w, h, tiles, start, goal } = corridor(5);
    const level = customLevel({ w, h, tiles, start, goal })!;
    expect(level.maze.solution).toEqual([0, 1, 2, 3, 4]);
    expect([level.items, level.doors, level.patrols, level.portals]).toEqual([[], [], [], []]);
  });

  it('descarta objetos fuera del camino o encimados, y rechaza lo que no se puede ganar', () => {
    const m = withStubs(6, [2]);
    const base = { w: m.w, h: m.h, tiles: m.tiles, start: m.start, goal: m.goal };
    const level = customLevel({ ...base, items: [8, 8, 9, 0], doors: [{ cell: 4, key: 1, color: 0 }], portals: [3] })!;
    expect(level.items).toEqual([8]);
    expect(level.doors).toHaveLength(1);
    expect(level.portals).toEqual([]);
    expect(level.def).toMatchObject({ collect: 1, doors: 1 });
    expect(customLevel({ ...base, doors: [{ cell: 1, key: 4, color: 0 }] })).toBeNull();
  });

  it('en un paso obligado el obstáculo se queda en su casilla; en un callejón, lo recorre', () => {
    const m = withStubs(7, [3]);
    const base = { w: m.w, h: m.h, tiles: m.tiles, start: m.start, goal: m.goal };
    expect(customLevel({ ...base, enemies: [1] })!.patrols).toEqual([[1]]);
    expect(customLevel({ ...base, enemies: [10] })!.patrols).toEqual([[3, 10]]);
    // Con un objeto al fondo del callejón, el obstáculo no puede taparlo.
    const long = withStubs(7, [3]);
    long.tiles[10] |= 2;
    long.tiles[11] = 8;
    const blocked = customLevel({ ...base, tiles: long.tiles, items: [11], enemies: [10] })!;
    expect(blocked.patrols).toEqual([[10]]);
  });
});
