import { svg } from '../../../platform/engine';
import { eye, smile, spiky, star } from './parts';
import type { Theme } from './types';

const pez = svg(
  `<path d="M24 50 L4 30 Q11 50 4 70 Z" fill="#F57C00"/>` +
  `<path d="M42 27 Q54 8 68 28Z" fill="#F57C00"/>` +
  `<ellipse cx="54" cy="50" rx="36" ry="26" fill="#FF9800"/>` +
  `<path d="M38 28 Q32 50 38 72" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>` +
  `<path d="M56 25 Q50 50 56 75" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>` +
  `<path d="M54 58 Q64 64 56 72 Q48 66 54 58" fill="#F57C00"/>` +
  eye(73, 44, 7) + smile(76, 58, 86, '#BF360C'),
);

const tortuga = svg(
  `<path d="M14 62 L3 66 L14 71Z" fill="#81C784"/>` +
  `<ellipse cx="28" cy="76" rx="11" ry="7" fill="#66BB6A" transform="rotate(25 28 76)"/>` +
  `<ellipse cx="62" cy="76" rx="11" ry="7" fill="#66BB6A" transform="rotate(-25 62 76)"/>` +
  `<rect x="62" y="48" width="16" height="13" fill="#81C784"/>` +
  `<circle cx="83" cy="50" r="13.5" fill="#81C784"/>` +
  `<path d="M10 68 Q12 28 44 28 Q76 28 78 68 Z" fill="#2E7D32"/>` +
  `<path d="M34 42 l10 -6 10 6 v11 l-10 6 -10 -6z" fill="#4CAF50"/>` +
  `<circle cx="22" cy="56" r="5" fill="#4CAF50"/><circle cx="66" cy="56" r="5" fill="#4CAF50"/>` +
  `<rect x="8" y="64" width="72" height="8" rx="4" fill="#A5D6A7"/>` +
  eye(86, 47, 4.6) + smile(84, 56, 92, '#1B5E20'),
);

const pulpo = svg(
  `<path d="M26 60 Q12 76 22 90 M40 66 Q34 82 42 92 M60 66 Q66 82 58 92 M74 60 Q88 76 78 90" stroke="#EC407A" stroke-width="10" fill="none" stroke-linecap="round"/>` +
  `<ellipse cx="50" cy="44" rx="33" ry="31" fill="#F06292"/>` +
  `<circle cx="30" cy="26" r="3" fill="#F8BBD0"/><circle cx="68" cy="22" r="3.6" fill="#F8BBD0"/><circle cx="50" cy="18" r="2.6" fill="#F8BBD0"/>` +
  eye(38, 44, 7.5) + eye(62, 44, 7.5) + smile(43, 58, 57, '#880E4F', 2.8) +
  `<circle cx="26" cy="56" r="5" fill="#FF8A80" opacity=".6"/><circle cx="74" cy="56" r="5" fill="#FF8A80" opacity=".6"/>`,
);

const cofre = svg(
  `<path d="M12 50 Q12 22 50 22 Q88 22 88 50Z" fill="#A9682E"/>` +
  `<rect x="12" y="48" width="76" height="40" rx="5" fill="#8D5524"/>` +
  `<path d="M28 27 V88 M72 27 V88" stroke="#FFC107" stroke-width="6"/>` +
  `<rect x="12" y="45" width="76" height="7" fill="#FFC107"/>` +
  `<rect x="42" y="42" width="16" height="18" rx="3" fill="#FFD54F" stroke="#F9A825" stroke-width="2"/>` +
  `<circle cx="50" cy="51" r="2.8" fill="#6D4C41"/>` +
  `<path d="M90 16 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z M10 26 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" fill="#FFF59D"/>`,
);

const coral = svg(
  `<path d="M50 90 V28 M50 68 Q33 64 31 44 M50 58 Q67 54 69 34 M31 56 Q22 52 20 40 M69 46 Q78 42 80 30" stroke="#FF7043" stroke-width="9" fill="none" stroke-linecap="round"/>` +
  `<circle cx="50" cy="28" r="4" fill="#FFAB91"/><circle cx="31" cy="44" r="3.4" fill="#FFAB91"/><circle cx="69" cy="34" r="3.4" fill="#FFAB91"/>`,
);

const algas = svg(
  `<path d="M38 92 Q26 74 38 58 Q50 42 38 20" stroke="#1E8E5A" stroke-width="9" fill="none" stroke-linecap="round"/>` +
  `<path d="M60 92 Q72 78 60 64 Q50 52 60 36" stroke="#3DB87A" stroke-width="9" fill="none" stroke-linecap="round"/>` +
  `<circle cx="74" cy="26" r="5" fill="none" stroke="#E1F5FE" stroke-width="2.5"/><circle cx="82" cy="12" r="3" fill="none" stroke="#E1F5FE" stroke-width="2"/>`,
);

const estrellaMar = svg(
  star('#FFB300') +
  `<circle cx="50" cy="48" r="3" fill="#FF8F00"/><circle cx="40" cy="58" r="2.4" fill="#FF8F00"/><circle cx="60" cy="58" r="2.4" fill="#FF8F00"/><circle cx="50" cy="32" r="2.4" fill="#FF8F00"/>`,
);


const ballena = svg(
  `<path d="M22 56 Q8 52 3 34 Q13 38 18 45 Q20 34 29 30 Q28 44 32 56Z" fill="#1565C0"/>` +
  `<path d="M56 30 Q54 17 45 14 M56 30 Q58 17 67 14" stroke="#E1F5FE" stroke-width="3.6" fill="none" stroke-linecap="round"/>` +
  `<path d="M14 58 Q14 30 52 30 Q95 30 95 58 Q95 81 52 81 Q14 81 14 58Z" fill="#1E88E5"/>` +
  `<path d="M24 70 Q54 86 90 68 Q84 81 52 81 Q30 81 24 70Z" fill="#BBDEFB"/>` +
  `<path d="M48 64 Q58 76 48 82 Q40 74 48 64" fill="#1565C0"/>` +
  eye(78, 52, 5.2) + smile(76, 63, 88, '#0D47A1'),
);

const tiburon = svg(
  `<path d="M20 52 L4 30 Q12 50 6 72Z" fill="#78909C"/>` +
  `<path d="M42 35 Q50 10 62 34Z" fill="#78909C"/>` +
  `<path d="M16 52 Q30 30 60 32 Q86 34 97 50 Q84 70 56 70 Q30 72 16 52Z" fill="#90A4AE"/>` +
  `<path d="M30 62 Q56 74 91 56 Q82 70 56 70 Q40 71 30 62Z" fill="#ECEFF1"/>` +
  `<path d="M50 62 Q55 76 44 80 Q42 70 50 62" fill="#78909C"/>` +
  `<path d="M60 44 v10 M65 44 v10" stroke="#607D8B" stroke-width="2.2" stroke-linecap="round"/>` +
  eye(79, 44, 4.8) + smile(78, 56, 90, '#37474F') +
  `<path d="M80 58.6 l2 3.2 2 -2.6z M85 58.4 l1.8 3 2 -3.4z" fill="#fff"/>`,
);

const cangrejo = svg(
  `<path d="M24 66 L11 78 M28 72 L19 87 M76 66 L89 78 M72 72 L81 87" stroke="#D32F2F" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M26 56 Q14 48 16 36 M74 56 Q86 48 84 36" stroke="#D32F2F" stroke-width="6" fill="none" stroke-linecap="round"/>` +
  `<path d="M6 30 Q4 15 17 15 L15 26 L26 21 Q29 36 16 38 Q8 38 6 30Z" fill="#E53935"/>` +
  `<path d="M94 30 Q96 15 83 15 L85 26 L74 21 Q71 36 84 38 Q92 38 94 30Z" fill="#E53935"/>` +
  `<path d="M40 48 V36 M60 48 V36" stroke="#D32F2F" stroke-width="4.4" stroke-linecap="round"/>` +
  `<ellipse cx="50" cy="63" rx="30" ry="20" fill="#EF5350"/>` +
  eye(40, 33, 6.2) + eye(60, 33, 6.2) + smile(42, 66, 58, '#7F0000', 2.8),
);

const caballito = svg(
  `<path d="M46 66 Q44 85 55 87 Q63 87 61 78 Q59 73 54 76" stroke="#F9A825" stroke-width="8" fill="none" stroke-linecap="round"/>` +
  `<path d="M36 44 Q25 50 34 60Z" fill="#FB8C00"/>` +
  `<path d="M38 34 Q29 52 42 69 Q50 73 55 64 Q61 50 55 34Z" fill="#FDD835"/>` +
  `<ellipse cx="48" cy="52" rx="8" ry="13" fill="#FFF59D"/>` +
  `<path d="M42 46 h12 M42 52 h12 M42 58 h12" stroke="#FBC02D" stroke-width="2" stroke-linecap="round"/>` +
  `<path d="M39 19 l2 -9 4 7 4 -9 3 9 5 -5 0 9z" fill="#FB8C00"/>` +
  `<rect x="58" y="25" width="24" height="10" rx="5" fill="#FDD835"/>` +
  `<circle cx="50" cy="28" r="15" fill="#FDD835"/>` +
  eye(54, 25, 5),
);

const medusa = svg(
  `<path d="M32 54 Q26 68 32 79 Q36 86 32 93 M44 56 Q40 70 46 80 Q48 87 44 93 M56 56 Q60 70 54 80 Q52 87 56 93 M68 54 Q74 68 68 79 Q64 86 68 93" stroke="#BA68C8" stroke-width="5" fill="none" stroke-linecap="round"/>` +
  `<path d="M16 54 Q16 13 50 13 Q84 13 84 54 Q76 61 67 54 Q58 61 50 54 Q42 61 33 54 Q24 61 16 54Z" fill="#CE93D8"/>` +
  `<circle cx="32" cy="26" r="3.4" fill="#E1BEE7"/><circle cx="50" cy="20" r="2.8" fill="#E1BEE7"/><circle cx="68" cy="27" r="3.6" fill="#E1BEE7"/>` +
  eye(40, 38, 6.4) + eye(60, 38, 6.4) + smile(44, 48, 56, '#6A1B9A', 2.6),
);

const delfin = svg(
  `<path d="M20 60 Q7 62 2 75 Q12 73 17 67 Q15 79 23 85 Q27 73 28 62Z" fill="#3F51B5"/>` +
  `<path d="M42 35 Q46 15 60 31Z" fill="#3F51B5"/>` +
  `<path d="M16 62 Q26 30 58 30 Q78 30 84 44 L97 47 Q99 54 84 57 Q70 74 44 72 Q26 72 16 62Z" fill="#5C6BC0"/>` +
  `<path d="M30 66 Q54 72 83 57 Q70 74 44 72 Q36 72 30 66Z" fill="#E8EAF6"/>` +
  `<path d="M52 62 Q58 76 48 80 Q44 70 52 62" fill="#3F51B5"/>` +
  eye(73, 42, 4.8) + smile(80, 51, 93, '#1A237E'),
);

const pezGlobo = svg(
  Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const p = (r: number, d: number) => `${(52 + Math.cos(a + d) * r).toFixed(1)} ${(50 + Math.sin(a + d) * r).toFixed(1)}`;
    return `<path d="M${p(29, -0.16)} L${p(41, 0)} L${p(29, 0.16)}Z" fill="#F9A825"/>`;
  }).join('') +
  `<path d="M24 50 L7 37 Q12 50 7 63Z" fill="#F9A825"/>` +
  `<circle cx="52" cy="50" r="30" fill="#FDD835"/>` +
  `<path d="M26 58 Q52 84 78 58 Q72 80 52 80 Q32 80 26 58Z" fill="#FFF9C4"/>` +
  `<path d="M46 56 Q54 62 46 68 Q40 62 46 56" fill="#F9A825"/>` +
  eye(66, 42, 7) +
  `<circle cx="80" cy="55" r="4.2" fill="#E57373"/>`,
);

const concha = svg(
  `<path d="M40 82 h20 v9 q-10 4 -20 0z" fill="#F06292"/>` +
  `<path d="M50 86 L13 47 Q19 17 50 15 Q81 17 87 47Z" fill="#F8BBD0"/>` +
  `<path d="M50 84 L24 34 M50 84 L38 20 M50 84 V16 M50 84 L62 20 M50 84 L76 34" stroke="#F48FB1" stroke-width="3" stroke-linecap="round"/>`,
);

const erizo = svg(spiky('#9C4DCC', '#6A1B9A'));

export const oceano: Theme = {
  id: 'oceano',
  name: 'Océano',
  icon: pez,
  colors: {
    bg: '#4DB8E8',
    bg2: '#43ADDF',
    tile: '#86D3F5',
    road: '#FFE9B8',
    roadEdge: '#E3C27E',
  },
  characters: [
    { id: 'pez', name: 'Pez', svg: pez },
    { id: 'tortuga', name: 'Tortuga', svg: tortuga },
    { id: 'pulpo', name: 'Pulpo', svg: pulpo },
    { id: 'ballena', name: 'Ballena', svg: ballena },
    { id: 'delfin', name: 'Delfín', svg: delfin },
    { id: 'tiburon', name: 'Tiburón', svg: tiburon },
    { id: 'cangrejo', name: 'Cangrejo', svg: cangrejo },
    { id: 'caballito', name: 'Caballito de mar', svg: caballito },
    { id: 'medusa', name: 'Medusa', svg: medusa },
    { id: 'pez-globo', name: 'Pez globo', svg: pezGlobo },
  ],
  goal: cofre,
  decor: [coral, algas, estrellaMar, algas],
  item: concha,
  itemName: 'las conchas',
  enemy: erizo,
};
