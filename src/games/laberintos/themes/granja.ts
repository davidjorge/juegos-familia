import { svg } from '../../../platform/engine';
import { eye, smile, spiky, wheel } from './parts';
import type { Theme } from './types';

const pollito = svg(
  `<path d="M42 82 V93 M56 82 V93 M37 93 H47 M51 93 H61" stroke="#FB8C00" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M22 54 L7 44 L18 64Z" fill="#FFC107"/>` +
  `<ellipse cx="46" cy="62" rx="28" ry="24" fill="#FFD54F"/>` +
  `<path d="M28 60 Q40 48 54 60 Q44 76 28 60" fill="#FFC107"/>` +
  `<circle cx="66" cy="36" r="20" fill="#FFD54F"/>` +
  `<path d="M61 18 Q58 6 67 9 Q65 13 72 12 Q69 18 66 20Z" fill="#FFC107"/>` +
  `<path d="M83 33 L96 39 L83 45Z" fill="#FB8C00"/>` +
  eye(70, 33, 5.5),
);

const vaca = svg(
  `<path d="M12 46 Q3 56 8 70" stroke="#5D4037" stroke-width="3.6" fill="none" stroke-linecap="round"/>` +
  `<rect x="16" y="66" width="11" height="26" rx="5.5" fill="#E0E0E0"/><rect x="50" y="66" width="11" height="26" rx="5.5" fill="#E0E0E0"/>` +
  `<rect x="29" y="68" width="11" height="25" rx="5.5" fill="#F5F5F5"/><rect x="62" y="68" width="11" height="25" rx="5.5" fill="#F5F5F5"/>` +
  `<ellipse cx="45" cy="77" rx="8" ry="5" fill="#F8BBD0"/>` +
  `<rect x="9" y="38" width="68" height="38" rx="18" fill="#FAFAFA"/>` +
  `<ellipse cx="28" cy="50" rx="11" ry="8" fill="#424242"/><ellipse cx="52" cy="65" rx="9" ry="6" fill="#424242"/>` +
  `<path d="M70 27 Q67 15 74 15 M85 27 Q88 15 81 15" stroke="#BCAAA4" stroke-width="4" fill="none" stroke-linecap="round"/>` +
  `<ellipse cx="62" cy="31" rx="8" ry="4.5" fill="#424242" transform="rotate(-25 62 31)"/>` +
  `<rect x="62" y="22" width="31" height="36" rx="13" fill="#FAFAFA"/>` +
  `<rect x="70" y="44" width="25" height="15" rx="7.5" fill="#F8BBD0"/>` +
  `<circle cx="79" cy="51" r="1.8" fill="#AD6C80"/><circle cx="88" cy="51" r="1.8" fill="#AD6C80"/>` +
  eye(76, 35, 4.8),
);

const tractor = svg(
  `<rect x="70" y="18" width="6" height="22" rx="2.5" fill="#455A64"/>` +
  `<path d="M22 20 H52 V52 H18Z" fill="#2E7D32"/><path d="M27 26 H47 V46 H24.6Z" fill="#B3E5FC"/>` +
  `<rect x="46" y="38" width="46" height="27" rx="6" fill="#43A047"/>` +
  `<rect x="14" y="50" width="52" height="16" rx="4" fill="#43A047"/>` +
  `<rect x="86" y="45" width="6" height="9" rx="2" fill="#FFEB3B"/>` +
  eye(72, 48, 4.8) + smile(78, 57, 86, '#1B5E20') +
  wheel(30, 68, 22, '#FDD835') + wheel(78, 79, 12, '#FDD835'),
);

const granero = svg(
  `<path d="M14 50 L26 26 L50 14 L74 26 L86 50 V90 H14Z" fill="#D32F2F"/>` +
  `<path d="M10 52 L24 24 L50 11 L76 24 L90 52" stroke="#FAFAFA" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` +
  `<rect x="34" y="56" width="32" height="34" fill="#9C1F1F" stroke="#FAFAFA" stroke-width="3"/>` +
  `<path d="M34 56 L66 90 M66 56 L34 90" stroke="#FAFAFA" stroke-width="3"/>` +
  `<rect x="43" y="28" width="14" height="14" rx="2" fill="#FFF59D" stroke="#FAFAFA" stroke-width="3"/>`,
);

const paca = svg(
  `<rect x="14" y="40" width="72" height="46" rx="10" fill="#E0A030" stroke="#B87A1E" stroke-width="3"/>` +
  `<path d="M34 40 V86 M66 40 V86" stroke="#9C6414" stroke-width="4"/>` +
  `<path d="M20 52 H30 M42 50 H58 M72 54 H80 M22 68 H30 M40 72 H60 M70 70 H80" stroke="#F3C766" stroke-width="2.6" stroke-linecap="round"/>`,
);

const girasol = svg(
  `<path d="M50 92 V46" stroke="#43A047" stroke-width="6" stroke-linecap="round"/>` +
  `<path d="M50 72 Q34 66 30 54 Q46 54 50 72Z" fill="#66BB6A"/>` +
  Array.from({ length: 10 }, (_, i) => `<ellipse cx="50" cy="16" rx="7" ry="12" fill="#FDD835" transform="rotate(${i * 36} 50 36)"/>`).join('') +
  `<circle cx="50" cy="36" r="12" fill="#6D4C41"/>`,
);

const manzano = svg(
  `<rect x="44" y="56" width="12" height="36" rx="5" fill="#8D6E63"/>` +
  `<circle cx="34" cy="46" r="20" fill="#4CAF50"/><circle cx="66" cy="46" r="20" fill="#4CAF50"/><circle cx="50" cy="32" r="22" fill="#66BB6A"/>` +
  `<circle cx="36" cy="44" r="4.5" fill="#E53935"/><circle cx="60" cy="32" r="4.5" fill="#E53935"/><circle cx="68" cy="52" r="4.5" fill="#E53935"/><circle cx="48" cy="54" r="4" fill="#E53935"/>`,
);


interface QuadParts {
  /** Detrás de todo: cola. */
  tail?: string;
  /** Sobre el cuerpo y detrás de la cabeza. */
  over?: string;
  head?: string;
  /** Sobre la cabeza: orejas, hocico, ojo. */
  face: string;
}

/** Animal de cuatro patas visto de lado. */
const quad = (body: string, shade: string, o: QuadParts) =>
  svg(
    (o.tail ?? '') +
    `<rect x="16" y="66" width="11" height="26" rx="5.5" fill="${shade}"/><rect x="50" y="66" width="11" height="26" rx="5.5" fill="${shade}"/>` +
    `<rect x="29" y="68" width="11" height="25" rx="5.5" fill="${body}"/><rect x="62" y="68" width="11" height="25" rx="5.5" fill="${body}"/>` +
    `<rect x="9" y="38" width="68" height="38" rx="18" fill="${body}"/>` +
    (o.over ?? '') +
    `<rect x="62" y="22" width="31" height="36" rx="13" fill="${o.head ?? body}"/>` +
    o.face,
  );

const cerdo = quad('#F8A5B8', '#EC8AA0', {
  tail: `<path d="M11 52 Q2 52 4 44 Q8 39 11 46" stroke="#EC8AA0" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
  face:
    `<path d="M66 27 L61 11 L77 22Z" fill="#EC8AA0"/><path d="M83 22 L90 9 L93 27Z" fill="#EC8AA0"/>` +
    `<ellipse cx="84" cy="46" rx="11.5" ry="9" fill="#F06292"/>` +
    `<ellipse cx="80" cy="46" rx="2" ry="3" fill="#AD1457"/><ellipse cx="88" cy="46" rx="2" ry="3" fill="#AD1457"/>` +
    eye(74, 34, 4.8),
});

const oveja = quad('#FAFAFA', '#5D4037', {
  over: [[18, 44], [32, 36], [48, 35], [62, 40], [20, 62], [36, 70], [54, 70], [70, 62]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#FAFAFA"/>`)
    .join(''),
  head: '#5D4037',
  face:
    `<ellipse cx="62" cy="36" rx="8" ry="4.5" fill="#5D4037" transform="rotate(-20 62 36)"/>` +
    `<circle cx="70" cy="23" r="9" fill="#FAFAFA"/><circle cx="82" cy="21" r="9" fill="#FAFAFA"/>` +
    eye(77, 38, 4.8) + smile(80, 49, 89, '#fff'),
}).replace(/(<rect x="(29|62)" y="68"[^>]*fill=")#FAFAFA/g, '$1#6D4C41');

const caballo = quad('#A9692F', '#7B4A1E', {
  tail: `<path d="M13 44 Q0 54 6 78 Q13 66 18 52Z" fill="#4E342E"/>`,
  over: `<path d="M64 22 Q54 38 58 58 L68 54 Q64 38 72 24Z" fill="#4E342E"/>`,
  face:
    `<path d="M68 25 L70 9 L79 22Z" fill="#A9692F"/>` +
    `<rect x="73" y="41" width="23" height="17" rx="8.5" fill="#E0BE94"/>` +
    `<circle cx="90" cy="47" r="1.8" fill="#6D4C41"/>` +
    smile(80, 52, 88, '#6D4C41', 2) +
    eye(76, 34, 4.8),
});

const perro = quad('#DDB07A', '#B98A52', {
  tail: `<path d="M13 46 Q2 36 8 24" stroke="#DDB07A" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  over: `<ellipse cx="32" cy="50" rx="12" ry="8" fill="#8D5A2B"/>`,
  face:
    `<path d="M66 23 Q53 25 56 45 Q65 47 69 34Z" fill="#8D5A2B"/>` +
    `<rect x="75" y="40" width="21" height="16" rx="8" fill="#F5E3C8"/>` +
    `<circle cx="93" cy="44" r="3.8" fill="#3E2723"/>` +
    `<path d="M81 55 q3.4 8 7 0z" fill="#EF5350"/>` +
    eye(76, 33, 4.8),
});

const conejo = svg(
  `<circle cx="15" cy="70" r="8.5" fill="#fff"/>` +
  `<ellipse cx="62" cy="18" rx="7" ry="18" fill="#BCAAA4" transform="rotate(-10 62 18)"/><ellipse cx="77" cy="20" rx="7" ry="18" fill="#BCAAA4" transform="rotate(12 77 20)"/>` +
  `<ellipse cx="62" cy="19" rx="3" ry="12" fill="#F8BBD0" transform="rotate(-10 62 19)"/><ellipse cx="77" cy="21" rx="3" ry="12" fill="#F8BBD0" transform="rotate(12 77 21)"/>` +
  `<ellipse cx="42" cy="68" rx="28" ry="22" fill="#BCAAA4"/>` +
  `<ellipse cx="52" cy="88" rx="17" ry="6.5" fill="#A1887F"/>` +
  `<ellipse cx="60" cy="74" rx="7" ry="10" fill="#A1887F"/>` +
  `<circle cx="70" cy="46" r="20" fill="#BCAAA4"/>` +
  `<circle cx="80" cy="53" r="4.5" fill="#FF8A80" opacity=".5"/>` +
  `<circle cx="89" cy="47" r="3" fill="#F06292"/>` +
  eye(74, 41, 5.2),
);

/** Ave vista de lado; `top` va sobre la cabeza y `beak` es el pico. */
const ave = (body: string, shade: string, legs: string, beak: string, top = '') =>
  svg(
    `<path d="M42 82 V93 M56 82 V93 M37 93 H47 M51 93 H61" stroke="${legs}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M22 54 L7 44 L18 64Z" fill="${shade}"/>` +
    `<ellipse cx="46" cy="62" rx="28" ry="24" fill="${body}"/>` +
    `<path d="M28 60 Q40 48 54 60 Q44 76 28 60" fill="${shade}"/>` +
    top +
    `<circle cx="66" cy="36" r="20" fill="${body}"/>` +
    beak +
    eye(70, 33, 5.5),
  );

const gallina = ave(
  '#C98B5A',
  '#A96E40',
  '#FB8C00',
  `<path d="M83 33 L95 39 L83 45Z" fill="#FDD835"/><path d="M82 46 q4 9 -3 10 q-4 -5 3 -10" fill="#E53935"/>`,
  `<path d="M56 22 Q53 9 61 12 Q62 4 69 9 Q77 6 76 20Z" fill="#E53935"/>`,
);

const pato = ave(
  '#FFFFFF',
  '#E3E8EC',
  '#FB8C00',
  `<path d="M82 33 Q99 32 98 40 Q99 46 82 45Z" fill="#FB8C00"/>`,
);

const zanahoria = svg(
  `<path d="M50 36 Q37 14 28 18 Q40 23 46 36 M50 36 Q49 10 56 8 Q57 22 53 36 M52 36 Q65 16 73 21 Q62 25 57 37" fill="#43A047"/>` +
  `<path d="M36 38 Q50 30 64 38 L53 90 Q50 95 47 90Z" fill="#FB8C00"/>` +
  `<path d="M42 50 h10 M46 62 h10 M45 74 h8" stroke="#E65100" stroke-width="2.6" stroke-linecap="round"/>`,
);

const abrojo = svg(spiky('#A1887F', '#5D4037'));

export const granja: Theme = {
  id: 'granja',
  name: 'Granja',
  icon: vaca,
  colors: {
    bg: '#F3E08F',
    bg2: '#ECD67C',
    tile: '#FAF0BD',
    road: '#C99D6C',
    roadEdge: '#A67B4D',
  },
  characters: [
    { id: 'pollito', name: 'Pollito', svg: pollito },
    { id: 'vaca', name: 'Vaca', svg: vaca },
    { id: 'tractor', name: 'Tractor', svg: tractor },
    { id: 'cerdo', name: 'Cerdo', svg: cerdo },
    { id: 'oveja', name: 'Oveja', svg: oveja },
    { id: 'caballo', name: 'Caballo', svg: caballo },
    { id: 'perro', name: 'Perro', svg: perro },
    { id: 'conejo', name: 'Conejo', svg: conejo },
    { id: 'gallina', name: 'Gallina', svg: gallina },
    { id: 'pato', name: 'Pato', svg: pato },
  ],
  goal: granero,
  decor: [paca, girasol, manzano, girasol],
  item: zanahoria,
  itemName: 'las zanahorias',
  enemy: abrojo,
};
