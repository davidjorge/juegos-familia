/** Piezas de dibujo compartidas por los temas. */
export const INK = '#263238';

/** Ojo con brillo, mirando a la derecha. */
export const eye = (x: number, y: number, r = 6.5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.1}" r="${r * 0.52}" fill="${INK}"/>` +
  `<circle cx="${x + r * 0.45}" cy="${y - r * 0.2}" r="${r * 0.18}" fill="#fff"/>`;

/** Sonrisa: curva entre dos puntos. */
export const smile = (x1: number, y: number, x2: number, color = INK, width = 2.4) =>
  `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + (x2 - x1) * 0.45} ${x2} ${y}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;

/** Rueda con rin. */
export const wheel = (cx: number, cy: number, r: number, rim = '#CFD8DC') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#37474F"/><circle cx="${cx}" cy="${cy}" r="${r * 0.45}" fill="${rim}"/>`;

/** Estrella de cinco puntas con esquinas suaves. */
export const star = (fill: string) =>
  `<path d="M50 14 L60 40 L88 42 L66 60 L74 88 L50 72 L26 88 L34 60 L12 42 L40 40Z" fill="${fill}" stroke="${fill}" stroke-width="8" stroke-linejoin="round"/>`;

/** Obstáculo móvil: bola con picos y cara de enojo. */
export const spiky = (fill: string, dark: string) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 * Math.PI) / 180;
    const p = (r: number, d: number) => `${(50 + Math.cos(a + d) * r).toFixed(1)} ${(52 + Math.sin(a + d) * r).toFixed(1)}`;
    return `<path d="M${p(29, -0.2)} L${p(45, 0)} L${p(29, 0.2)}Z" fill="${dark}"/>`;
  }).join('') +
  `<circle cx="50" cy="52" r="31" fill="${fill}"/>` +
  `<circle cx="38" cy="50" r="8" fill="#fff"/><circle cx="62" cy="50" r="8" fill="#fff"/>` +
  `<circle cx="40" cy="51" r="4" fill="${INK}"/><circle cx="60" cy="51" r="4" fill="${INK}"/>` +
  `<path d="M27 37 L46 44 M73 37 L54 44" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>` +
  `<path d="M40 70 Q50 62 60 70" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
