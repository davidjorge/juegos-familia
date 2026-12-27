import { svg } from '../../../platform/engine';
import { INK, smile, spiky, star } from './parts';
import type { Theme } from './types';

const cohete = svg(
  `<path d="M26 38 Q5 43 2 50 Q5 57 26 62Z" fill="#FF9800"/><path d="M26 43 Q13 46 11 50 Q13 54 26 57Z" fill="#FFEB3B"/>` +
  `<path d="M32 36 L18 16 Q36 16 48 32Z" fill="#E53935"/><path d="M32 64 L18 84 Q36 84 48 68Z" fill="#E53935"/>` +
  `<path d="M22 32 H58 Q84 34 96 50 Q84 66 58 68 H22 Q18 50 22 32Z" fill="#ECEFF1"/>` +
  `<path d="M74 37 Q88 42 96 50 Q88 58 74 63 Q80 50 74 37Z" fill="#E53935"/>` +
  `<circle cx="52" cy="50" r="12" fill="#4FC3F7" stroke="#90A4AE" stroke-width="4"/>` +
  `<circle cx="49" cy="48" r="2.2" fill="${INK}"/><circle cx="56" cy="48" r="2.2" fill="${INK}"/>` + smile(49, 53, 56, INK, 1.8),
);

const astronauta = svg(
  `<rect x="24" y="44" width="52" height="36" rx="10" fill="#B0BEC5"/>` +
  `<rect x="34" y="74" width="13" height="20" rx="6.5" fill="#ECEFF1"/><rect x="53" y="74" width="13" height="20" rx="6.5" fill="#ECEFF1"/>` +
  `<path d="M31 56 Q18 60 18 72" stroke="#ECEFF1" stroke-width="11" fill="none" stroke-linecap="round"/>` +
  `<path d="M69 56 Q84 52 86 40" stroke="#ECEFF1" stroke-width="11" fill="none" stroke-linecap="round"/>` +
  `<rect x="30" y="48" width="40" height="34" rx="12" fill="#FAFAFA"/>` +
  `<rect x="42" y="61" width="16" height="10" rx="3" fill="#29B6F6"/><circle cx="46" cy="66" r="1.8" fill="#E53935"/><circle cx="53" cy="66" r="1.8" fill="#FFEB3B"/>` +
  `<circle cx="50" cy="32" r="24" fill="#FAFAFA"/>` +
  `<ellipse cx="52" cy="33" rx="17" ry="15" fill="#263859"/>` +
  `<circle cx="47" cy="32" r="2.6" fill="#fff"/><circle cx="59" cy="32" r="2.6" fill="#fff"/>` + smile(48, 39, 58, '#fff', 2) +
  `<path d="M39 25 Q43 20 50 20" stroke="#6F8FCB" stroke-width="3" fill="none" stroke-linecap="round"/>`,
);

const ovni = svg(
  `<path d="M32 68 L25 84 M68 68 L75 84" stroke="#7B1FA2" stroke-width="5" stroke-linecap="round"/>` +
  `<ellipse cx="50" cy="56" rx="45" ry="16" fill="#AB47BC"/>` +
  `<path d="M29 50 Q29 18 50 18 Q71 18 71 50Z" fill="#B3E5FC"/>` +
  `<circle cx="50" cy="38" r="10" fill="#9CCC65"/>` +
  `<circle cx="46" cy="37" r="2.4" fill="${INK}"/><circle cx="54" cy="37" r="2.4" fill="${INK}"/>` + smile(46, 42, 54, INK, 1.8) +
  `<path d="M50 28 V22" stroke="#9CCC65" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="21" r="2.6" fill="#9CCC65"/>` +
  `<ellipse cx="50" cy="52" rx="24" ry="5" fill="#CE93D8"/>` +
  [[16, 58], [32, 65], [50, 67], [68, 65], [84, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#FFEB3B"/>`).join(''),
);

const planeta = svg(
  `<circle cx="50" cy="50" r="30" fill="#FF8A65"/>` +
  `<path d="M22 42 Q50 52 78 40" stroke="#FFAB91" stroke-width="7" fill="none" stroke-linecap="round"/>` +
  `<path d="M26 62 Q50 70 74 60" stroke="#F4511E" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>` +
  `<ellipse cx="50" cy="50" rx="46" ry="11" fill="none" stroke="#FFE082" stroke-width="6" transform="rotate(-18 50 50)"/>`,
);

const estrella = svg(`<g transform="translate(15 15) scale(.7)">${star('#FFE66D')}</g>`);

const luna = svg(
  `<path d="M60 14 A37 37 0 1 0 86 64 A30 30 0 1 1 60 14Z" fill="#FFF59D"/>` +
  `<circle cx="34" cy="52" r="4" fill="#F5E27A"/><circle cx="46" cy="72" r="3" fill="#F5E27A"/>`,
);

const asteroide = svg(
  `<path d="M20 44 Q24 22 46 22 Q70 20 80 40 Q88 60 70 76 Q50 88 30 76 Q14 64 20 44Z" fill="#8D93B8"/>` +
  `<circle cx="40" cy="42" r="8" fill="#737AA3"/><circle cx="62" cy="58" r="6" fill="#737AA3"/><circle cx="60" cy="34" r="4" fill="#737AA3"/><circle cx="38" cy="64" r="4" fill="#737AA3"/>`,
);


const nave = (body: string, accent: string, glass: string) =>
  svg(
    `<path d="M26 38 Q5 43 2 50 Q5 57 26 62Z" fill="#FF9800"/><path d="M26 43 Q13 46 11 50 Q13 54 26 57Z" fill="#FFEB3B"/>` +
    `<path d="M32 36 L18 16 Q36 16 48 32Z" fill="${accent}"/><path d="M32 64 L18 84 Q36 84 48 68Z" fill="${accent}"/>` +
    `<path d="M22 32 H58 Q84 34 96 50 Q84 66 58 68 H22 Q18 50 22 32Z" fill="${body}"/>` +
    `<path d="M74 37 Q88 42 96 50 Q88 58 74 63 Q80 50 74 37Z" fill="${accent}"/>` +
    `<circle cx="52" cy="50" r="12" fill="${glass}" stroke="#90A4AE" stroke-width="4"/>` +
    `<circle cx="49" cy="48" r="2.2" fill="${INK}"/><circle cx="56" cy="48" r="2.2" fill="${INK}"/>` + smile(49, 53, 56, INK, 1.8),
  );

const coheteAzul = nave('#BBDEFB', '#1E88E5', '#FFF59D');

const robot = svg(
  `<path d="M50 17 V8" stroke="#90A4AE" stroke-width="3.4" stroke-linecap="round"/><circle cx="50" cy="7" r="4.4" fill="#E53935"/>` +
  `<path d="M30 58 H16 V73 M70 58 H84 V73" stroke="#90A4AE" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<rect x="36" y="78" width="11" height="16" rx="3" fill="#90A4AE"/><rect x="53" y="78" width="11" height="16" rx="3" fill="#90A4AE"/>` +
  `<rect x="30" y="50" width="40" height="31" rx="7" fill="#78909C"/>` +
  `<rect x="38" y="57" width="24" height="13" rx="3" fill="#263238"/>` +
  `<circle cx="44" cy="63.5" r="2.4" fill="#E53935"/><circle cx="50" cy="63.5" r="2.4" fill="#FFEB3B"/><circle cx="56" cy="63.5" r="2.4" fill="#66BB6A"/>` +
  `<rect x="27" y="16" width="46" height="33" rx="9" fill="#B0BEC5"/>` +
  `<circle cx="40" cy="31" r="7" fill="#4FC3F7"/><circle cx="60" cy="31" r="7" fill="#4FC3F7"/>` +
  `<circle cx="41" cy="31" r="3" fill="${INK}"/><circle cx="61" cy="31" r="3" fill="${INK}"/>` +
  `<rect x="42" y="41" width="16" height="4" rx="2" fill="#546E7A"/>`,
);

const alien = svg(
  `<path d="M38 22 Q34 10 28 8 M62 22 Q66 10 72 8" stroke="#7CB342" stroke-width="3.6" fill="none" stroke-linecap="round"/>` +
  `<circle cx="28" cy="8" r="4.4" fill="#FFEB3B"/><circle cx="72" cy="8" r="4.4" fill="#FFEB3B"/>` +
  `<path d="M35 68 Q22 70 20 59 M65 68 Q78 70 80 59" stroke="#7CB342" stroke-width="7" fill="none" stroke-linecap="round"/>` +
  `<path d="M34 60 Q29 93 50 93 Q71 93 66 60Z" fill="#7CB342"/>` +
  `<ellipse cx="50" cy="79" rx="9" ry="8" fill="#C5E1A5"/>` +
  `<ellipse cx="50" cy="42" rx="31" ry="26" fill="#9CCC65"/>` +
  `<ellipse cx="37" cy="42" rx="8" ry="10.5" fill="${INK}" transform="rotate(15 37 42)"/><ellipse cx="63" cy="42" rx="8" ry="10.5" fill="${INK}" transform="rotate(-15 63 42)"/>` +
  `<circle cx="39" cy="38" r="2.6" fill="#fff"/><circle cx="65" cy="38" r="2.6" fill="#fff"/>` +
  smile(44, 57, 56, '#33691E', 2.4),
);

const satelite = svg(
  `<rect x="26" y="47" width="48" height="6" fill="#90A4AE"/>` +
  `<rect x="2" y="37" width="28" height="26" rx="3" fill="#1E88E5"/><rect x="70" y="37" width="28" height="26" rx="3" fill="#1E88E5"/>` +
  `<path d="M11 37 V63 M21 37 V63 M2 50 H30 M79 37 V63 M89 37 V63 M70 50 H98" stroke="#90CAF9" stroke-width="1.8"/>` +
  `<path d="M41 30 Q50 12 59 30Z" fill="#B0BEC5"/><circle cx="50" cy="15" r="3.4" fill="#E53935"/>` +
  `<rect x="34" y="29" width="32" height="42" rx="9" fill="#ECEFF1"/>` +
  `<circle cx="44" cy="46" r="3.2" fill="${INK}"/><circle cx="56" cy="46" r="3.2" fill="${INK}"/>` + smile(44, 54, 56, INK, 2.2) +
  `<rect x="44" y="71" width="12" height="7" rx="2" fill="#90A4AE"/>`,
);

const cometa = svg(
  `<path d="M58 28 Q22 26 2 12 Q15 36 4 50 Q17 57 6 80 Q30 76 60 72Z" fill="#4FC3F7"/>` +
  `<path d="M56 38 Q30 38 15 33 Q25 48 19 61 Q36 65 56 62Z" fill="#B3E5FC"/>` +
  `<circle cx="67" cy="50" r="26" fill="#FFCA28"/>` +
  `<circle cx="56" cy="38" r="4" fill="#FFE082"/>` +
  `<circle cx="61" cy="47" r="5.6" fill="#fff"/><circle cx="77" cy="47" r="5.6" fill="#fff"/>` +
  `<circle cx="62.4" cy="47.5" r="2.9" fill="${INK}"/><circle cx="78.4" cy="47.5" r="2.9" fill="${INK}"/>` +
  smile(63, 58, 76, '#E65100', 2.6),
);

const estrellita = svg(
  star('#FFD54F') +
  `<circle cx="42" cy="48" r="4" fill="${INK}"/><circle cx="58" cy="48" r="4" fill="${INK}"/>` +
  `<circle cx="43.2" cy="46.6" r="1.3" fill="#fff"/><circle cx="59.2" cy="46.6" r="1.3" fill="#fff"/>` +
  smile(44, 57, 56, '#E65100', 2.6) +
  `<circle cx="34" cy="56" r="4" fill="#FF8A65" opacity=".6"/><circle cx="66" cy="56" r="4" fill="#FF8A65" opacity=".6"/>`,
);

const rover = svg(
  `<path d="M28 40 V20" stroke="#90A4AE" stroke-width="3.4" stroke-linecap="round"/><circle cx="28" cy="18" r="4.4" fill="#E53935"/>` +
  `<path d="M73 38 V48" stroke="#90A4AE" stroke-width="6"/>` +
  `<rect x="60" y="20" width="26" height="19" rx="6" fill="#ECEFF1"/>` +
  `<circle cx="74" cy="29.5" r="6" fill="#263859"/><circle cx="75.5" cy="28" r="2" fill="#fff"/>` +
  `<rect x="20" y="35" width="36" height="9" rx="2" fill="#1E88E5"/><path d="M32 35 V44 M44 35 V44" stroke="#90CAF9" stroke-width="1.8"/>` +
  `<rect x="12" y="44" width="76" height="25" rx="9" fill="#FFB74D"/>` +
  `<rect x="22" y="52" width="20" height="8" rx="3" fill="#F57C00"/>` +
  [24, 50, 76].map((x) => `<circle cx="${x}" cy="77" r="11" fill="#455A64"/><circle cx="${x}" cy="77" r="4.6" fill="#CFD8DC"/>`).join(''),
);

const estrellaItem = svg(
  `<g transform="translate(8 8) scale(.84)">${star('#FFE66D')}</g>` +
  `<path d="M84 12 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fff"/>`,
);

const meteoro = svg(spiky('#B0BEC5', '#78909C'));

export const espacio: Theme = {
  id: 'espacio',
  name: 'Espacio',
  icon: cohete,
  colors: {
    bg: '#2C2F73',
    bg2: '#343884',
    tile: '#4B50A6',
    road: '#C3CBFF',
    roadEdge: '#8089E0',
  },
  characters: [
    { id: 'cohete', name: 'Cohete', svg: cohete },
    { id: 'astronauta', name: 'Astronauta', svg: astronauta },
    { id: 'ovni', name: 'Ovni', svg: ovni },
    { id: 'robot', name: 'Robot', svg: robot },
    { id: 'alien', name: 'Alien', svg: alien },
    { id: 'cohete-azul', name: 'Cohete azul', svg: coheteAzul },
    { id: 'satelite', name: 'Satélite', svg: satelite },
    { id: 'cometa', name: 'Cometa', svg: cometa },
    { id: 'estrellita', name: 'Estrellita', svg: estrellita },
    { id: 'rover', name: 'Explorador', svg: rover },
  ],
  goal: planeta,
  decor: [estrella, luna, asteroide, estrella],
  item: estrellaItem,
  itemName: 'las estrellas',
  enemy: meteoro,
};
