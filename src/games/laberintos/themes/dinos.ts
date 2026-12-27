import { svg } from '../../../platform/engine';
import { eye, smile, spiky } from './parts';
import type { Theme } from './types';

const trex = svg(
  `<path d="M36 60 Q12 62 3 40 Q22 50 42 46 Z" fill="#43A047"/>` +
  `<path d="M22 50 l-3 -8 8 5z M33 46 l-2 -9 8 6z" fill="#2E7D32"/>` +
  `<rect x="30" y="72" width="13" height="21" rx="6.5" fill="#2E7D32"/><rect x="50" y="72" width="13" height="21" rx="6.5" fill="#388E3C"/>` +
  `<ellipse cx="47" cy="61" rx="22" ry="21" fill="#4CAF50"/>` +
  `<ellipse cx="53" cy="67" rx="12" ry="12.5" fill="#DCEDC8"/>` +
  `<rect x="47" y="26" width="20" height="28" fill="#4CAF50"/>` +
  `<rect x="46" y="10" width="46" height="33" rx="15" fill="#4CAF50"/>` +
  eye(70, 23) +
  `<circle cx="87" cy="20" r="1.6" fill="#1B5E20"/>` +
  `<path d="M68 35 Q80 41 90 32" stroke="#1B5E20" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
  `<path d="M73 37.6 l2 4 2 -3.2z M80 37.4 l2 4 2 -4.6z" fill="#fff"/>` +
  `<path d="M63 54 q8 -1 12 4" stroke="#2E7D32" stroke-width="5" fill="none" stroke-linecap="round"/>`,
);

const triceratops = svg(
  `<path d="M22 60 Q7 62 3 49 Q14 55 25 51 Z" fill="#4FA3D9"/>` +
  `<rect x="20" y="68" width="12" height="22" rx="6" fill="#2F7FB5"/><rect x="48" y="68" width="12" height="22" rx="6" fill="#2F7FB5"/>` +
  `<rect x="32" y="70" width="12" height="22" rx="6" fill="#3F93CC"/><rect x="60" y="70" width="12" height="22" rx="6" fill="#3F93CC"/>` +
  `<ellipse cx="43" cy="58" rx="28" ry="19" fill="#5DB4E8"/>` +
  `<circle cx="64" cy="38" r="22" fill="#F2A65A"/><circle cx="64" cy="38" r="15" fill="#F7C58D"/>` +
  `<path d="M70 38 L75 14 L83 38 Z" fill="#FFF8E1"/>` +
  `<ellipse cx="78" cy="52" rx="18" ry="15" fill="#5DB4E8"/>` +
  `<path d="M90 46 L98 34 L96 51 Z" fill="#FFF8E1"/>` +
  eye(78, 49, 5.5) +
  `<path d="M84 61 Q90 63 94 58" stroke="#1F5F8B" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
);

const cuelloLargo = svg(
  `<path d="M24 66 Q7 69 2 55 Q14 61 27 56 Z" fill="#9C6ADE"/>` +
  `<rect x="20" y="72" width="12" height="21" rx="6" fill="#7E4FC4"/><rect x="46" y="72" width="12" height="21" rx="6" fill="#7E4FC4"/>` +
  `<rect x="32" y="74" width="12" height="20" rx="6" fill="#8E5BD6"/>` +
  `<ellipse cx="39" cy="64" rx="25" ry="17" fill="#A77BE8"/>` +
  `<path d="M46 62 Q54 30 66 16 L80 24 Q68 38 64 68 Z" fill="#A77BE8"/>` +
  `<ellipse cx="77" cy="19" rx="15" ry="11" fill="#A77BE8"/>` +
  `<circle cx="30" cy="60" r="4" fill="#8E5BD6"/><circle cx="42" cy="68" r="3.4" fill="#8E5BD6"/><circle cx="46" cy="56" r="2.8" fill="#8E5BD6"/>` +
  eye(78, 16, 5) +
  `<path d="M79 25 Q85 27 89 22" stroke="#5E35B1" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
);

const nido = svg(
  `<ellipse cx="50" cy="74" rx="42" ry="17" fill="#795548"/>` +
  `<ellipse cx="32" cy="55" rx="12" ry="16" fill="#FFF8E1" transform="rotate(-12 32 55)"/>` +
  `<ellipse cx="68" cy="55" rx="12" ry="16" fill="#FFF8E1" transform="rotate(12 68 55)"/>` +
  `<ellipse cx="50" cy="49" rx="13.5" ry="18" fill="#FFFDE7"/>` +
  `<circle cx="46" cy="42" r="2.6" fill="#AED581"/><circle cx="55" cy="50" r="3" fill="#AED581"/><circle cx="30" cy="52" r="2.4" fill="#FFCC80"/><circle cx="70" cy="50" r="2.4" fill="#FFCC80"/>` +
  `<path d="M8 72 Q50 92 92 72 Q92 94 50 96 Q8 94 8 72Z" fill="#A1887F"/>` +
  `<path d="M18 80 l14 6 M40 84 l16 3 M66 86 l14 -5 M28 90 l12 2 M58 92 l12 -2" stroke="#6D4C41" stroke-width="2.6" stroke-linecap="round"/>`,
);

const palma = svg(
  `<path d="M46 92 Q44 66 50 44 L57 46 Q52 68 56 92 Z" fill="#8D6E63"/>` +
  `<ellipse cx="29" cy="48" rx="22" ry="8" fill="#2E9E4F" transform="rotate(28 29 48)"/>` +
  `<ellipse cx="74" cy="48" rx="22" ry="8" fill="#2E9E4F" transform="rotate(-28 74 48)"/>` +
  `<ellipse cx="30" cy="32" rx="23" ry="8.5" fill="#43B863" transform="rotate(-18 30 32)"/>` +
  `<ellipse cx="73" cy="32" rx="23" ry="8.5" fill="#43B863" transform="rotate(18 73 32)"/>` +
  `<ellipse cx="52" cy="24" rx="9" ry="20" fill="#5CCB78"/>` +
  `<circle cx="50" cy="45" r="5" fill="#6D4C41"/><circle cx="57" cy="47" r="4.5" fill="#795548"/>`,
);

const arbusto = svg(
  `<circle cx="30" cy="64" r="20" fill="#3FA858"/><circle cx="70" cy="64" r="20" fill="#3FA858"/><circle cx="50" cy="50" r="24" fill="#55C06E"/>` +
  `<rect x="12" y="66" width="76" height="18" rx="9" fill="#3FA858"/>` +
  `<circle cx="40" cy="48" r="3.5" fill="#FF8A80"/><circle cx="62" cy="58" r="3.5" fill="#FFD54F"/><circle cx="28" cy="66" r="3" fill="#FFD54F"/>`,
);

const roca = svg(
  `<path d="M14 78 Q10 54 30 42 Q48 30 66 40 Q90 52 86 78 Q84 86 50 86 Q16 86 14 78Z" fill="#9E9E9E"/>` +
  `<path d="M30 50 Q44 40 58 46" stroke="#CFCFCF" stroke-width="5" fill="none" stroke-linecap="round"/>` +
  `<path d="M60 70 l8 -6 M36 72 l-6 -5" stroke="#757575" stroke-width="3" stroke-linecap="round"/>`,
);


interface Palette {
  body: string;
  dark: string;
  belly: string;
}

/** Dino de dos patas. `back` se dibuja detrás del cuerpo y `top` encima de la cabeza. */
const biped = (c: Palette, o: { back?: string; top?: string; teeth?: boolean } = {}) =>
  svg(
    `<path d="M36 60 Q12 62 3 40 Q22 50 42 46 Z" fill="${c.dark}"/>` +
    (o.back ?? '') +
    `<rect x="30" y="72" width="13" height="21" rx="6.5" fill="${c.dark}"/><rect x="50" y="72" width="13" height="21" rx="6.5" fill="${c.dark}"/>` +
    `<ellipse cx="47" cy="61" rx="22" ry="21" fill="${c.body}"/>` +
    `<ellipse cx="53" cy="67" rx="12" ry="12.5" fill="${c.belly}"/>` +
    `<rect x="47" y="26" width="20" height="28" fill="${c.body}"/>` +
    `<rect x="46" y="10" width="46" height="33" rx="15" fill="${c.body}"/>` +
    (o.top ?? '') +
    eye(70, 23) +
    `<circle cx="87" cy="20" r="1.6" fill="${c.dark}"/>` +
    smile(69, 34, 89, c.dark, 2.6) +
    (o.teeth ? `<path d="M73 37.6 l2 4 2 -3.2z M80 37.4 l2 4 2 -4.6z" fill="#fff"/>` : '') +
    `<path d="M63 54 q8 -1 12 4" stroke="${c.dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  );

/** Dino de cuatro patas. `back` va detrás del cuerpo y `front` encima. */
const quad = (c: Palette, o: { tail?: string; back?: string; front?: string } = {}) =>
  svg(
    (o.tail ?? `<path d="M22 60 Q7 62 3 49 Q14 55 25 51 Z" fill="${c.body}"/>`) +
    `<rect x="20" y="68" width="12" height="22" rx="6" fill="${c.dark}"/><rect x="48" y="68" width="12" height="22" rx="6" fill="${c.dark}"/>` +
    `<rect x="32" y="70" width="12" height="22" rx="6" fill="${c.belly}"/><rect x="60" y="70" width="12" height="22" rx="6" fill="${c.belly}"/>` +
    (o.back ?? '') +
    `<ellipse cx="43" cy="58" rx="28" ry="19" fill="${c.body}"/>` +
    `<ellipse cx="78" cy="52" rx="17" ry="15" fill="${c.body}"/>` +
    (o.front ?? '') +
    eye(79, 48, 5.5) +
    smile(84, 59, 93, c.dark),
  );

const espinosaurio = biped(
  { body: '#26A69A', dark: '#00796B', belly: '#E0F2F1' },
  {
    teeth: true,
    back:
      `<path d="M24 52 Q26 12 46 18 Q60 22 62 46 Z" fill="#FF7043"/>` +
      `<path d="M34 46 V24 M44 46 V20 M54 46 V26" stroke="#E64A19" stroke-width="2.4" stroke-linecap="round"/>`,
  },
);

const parasaurolofo = biped(
  { body: '#FBC02D', dark: '#F57F17', belly: '#FFF9C4' },
  { back: `<path d="M60 16 Q42 0 24 8 Q42 12 52 28Z" fill="#F57F17"/>` },
);

const velociraptor = biped(
  { body: '#E0623A', dark: '#B5431F', belly: '#FFE0B2' },
  {
    teeth: true,
    back: `<path d="M8 44 l-6 -10 10 4z M14 47 l-4 -11 9 6z" fill="#29B6F6"/>`,
    top: `<path d="M48 16 l-9 -7 10 1 -5 -9 10 6 1 -7 6 12z" fill="#29B6F6"/>`,
  },
);

const estegosaurio = quad(
  { body: '#8BC34A', dark: '#558B2F', belly: '#7CB342' },
  {
    back: `<path d="M16 46 l7 -15 8 13z M31 40 l9 -20 9 18z M50 40 l8 -17 8 18z" fill="#FF7043"/>`,
    front: `<path d="M5 50 l-4 -10 8 5z M11 53 l-3 -11 8 6z" fill="#FFF8E1"/>`,
  },
);

const anquilosaurio = quad(
  { body: '#BCA18E', dark: '#8D6E63', belly: '#A68B78' },
  {
    tail: `<path d="M22 60 Q10 60 8 52 Q16 54 25 51 Z" fill="#BCA18E"/><circle cx="7" cy="50" r="8" fill="#6D4C41"/>`,
    front:
      `<path d="M14 58 Q18 34 43 34 Q68 34 71 58Z" fill="#6D4C41"/>` +
      [[26, 46], [38, 40], [50, 40], [60, 47], [32, 54], [45, 51], [56, 55]]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#D7CCC8"/>`)
        .join(''),
  },
);

const pterodactilo = svg(
  `<path d="M42 54 Q34 20 8 14 Q14 30 10 44 Q24 40 34 60Z" fill="#7E57C2"/>` +
  `<path d="M38 62 Q20 68 6 86 Q26 84 34 78 Q40 86 52 70Z" fill="#B39DDB"/>` +
  `<ellipse cx="46" cy="58" rx="20" ry="13" fill="#9575CD"/>` +
  `<ellipse cx="50" cy="62" rx="11" ry="7" fill="#D1C4E9"/>` +
  `<path d="M62 62 l6 10 M56 66 l4 10" stroke="#7E57C2" stroke-width="3.4" stroke-linecap="round"/>` +
  `<path d="M66 38 L46 24 L66 48Z" fill="#7E57C2"/>` +
  `<path d="M78 39 L99 46 L78 53Z" fill="#FFB74D"/>` +
  `<circle cx="70" cy="45" r="13" fill="#9575CD"/>` +
  eye(73, 42, 4.8),
);

const bebe = svg(
  `<path d="M43 21 l3 -9 4 7 4 -9 4 10z" fill="#F57C00"/>` +
  `<circle cx="50" cy="42" r="23" fill="#FFB74D"/>` +
  eye(41, 40, 5.8) + eye(57, 40, 5.8) + smile(44, 51, 56, '#BF360C') +
  `<circle cx="33" cy="50" r="4" fill="#FF8A80" opacity=".6"/><circle cx="67" cy="50" r="4" fill="#FF8A80" opacity=".6"/>` +
  `<path d="M17 58 l8 7 8 -9 8 9 9 -9 9 9 8 -9 8 9 8 -7 Q86 93 50 95 Q14 93 17 58Z" fill="#FFF8E1"/>` +
  `<circle cx="33" cy="78" r="4.4" fill="#AED581"/><circle cx="60" cy="84" r="5" fill="#FFCC80"/><circle cx="71" cy="70" r="3.4" fill="#AED581"/>` +
  `<circle cx="27" cy="60" r="5.5" fill="#FFB74D"/><circle cx="73" cy="60" r="5.5" fill="#FFB74D"/>`,
);

const huevo = svg(
  `<ellipse cx="50" cy="54" rx="27" ry="34" fill="#FFF8E1" stroke="#E2CF96" stroke-width="3"/>` +
  `<circle cx="40" cy="42" r="5" fill="#AED581"/><circle cx="60" cy="56" r="6" fill="#FFCC80"/><circle cx="44" cy="70" r="4.4" fill="#AED581"/><circle cx="62" cy="36" r="3.4" fill="#FFCC80"/>`,
);

const lava = svg(spiky('#FF7043', '#D84315'));

export const dinos: Theme = {
  id: 'dinos',
  name: 'Dinos',
  icon: trex,
  colors: {
    bg: '#8FD16F',
    bg2: '#82C663',
    tile: '#B4E496',
    road: '#F7DFA6',
    roadEdge: '#D9B46C',
  },
  characters: [
    { id: 'trex', name: 'T-rex', svg: trex },
    { id: 'triceratops', name: 'Triceratops', svg: triceratops },
    { id: 'cuello-largo', name: 'Cuello largo', svg: cuelloLargo },
    { id: 'estegosaurio', name: 'Estegosaurio', svg: estegosaurio },
    { id: 'pterodactilo', name: 'Pterodáctilo', svg: pterodactilo },
    { id: 'espinosaurio', name: 'Espinosaurio', svg: espinosaurio },
    { id: 'anquilosaurio', name: 'Anquilosaurio', svg: anquilosaurio },
    { id: 'parasaurolofo', name: 'Parasaurolofo', svg: parasaurolofo },
    { id: 'velociraptor', name: 'Velociraptor', svg: velociraptor },
    { id: 'bebe', name: 'Bebé dino', svg: bebe },
  ],
  goal: nido,
  decor: [palma, arbusto, roca, palma],
  item: huevo,
  itemName: 'los huevos',
  enemy: lava,
};
