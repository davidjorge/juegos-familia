export interface LabSelection {
  theme: string;
  character: string;
  age: number;
}

export interface LabProgress {
  v: 1;
  /** Última configuración de partida elegida. */
  last: LabSelection | null;
  /** Edad → índices de niveles terminados. */
  done: Record<string, number[]>;
  /** Edad → niveles terminados sin chocar con ningún obstáculo. */
  bonus: Record<string, number[]>;
}

export const emptyProgress = (): LabProgress => ({ v: 1, last: null, done: {}, bonus: {} });

/** Completa los campos que no existían en progresos guardados antes. */
export const normalizeProgress = (p: Partial<LabProgress>): LabProgress => ({ ...emptyProgress(), ...p });

export function isDone(p: LabProgress, age: number, index: number): boolean {
  return (p.done[age] ?? []).includes(index);
}

export function hasBonus(p: LabProgress, age: number, index: number): boolean {
  return (p.bonus[age] ?? []).includes(index);
}

/** Un nivel se abre cuando el anterior está terminado. */
export function isUnlocked(p: LabProgress, age: number, index: number): boolean {
  return index === 0 || isDone(p, age, index - 1);
}

const add = (map: Record<string, number[]>, age: number, index: number) =>
  (map[age] ?? []).includes(index) ? map : { ...map, [age]: [...(map[age] ?? []), index].sort((a, b) => a - b) };

export function markDone(p: LabProgress, age: number, index: number, bonus = false): LabProgress {
  return { ...p, done: add(p.done, age, index), bonus: bonus ? add(p.bonus, age, index) : p.bonus };
}

/** Primer nivel sin terminar, o el último si ya terminó todos. */
export function nextLevel(p: LabProgress, age: number, total: number): number {
  for (let i = 0; i < total; i++) if (!isDone(p, age, i)) return i;
  return total - 1;
}
