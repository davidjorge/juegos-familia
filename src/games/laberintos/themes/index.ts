import { coches } from './coches';
import { dinos } from './dinos';
import { espacio } from './espacio';
import { granja } from './granja';
import { oceano } from './oceano';
import type { Theme } from './types';

export type { Theme, ThemeCharacter } from './types';

/** Temas disponibles. Agregar un tema es agregar su archivo aquí. */
export const THEMES: Theme[] = [dinos, coches, oceano, espacio, granja];

export function getTheme(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
