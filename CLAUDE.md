# Juegos familia

PWA de juegos infantiles (3 a 7 años) para iPad. Una plataforma común y un
juego por carpeta en `src/games/`.

Antes de cambiar algo, lee:
- `docs/arquitectura-plataforma.md`: stack, estructura y contrato plataforma ↔ juego.
- `docs/estandar-juegos.md`: reglas de todo juego (carpetas, capas, UX infantil).
- `src/games/<juego>/docs/spec.md` y `plan.md`: qué hace el juego y qué falta.

Comandos: `npm run dev`, `npm test`, `npm run build`.

Publicación: cada subida a `main` corre pruebas, compila y publica en
https://davidjorge.github.io/juegos-familia/ (`.github/workflows/publicar.yml`).

Al terminar trabajo en un juego, actualiza su `plan.md` y, si cambió el
comportamiento, su `spec.md`. Documentación y textos de la app en español.
