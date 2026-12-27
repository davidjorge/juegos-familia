# Laberintos — Plan

Estado: `[ ]` pendiente · `[~]` en curso · `[x]` terminado

## Etapa 1 — Base
Objetivo: plataforma funcionando y Laberintos jugable para 3 y 4 años con el
tema dinos, instalable en iPad.

Plataforma
- [x] Proyecto Vite + TypeScript + Preact + PWA
- [x] Guardado en IndexedDB (perfiles y progreso)
- [x] Pantallas: ¿quién juega?, selector de juegos, editar perfil, zona de papás
- [x] Contrato de juego y registro
- [x] Mini-motor: bucle, canvas, carga de SVG, confeti
- [x] Efectos de sonido
- [x] Íconos y manifest de la PWA

Laberintos
- [x] Generador de laberintos con semilla y pruebas
- [x] Tabla de niveles para 3 y 4 años (12 por edad)
- [x] Modo recorrer
- [x] Modo armar
- [x] Pista animada y celebración
- [x] Preparar partida y mapa de niveles
- [x] Tema dinos
- [x] Progreso por perfil

Validación
- [x] Validar el estilo visual antes de dibujar los otros temas

## Etapa 2 — Contenido
Objetivo: los cinco temas y las cinco edades.

- [x] Temas: coches, océano, espacio, granja
- [x] 10 personajes por tema
- [x] Edad 5: recoger objetos, piezas sobrantes
- [x] Edad 6: llaves y puertas, piezas giradas
- [x] Edad 7: obstáculos móviles, estrella extra por no chocar, ruta con flechas

## Etapa 3 — Extras
- [x] Modo crear y jugar laberintos de otro perfil
- [x] Editor ampliado: tamaños hasta 15×10, objetos, puertas y llaves, obstáculos y teletransportador
- [x] Álbum de calcomanías (plataforma)
- [x] Voces con la voz del dispositivo
- [x] Respaldo: exportar e importar (plataforma)
- [x] Publicar en hosting con HTTPS: GitHub Pages, https://davidjorge.github.io/juegos-familia/ (se publica sola con cada subida a `main`)

## Validación pendiente
- [ ] Instalar en el iPad desde la dirección publicada y probar sin conexión
- [ ] Probar en iPad con los niños: tamaños, velocidad y dificultad de cada edad
- [ ] Probar la voz en iPad (depende de las voces instaladas)
- [ ] Probar exportar respaldo en iPad (hoja de compartir)
- [ ] Probar el editor en iPad con la cuadrícula de 15×10: ¿se puede dibujar bien con el dedo?

## Pendientes y decisiones abiertas
- Hosting: GitHub Pages (repositorio público) o Cloudflare Pages.
- Voces grabadas en lugar de la voz del dispositivo.
