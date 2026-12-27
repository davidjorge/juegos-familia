import { svg } from '../../platform/engine';
import type { GameDefinition } from '../../platform/types';
import { AGES } from './core/levels';

const icon = svg(
  `<path d="M18 26 H62 V50 H38 V74 H82" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<circle cx="18" cy="26" r="10" fill="#4CAF50" stroke="#fff" stroke-width="4"/>` +
  `<path d="M82 60 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill="#FFEB3B" stroke="#F9A825" stroke-width="2" stroke-linejoin="round"/>`,
);

/** Ficha del juego: lo único que conoce la plataforma. */
export const laberintos: GameDefinition = {
  id: 'laberintos',
  title: 'Laberintos',
  icon,
  color: '#FF9F43',
  ages: AGES,
  load: () => import('./game'),
  loadStickers: () => import('./stickers').then((m) => m.STICKERS),
};
