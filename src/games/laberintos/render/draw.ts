import { svg } from '../../../platform/engine';
import { DIRS } from '../core/maze';
import type { Theme } from '../themes';

/** Mano de pista; la punta del dedo está en (40, 10). */
export const HAND_SVG = svg(
  `<path d="M40 10 q8 0 8 8 v26 l18 4 q10 3 8 14 l-4 22 q-2 8 -10 8 h-22 q-6 0 -10 -6 l-14 -24 q-3 -6 3 -9 q5 -2 9 3 l6 8 v-46 q0 -8 8 -8z" fill="#fff" stroke="#3b3b3b" stroke-width="4" stroke-linejoin="round"/>`,
);

const OUTLINE = '#3b3b3b';

/** Llave del color de su puerta. */
export const keySvg = (color: string) => {
  const shape = (stroke: string, extra: number) =>
    `<circle cx="30" cy="50" r="17" fill="none" stroke="${stroke}" stroke-width="${11 + extra}"/>` +
    `<path d="M47 50 H86 M70 50 V66 M84 50 V63" stroke="${stroke}" stroke-width="${10 + extra}" stroke-linecap="round" fill="none"/>`;
  return svg(shape(OUTLINE, 7) + shape(color, 0));
};

/** Puerta con candado que tapa el camino. */
export const doorSvg = (color: string) =>
  svg(
    `<rect x="9" y="13" width="82" height="74" rx="11" fill="${color}" stroke="${OUTLINE}" stroke-width="5"/>` +
    `<path d="M36 16 V84 M64 16 V84" stroke="rgba(0,0,0,.18)" stroke-width="4"/>` +
    `<path d="M42 49 V43 a8 8 0 0 1 16 0 V49" stroke="#fff" stroke-width="5.5" fill="none"/>` +
    `<rect x="36" y="48" width="28" height="23" rx="5" fill="#fff"/><circle cx="50" cy="59" r="3.8" fill="${OUTLINE}"/>`,
  );

/** Teletransportador: remolino que la escena hace girar. */
export const PORTAL_SVG = svg(
  `<circle cx="50" cy="50" r="42" fill="#5E35B1" stroke="${OUTLINE}" stroke-width="5"/>` +
  `<path d="M50 14 a36 36 0 0 1 34 24 M86 50 a36 36 0 0 1 -24 34 M50 86 a36 36 0 0 1 -34 -24 M14 50 a36 36 0 0 1 24 -34" stroke="#B39DDB" stroke-width="8" stroke-linecap="round" fill="none"/>` +
  `<path d="M50 30 a20 20 0 0 1 19 13 M70 50 a20 20 0 0 1 -13 19 M50 70 a20 20 0 0 1 -19 -13 M30 50 a20 20 0 0 1 13 -19" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>` +
  `<circle cx="50" cy="50" r="7" fill="#fff"/>`,
);

type Ctx = CanvasRenderingContext2D;

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function arms(ctx: Ctx, cx: number, cy: number, half: number, mask: number, width: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'butt';
  for (const d of DIRS) {
    if (!(mask & d.bit)) continue;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + d.dx * half, cy + d.dy * half);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, width / 2, 0, Math.PI * 2);
  ctx.fill();
}

/** Dibuja una pieza de camino con esquina superior izquierda en (x, y). */
export function drawTile(ctx: Ctx, x: number, y: number, size: number, mask: number, theme: Theme): void {
  const c = theme.colors;
  const inset = Math.max(1.5, size * 0.02);
  ctx.fillStyle = c.tile;
  roundRect(ctx, x + inset, y + inset, size - inset * 2, size - inset * 2, size * 0.14);
  ctx.fill();

  const cx = x + size / 2, cy = y + size / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, size, size);
  ctx.clip();
  arms(ctx, cx, cy, size / 2, mask, size * 0.56, c.roadEdge);
  arms(ctx, cx, cy, size / 2, mask, size * 0.46, c.road);
  ctx.restore();
}

/** Hueco punteado del modo armar; con `ghost` muestra la silueta de la pieza. */
export function drawSlot(ctx: Ctx, x: number, y: number, size: number, mask: number, theme: Theme, ghost: boolean, pulse: number): void {
  const inset = size * 0.06;
  const box = () => roundRect(ctx, x + inset, y + inset, size - inset * 2, size - inset * 2, size * 0.14);
  ctx.save();
  box();
  ctx.clip();
  if (ghost) {
    // Silueta blanca opaca, velada con el color del fondo para que quede pareja.
    arms(ctx, x + size / 2, y + size / 2, size / 2, mask, size * 0.46, '#fff');
    ctx.fillStyle = theme.colors.bg;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(x, y, size, size);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = `rgba(255,255,255,${0.2 + pulse * 0.16})`;
  ctx.fillRect(x, y, size, size);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = Math.max(3, size * 0.04);
  ctx.lineCap = 'round';
  ctx.setLineDash([size * 0.1, size * 0.1]);
  box();
  ctx.stroke();
  ctx.restore();
}

/** Dibuja un sprite centrado en (cx, cy); `flip` lo voltea hacia la izquierda. */
export function drawSprite(ctx: Ctx, img: HTMLImageElement, cx: number, cy: number, size: number, flip = false): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

/** Sombra ovalada bajo un sprite. */
export function drawShadow(ctx: Ctx, cx: number, cy: number, rx: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, rx * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
}
