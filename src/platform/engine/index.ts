/** Mini-motor compartido por los juegos: bucle, canvas, sprites SVG y confeti. */

export interface Loop {
  stop(): void;
}

/** Llama a `frame(dt, t)` en cada cuadro, con dt en segundos (máx. 50 ms). */
export function createLoop(frame: (dt: number, t: number) => void): Loop {
  let raf = 0;
  let last = performance.now();
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt, now / 1000);
  };
  raf = requestAnimationFrame(tick);
  return { stop: () => cancelAnimationFrame(raf) };
}

export interface Viewport {
  /** Tamaño en píxeles CSS. */
  w: number;
  h: number;
}

/**
 * Ajusta el canvas a su tamaño en pantalla y a la densidad de píxeles.
 * Tras llamarla, se dibuja en píxeles CSS.
 */
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Viewport {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}

/** Envuelve el contenido en un SVG de 100×100 listo para DOM y canvas. */
export function svg(body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${body}</svg>`;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

/** Convierte un SVG en imagen para dibujarlo en canvas. */
export function loadSvg(source: string): Promise<HTMLImageElement> {
  let cached = imageCache.get(source);
  if (!cached) {
    cached = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('No se pudo cargar el SVG'));
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
    });
    imageCache.set(source, cached);
  }
  return cached;
}

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export const easeOutBack = (t: number) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const CONFETTI_COLORS = ['#FF5252', '#FFCA28', '#66BB6A', '#42A5F5', '#AB47BC', '#FF8A65'];

interface Particle {
  x: number; y: number; vx: number; vy: number;
  size: number; rot: number; spin: number; color: string;
}

export class Confetti {
  private parts: Particle[] = [];

  burst(w: number, h: number, count = 120): void {
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      this.parts.push({
        x: fromLeft ? 0 : w,
        y: h * 0.75,
        vx: (fromLeft ? 1 : -1) * (150 + Math.random() * w * 0.55),
        vy: -(250 + Math.random() * h * 0.9),
        size: 8 + Math.random() * 10,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 12,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      });
    }
  }

  update(dt: number, h: number): void {
    for (const p of this.parts) {
      p.vy += 900 * dt;
      p.vx *= 1 - 0.8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
    }
    this.parts = this.parts.filter((p) => p.y < h + 40);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.parts) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      ctx.restore();
    }
  }
}
