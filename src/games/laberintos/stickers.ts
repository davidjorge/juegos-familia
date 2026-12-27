import type { Sticker } from '../../platform/types';
import { THEMES } from './themes';

/** Calcomanías del juego: los personajes y la meta de cada tema. */
export const STICKERS: Sticker[] = THEMES.flatMap((t) => [
  ...t.characters.map((c) => ({ id: `lab:${t.id}:${c.id}`, svg: c.svg })),
  { id: `lab:${t.id}:meta`, svg: t.goal },
]);

/** Calcomanías de un tema, con la del personaje elegido primero. */
export function themeStickers(themeId: string, characterId: string): Sticker[] {
  const first = `lab:${themeId}:${characterId}`;
  const list = STICKERS.filter((s) => s.id.startsWith(`lab:${themeId}:`));
  return [...list.filter((s) => s.id === first), ...list.filter((s) => s.id !== first)];
}
