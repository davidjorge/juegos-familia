import { svg } from '../../../platform/engine';
import { eye, smile, spiky, wheel } from './parts';
import type { Theme } from './types';

const coche = svg(
  `<path d="M8 62 Q8 50 20 48 L30 30 Q33 26 40 26 H62 Q68 26 72 31 L82 48 Q94 50 94 62 V70 Q94 74 90 74 H12 Q8 74 8 70Z" fill="#E53935"/>` +
  `<path d="M34 33 H48 V47 H26Z" fill="#B3E5FC"/><path d="M53 33 H64 Q66 33 67 35 L74 47 H53Z" fill="#B3E5FC"/>` +
  `<rect x="87" y="53" width="7" height="8" rx="2.5" fill="#FFEB3B"/><rect x="8" y="54" width="5" height="7" rx="2" fill="#B71C1C"/>` +
  eye(62, 41, 5) + smile(78, 63, 88, '#7F0000') +
  wheel(28, 74, 12) + wheel(74, 74, 12),
);

const camion = svg(
  `<rect x="6" y="26" width="52" height="44" rx="5" fill="#FFB74D"/>` +
  `<path d="M19 26 V70 M32 26 V70 M45 26 V70" stroke="#F57C00" stroke-width="3"/>` +
  `<path d="M58 38 H76 Q80 38 82 42 L92 58 Q94 60 94 64 V70 H58Z" fill="#1E88E5"/>` +
  `<path d="M64 44 H76 L84 58 H64Z" fill="#B3E5FC"/>` +
  `<rect x="6" y="66" width="88" height="9" rx="3" fill="#455A64"/>` +
  `<rect x="88" y="60" width="6" height="6" rx="2" fill="#FFEB3B"/>` +
  eye(73, 52, 4.5) +
  wheel(24, 77, 11) + wheel(78, 77, 11),
);

const bombero = svg(
  `<path d="M8 34 H60 M8 25 H60 M16 25 V34 M27 25 V34 M38 25 V34 M49 25 V34" stroke="#ECEFF1" stroke-width="3.4" stroke-linecap="round"/>` +
  `<rect x="6" y="38" width="60" height="32" rx="4" fill="#E53935"/>` +
  `<rect x="6" y="54" width="60" height="6" fill="#FFEB3B"/>` +
  `<rect x="72" y="25" width="10" height="8" rx="3" fill="#29B6F6"/>` +
  `<path d="M62 32 H80 Q85 32 87 36 L94 54 V70 H62Z" fill="#EF5350"/>` +
  `<path d="M68 38 H79 L86 53 H68Z" fill="#B3E5FC"/>` +
  `<rect x="6" y="66" width="88" height="9" rx="3" fill="#455A64"/>` +
  `<rect x="88" y="58" width="6" height="6" rx="2" fill="#FFEB3B"/>` +
  eye(76, 47, 4.5) +
  wheel(24, 77, 11) + wheel(78, 77, 11),
);

const garaje = svg(
  `<path d="M10 48 L50 18 L90 48 V90 H10Z" fill="#90A4AE"/>` +
  `<path d="M4 50 L50 14 L96 50 L90 57 L50 26 L10 57Z" fill="#E53935"/>` +
  `<rect x="24" y="54" width="52" height="36" rx="3" fill="#ECEFF1"/>` +
  `<path d="M24 63 H76 M24 72 H76 M24 81 H76" stroke="#B0BEC5" stroke-width="2.6"/>` +
  `<circle cx="50" cy="40" r="6" fill="#FFEB3B"/>`,
);

const cactus = svg(
  `<path d="M42 60 H34 Q27 60 27 53 V42" stroke="#388E3C" stroke-width="11" fill="none" stroke-linecap="round"/>` +
  `<path d="M58 52 H66 Q73 52 73 45 V34" stroke="#388E3C" stroke-width="11" fill="none" stroke-linecap="round"/>` +
  `<rect x="41" y="20" width="18" height="70" rx="9" fill="#43A047"/>` +
  `<path d="M50 30 V80" stroke="#2E7D32" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 7"/>` +
  `<circle cx="50" cy="20" r="6" fill="#F06292"/>`,
);

const cono = svg(
  `<rect x="18" y="78" width="64" height="11" rx="4" fill="#EF6C00"/>` +
  `<path d="M41 18 H59 L72 78 H28Z" fill="#FB8C00"/>` +
  `<path d="M36.6 38 H63.4 L66.4 52 H33.6Z" fill="#fff"/>`,
);

const llantas = svg(
  [74, 54, 34]
    .map(
      (y, i) =>
        `<ellipse cx="50" cy="${y}" rx="30" ry="12" fill="${i % 2 ? '#455A64' : '#37474F'}"/>` +
        `<ellipse cx="50" cy="${y - 2}" rx="14" ry="5" fill="#78909C"/>`,
    )
    .join(''),
);


/** Auto compacto; `top` se dibuja sobre el techo y `side` sobre la puerta. */
const auto = (body: string, dark: string, o: { top?: string; side?: string } = {}) =>
  svg(
    (o.top ?? '') +
    `<path d="M8 62 Q8 50 20 48 L30 30 Q33 26 40 26 H62 Q68 26 72 31 L82 48 Q94 50 94 62 V70 Q94 74 90 74 H12 Q8 74 8 70Z" fill="${body}"/>` +
    (o.side ?? '') +
    `<path d="M34 33 H48 V47 H26Z" fill="#B3E5FC"/><path d="M53 33 H64 Q66 33 67 35 L74 47 H53Z" fill="#B3E5FC"/>` +
    `<rect x="87" y="53" width="7" height="8" rx="2.5" fill="#FFEB3B"/><rect x="8" y="54" width="5" height="7" rx="2" fill="${dark}"/>` +
    eye(62, 41, 5) + smile(78, 64, 88, dark) +
    wheel(28, 74, 12) + wheel(74, 74, 12),
  );

const taxi = auto('#FDD835', '#5D4037', {
  top: `<rect x="41" y="17" width="18" height="10" rx="3" fill="#212121"/><rect x="45" y="20" width="10" height="4" rx="1.5" fill="#FDD835"/>`,
  side: `<path d="M14 56 h8 v5 h-8z M30 56 h8 v5 h-8z M46 56 h8 v5 h-8z M62 56 h8 v5 h-8z" fill="#212121"/>`,
});

const patrulla = auto('#FAFAFA', '#0D47A1', {
  top: `<rect x="39" y="18" width="10" height="9" rx="3" fill="#E53935"/><rect x="51" y="18" width="10" height="9" rx="3" fill="#1E88E5"/>`,
  side: `<path d="M9 55 H93 Q94 58 94 62 H8 Q8 58 9 55Z" fill="#1565C0"/>`,
});

const carreras = svg(
  `<rect x="5" y="36" width="20" height="7" rx="2.5" fill="#212121"/><rect x="12" y="42" width="5" height="14" fill="#212121"/>` +
  `<path d="M6 66 Q6 54 18 54 L36 52 Q46 38 60 38 Q70 38 75 50 L88 54 Q96 56 96 66 Q96 73 90 73 H12 Q6 73 6 66Z" fill="#1E88E5"/>` +
  `<path d="M45 50 Q52 43 60 43 Q67 43 70 50Z" fill="#B3E5FC"/>` +
  `<path d="M14 63 H84" stroke="#FFEB3B" stroke-width="4" stroke-linecap="round"/>` +
  `<rect x="90" y="59" width="6" height="6" rx="2" fill="#FFEB3B"/>` +
  eye(61, 47, 3.8) +
  wheel(27, 73, 12, '#FDD835') + wheel(76, 73, 12, '#FDD835'),
);

const autobus = svg(
  `<rect x="5" y="24" width="90" height="50" rx="9" fill="#FFB300"/>` +
  [12, 31, 50].map((x) => `<rect x="${x}" y="32" width="15" height="15" rx="3" fill="#B3E5FC"/>`).join('') +
  `<path d="M70 32 H84 Q89 32 89 37 V50 H70Z" fill="#B3E5FC"/>` +
  `<rect x="5" y="56" width="90" height="4" fill="#212121"/>` +
  `<rect x="90" y="62" width="5" height="7" rx="2" fill="#FFF59D"/>` +
  eye(80, 42, 4.6) +
  wheel(24, 76, 10.5) + wheel(76, 76, 10.5),
);

const ambulancia = svg(
  `<rect x="46" y="18" width="11" height="8" rx="3" fill="#E53935"/>` +
  `<path d="M6 30 Q6 26 10 26 H62 V70 H6Z" fill="#FAFAFA"/>` +
  `<path d="M62 36 H78 Q82 36 84 40 L94 56 V70 H62Z" fill="#FAFAFA"/>` +
  `<path d="M66 41 H77 L85 55 H66Z" fill="#B3E5FC"/>` +
  `<path d="M29 34 h9 v7 h7 v9 h-7 v7 h-9 v-7 h-7 v-9 h7z" fill="#E53935"/>` +
  `<rect x="6" y="61" width="88" height="4" fill="#E53935"/>` +
  `<rect x="6" y="66" width="88" height="9" rx="3" fill="#455A64"/>` +
  `<rect x="88" y="58" width="6" height="6" rx="2" fill="#FFEB3B"/>` +
  eye(75, 49, 4.5) +
  wheel(24, 77, 11) + wheel(78, 77, 11),
);

const pickup = svg(
  `<rect x="11" y="35" width="15" height="13" rx="2" fill="#FFB74D"/><rect x="28" y="38" width="13" height="10" rx="2" fill="#A1887F"/>` +
  `<path d="M6 48 H46 V72 H10 Q6 72 6 68Z" fill="#2E7D32"/>` +
  `<path d="M42 48 L48 30 Q50 26 55 26 H68 Q73 26 76 31 L82 46 Q94 48 94 60 V68 Q94 72 90 72 H42Z" fill="#43A047"/>` +
  `<path d="M53 33 H67 Q69 33 70 35 L75 46 H50Z" fill="#B3E5FC"/>` +
  `<rect x="87" y="52" width="7" height="8" rx="2.5" fill="#FFEB3B"/>` +
  eye(66, 40, 4.6) + smile(80, 62, 89, '#1B5E20') +
  wheel(26, 74, 12) + wheel(74, 74, 12),
);

const volteo = svg(
  `<path d="M10 30 Q20 14 30 23 Q40 12 52 30Z" fill="#8D6E63"/>` +
  `<path d="M4 30 H57 L51 66 H10Z" fill="#FDD835"/>` +
  `<path d="M18 36 L21 60 M31 36 V60 M44 36 L41 60" stroke="#F9A825" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M58 38 H76 Q80 38 82 42 L92 58 Q94 60 94 64 V70 H58Z" fill="#FB8C00"/>` +
  `<path d="M64 44 H76 L84 58 H64Z" fill="#B3E5FC"/>` +
  `<rect x="6" y="66" width="88" height="9" rx="3" fill="#455A64"/>` +
  `<rect x="88" y="60" width="6" height="6" rx="2" fill="#FFEB3B"/>` +
  eye(73, 52, 4.5) +
  wheel(24, 77, 11) + wheel(78, 77, 11),
);

const gasolina = svg(
  `<rect x="36" y="14" width="18" height="14" rx="3" fill="#455A64"/>` +
  `<path d="M26 34 Q26 27 33 27 H54 L75 45 V82 Q75 89 68 89 H33 Q26 89 26 82Z" fill="#E53935"/>` +
  `<path d="M38 52 L62 76 M62 52 L38 76" stroke="#FFCDD2" stroke-width="6" stroke-linecap="round"/>`,
);

const bache = svg(spiky('#FDD835', '#F57F17'));

export const coches: Theme = {
  id: 'coches',
  name: 'Coches',
  icon: coche,
  colors: {
    bg: '#F4BF75',
    bg2: '#EFB465',
    tile: '#FAD79C',
    road: '#7A8290',
    roadEdge: '#555C68',
  },
  characters: [
    { id: 'coche', name: 'Coche', svg: coche },
    { id: 'camion', name: 'Camión', svg: camion },
    { id: 'bombero', name: 'Bombero', svg: bombero },
    { id: 'taxi', name: 'Taxi', svg: taxi },
    { id: 'patrulla', name: 'Patrulla', svg: patrulla },
    { id: 'autobus', name: 'Autobús', svg: autobus },
    { id: 'ambulancia', name: 'Ambulancia', svg: ambulancia },
    { id: 'carreras', name: 'Coche de carreras', svg: carreras },
    { id: 'pickup', name: 'Camioneta', svg: pickup },
    { id: 'volteo', name: 'Camión de volteo', svg: volteo },
  ],
  goal: garaje,
  decor: [cactus, cono, llantas, cactus],
  item: gasolina,
  itemName: 'la gasolina',
  enemy: bache,
};
