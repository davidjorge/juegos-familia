import { svg } from '../engine';

const INK = '#2B2B2B';
const eyes = (y = 50) =>
  `<circle cx="38" cy="${y}" r="5" fill="${INK}"/><circle cx="62" cy="${y}" r="5" fill="${INK}"/>` +
  `<circle cx="39.6" cy="${y - 1.6}" r="1.7" fill="#fff"/><circle cx="63.6" cy="${y - 1.6}" r="1.7" fill="#fff"/>`;
const smile = (y = 67) =>
  `<path d="M43 ${y} Q50 ${y + 7} 57 ${y}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const cheeks = '<circle cx="27" cy="62" r="5.5" fill="#FF8A80" opacity=".55"/><circle cx="73" cy="62" r="5.5" fill="#FF8A80" opacity=".55"/>';
const nose = (color = INK) => `<ellipse cx="50" cy="60" rx="5" ry="3.6" fill="${color}"/>`;
const head = (color: string, r = 33) => `<circle cx="50" cy="56" r="${r}" fill="${color}"/>`;

export interface Avatar {
  id: string;
  svg: string;
}

export const AVATARS: Avatar[] = [
  {
    id: 'oso',
    svg: svg(
      `<circle cx="24" cy="28" r="12" fill="#B5793F"/><circle cx="76" cy="28" r="12" fill="#B5793F"/>` +
      `<circle cx="24" cy="28" r="6" fill="#E8B988"/><circle cx="76" cy="28" r="6" fill="#E8B988"/>` +
      head('#C48A4E') + `<ellipse cx="50" cy="65" rx="14" ry="11" fill="#E8B988"/>` +
      eyes() + nose() + smile(66) + cheeks,
    ),
  },
  {
    id: 'gato',
    svg: svg(
      `<path d="M19 40 L22 8 L46 26 Z" fill="#F4A259"/><path d="M81 40 L78 8 L54 26 Z" fill="#F4A259"/>` +
      `<path d="M25 30 L26 16 L37 25 Z" fill="#FFD3B0"/><path d="M75 30 L74 16 L63 25 Z" fill="#FFD3B0"/>` +
      head('#F7B26A') + eyes() + `<path d="M46 58 h8 l-4 5z" fill="#E57373"/>` + smile(66) +
      `<path d="M30 60 H14 M30 65 L15 69 M70 60 H86 M70 65 L85 69" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,
    ),
  },
  {
    id: 'conejo',
    svg: svg(
      `<ellipse cx="36" cy="20" rx="9" ry="19" fill="#F3EDE7"/><ellipse cx="64" cy="20" rx="9" ry="19" fill="#F3EDE7"/>` +
      `<ellipse cx="36" cy="21" rx="4" ry="13" fill="#F8BBD0"/><ellipse cx="64" cy="21" rx="4" ry="13" fill="#F8BBD0"/>` +
      `<circle cx="50" cy="60" r="30" fill="#F3EDE7"/>` + eyes(55) + nose('#F06292').replace('cy="60"', 'cy="64"') + smile(70) + cheeks,
    ),
  },
  {
    id: 'rana',
    svg: svg(
      `<circle cx="31" cy="32" r="13" fill="#66BB6A"/><circle cx="69" cy="32" r="13" fill="#66BB6A"/>` +
      `<ellipse cx="50" cy="60" rx="37" ry="29" fill="#7CCB7F"/>` +
      `<circle cx="31" cy="32" r="8" fill="#fff"/><circle cx="69" cy="32" r="8" fill="#fff"/>` +
      `<circle cx="32" cy="33" r="4" fill="${INK}"/><circle cx="68" cy="33" r="4" fill="${INK}"/>` +
      `<path d="M32 64 Q50 80 68 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` + cheeks,
    ),
  },
  {
    id: 'pollito',
    svg: svg(
      `<path d="M50 24 Q44 10 52 8 Q50 14 58 12 Q54 18 50 24" fill="#F9A825"/>` +
      head('#FFD54F') + eyes() + `<path d="M43 59 h14 l-7 10z" fill="#FB8C00"/>` + cheeks,
    ),
  },
  {
    id: 'panda',
    svg: svg(
      `<circle cx="24" cy="28" r="12" fill="${INK}"/><circle cx="76" cy="28" r="12" fill="${INK}"/>` +
      head('#FAFAFA') +
      `<ellipse cx="37" cy="50" rx="9" ry="11" fill="${INK}" transform="rotate(-15 37 50)"/><ellipse cx="63" cy="50" rx="9" ry="11" fill="${INK}" transform="rotate(15 63 50)"/>` +
      `<circle cx="38" cy="50" r="3.6" fill="#fff"/><circle cx="62" cy="50" r="3.6" fill="#fff"/>` +
      nose().replace('cy="60"', 'cy="63"') + smile(69),
    ),
  },
  {
    id: 'zorro',
    svg: svg(
      `<path d="M17 42 L18 8 L44 28 Z" fill="#EF6C00"/><path d="M83 42 L82 8 L56 28 Z" fill="#EF6C00"/>` +
      head('#F57C00') + `<path d="M19 62 Q34 58 50 70 Q66 58 81 62 Q76 86 50 89 Q24 86 19 62Z" fill="#FFF3E0"/>` +
      eyes() + nose().replace('cy="60"', 'cy="68"') + smile(74),
    ),
  },
  {
    id: 'leon',
    svg: svg(
      `<circle cx="50" cy="55" r="43" fill="#D9822B"/>` + head('#F6C453', 30) +
      `<ellipse cx="50" cy="66" rx="12" ry="9" fill="#FFE8B0"/>` + eyes(51) + nose('#8D4E1B').replace('cy="60"', 'cy="62"') + smile(68),
    ),
  },
];

export const AVATAR_COLORS = ['#FFCDD2', '#FFE0B2', '#FFF59D', '#C8E6C9', '#B3E5FC', '#D1C4E9'];

export function avatarSvg(id: string): string {
  return (AVATARS.find((a) => a.id === id) ?? AVATARS[0]).svg;
}
