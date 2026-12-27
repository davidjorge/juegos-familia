/** Íconos de interfaz. Usan `currentColor` para tomar el color del botón. */
const icon = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const icons = {
  back: icon('<path d="M14 5l-7 7 7 7"/>'),
  next: icon('<path d="M10 5l7 7-7 7"/>'),
  play: icon('<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  check: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  grid: icon('<rect x="4" y="4" width="6.5" height="6.5" rx="1.5" fill="currentColor"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" fill="currentColor"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" fill="currentColor"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" fill="currentColor"/>'),
  gear: icon('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>'),
  lock: icon('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="currentColor"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>'),
  star: icon('<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6-4.5-4.2 6.1-.8z" fill="currentColor"/>'),
  puzzle: icon('<path d="M5 8.5h4a2.3 2.3 0 114.6 0H18.5v4.2a2.3 2.3 0 100 4.6v2.2H5z" fill="currentColor"/>'),
  path: icon('<path d="M4 18h5a3 3 0 003-3V9a3 3 0 013-3h5" stroke-width="3.4"/>'),
  pencil: icon('<path d="M4 20l1-4.5L16 4.5l3.5 3.5-11 11z"/>'),
  trash: icon('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7"/>'),
  arrows: icon('<path d="M12 4v16M4 12h16M12 4l-3 3M12 4l3 3M20 12l-3-3M20 12l-3 3"/>'),
  album: icon('<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M12 8l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z" fill="currentColor" stroke-width="1"/>'),
  erase: icon('<path d="M9 6h10a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0119 18H9l-5.5-6z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/>'),
  up: icon('<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>'),
  right: icon('<path d="M5 12h14M12.5 5.5L19 12l-6.5 6.5"/>'),
  down: icon('<path d="M12 5v14M5.5 12.5L12 19l6.5-6.5"/>'),
  left: icon('<path d="M19 12H5M11.5 5.5L5 12l6.5 6.5"/>'),
  voice: icon('<path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-6l-5 4v-4H5a2 2 0 01-2-2V7a2 2 0 012-2z"/>'),
  unlock: icon('<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" fill="currentColor"/><path d="M8.5 10.5V8a3.5 3.5 0 016.8-1.2"/>'),
  download: icon('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'),
  upload: icon('<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>'),
  soundOn: icon('<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z" fill="currentColor"/><path d="M16 9a4.5 4.5 0 010 6M18.5 6.5a8 8 0 010 11"/>'),
  soundOff: icon('<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'),
};
