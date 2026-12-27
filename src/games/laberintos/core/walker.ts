import { cellX, cellY, findPath, type Maze } from './maze';

/**
 * Posición del personaje sobre el camino: entre `from` y `to`, con avance
 * `t` de 0 a 1. `route` son las casillas que siguen después de `to`.
 */
export interface Walker {
  from: number;
  to: number;
  t: number;
  route: number[];
}

export function walkerAt(cell: number): Walker {
  return { from: cell, to: cell, t: 1, route: [] };
}

export function isResting(wk: Walker): boolean {
  return wk.t >= 1 && wk.route.length === 0;
}

/**
 * Dirige al personaje hacia `target` si está a `maxSteps` casillas o menos
 * por el camino. A media casilla puede seguir o regresar, lo que quede más cerca.
 */
export function setTarget(maze: Maze, wk: Walker, target: number, maxSteps: number, blocked?: ReadonlySet<number>): boolean {
  const ahead = findPath(maze, wk.to, target, blocked);
  const costAhead = ahead ? 1 - wk.t + ahead.length - 1 : Infinity;
  const back = wk.t < 1 ? findPath(maze, wk.from, target, blocked) : null;
  const costBack = back ? wk.t + back.length - 1 : Infinity;

  if (Math.min(costAhead, costBack) > maxSteps) return false;
  if (costBack < costAhead) {
    [wk.from, wk.to] = [wk.to, wk.from];
    wk.t = 1 - wk.t;
    wk.route = back!.slice(1);
  } else {
    wk.route = ahead!.slice(1);
  }
  return true;
}

/** Avanza `dist` casillas por la ruta. Devuelve las casillas a las que llegó. */
export function stepWalker(wk: Walker, dist: number): number[] {
  const arrived: number[] = [];
  while (dist > 0) {
    if (wk.t >= 1) {
      const next = wk.route.shift();
      if (next === undefined) break;
      wk.from = wk.to;
      wk.to = next;
      wk.t = 0;
    }
    const adv = Math.min(dist, 1 - wk.t);
    wk.t += adv;
    dist -= adv;
    if (wk.t >= 1) {
      wk.t = 1;
      arrived.push(wk.to);
    }
  }
  return arrived;
}

/** Posición en unidades de casilla (el centro de la casilla 0 es 0.5, 0.5). */
export function walkerPos(maze: Maze, wk: Walker): { x: number; y: number } {
  const ax = cellX(maze, wk.from), ay = cellY(maze, wk.from);
  const bx = cellX(maze, wk.to), by = cellY(maze, wk.to);
  return { x: ax + (bx - ax) * wk.t + 0.5, y: ay + (by - ay) * wk.t + 0.5 };
}
