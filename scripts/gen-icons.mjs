// Genera los íconos PNG de la PWA a partir de public/icon.svg
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const pub = (f) => fileURLToPath(new URL(`../public/${f}`, import.meta.url));
for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await sharp(pub('icon.svg'), { density: 300 }).resize(size, size).png().toFile(pub(name));
  console.log(name);
}
