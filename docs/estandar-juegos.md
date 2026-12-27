# Estándar de juegos

Reglas que cumple cada juego de la plataforma. Un juego nuevo empieza copiando
las plantillas de `docs/plantillas/` a su carpeta `docs/`.

## Estructura de carpeta

```
src/games/<juego>/
  docs/
    spec.md        jugabilidad y especificación (qué es el juego)
    plan.md        etapas y tareas con su estado (qué falta)
  index.ts         ficha del juego (GameDefinition); lo único que importa la plataforma
  game.tsx         mount(): arma las pantallas del juego
  core/            lógica pura, sin DOM ni canvas; aquí van las pruebas (*.test.ts)
  scenes/          pantallas y escenas de juego
  render/          dibujo en canvas
  themes/          paquetes de arte y colores (si el juego tiene temas)
  styles.css       estilos propios, con prefijo de clase del juego
```

No todos los juegos necesitan todas las carpetas, pero `docs/`, `index.ts`,
`game.tsx` y `core/` son obligatorias.

## Arquitectura base

Tres capas, con dependencias en un solo sentido:

```
scenes / render  ──►  core  
       │
       └──►  platform (engine, ui, GameContext)
```

- **core**: reglas, generación de niveles y progreso. Funciones puras y
  deterministas (aleatoriedad siempre con semilla). Es lo que se prueba.
- **render**: funciones que dibujan el estado en un canvas. No cambian estado.
- **scenes**: unen entrada táctil, core y render. Los menús del juego son
  componentes Preact; la partida es un canvas con el bucle de `engine`.

## Integración con la plataforma

1. `index.ts` exporta un `GameDefinition` con `load: () => import('./game')`.
2. Se agrega a `src/platform/registry.ts`. Es el único cambio fuera de la carpeta.
3. `game.tsx` exporta `mount(container, ctx)` y devuelve `{ destroy() }`.
4. El progreso se lee y guarda solo con `ctx.storage`. Nunca `localStorage`
   ni IndexedDB directo.
5. Lo que comparten todos los perfiles (por ejemplo, creaciones) va en
   `ctx.shared`.
6. Los sonidos se piden con `ctx.audio.play(...)` y las frases con
   `ctx.audio.say(...)`.
7. Las calcomanías se declaran en `loadStickers` de la ficha, con ids
   prefijados por el juego, y se entregan con `ctx.stickers.award(id)`.
8. Si `ctx.unlockAll` es verdadero, el juego no bloquea niveles.
9. Para salir se llama `ctx.exit()`.

## Reglas de progreso

- El documento de progreso lleva un campo `v` (versión) para poder migrarlo.
- Se guarda al terminar cada nivel, no al salir.
- El juego recuerda la última configuración de partida del perfil.

## Reglas de UX infantil

- **Sin texto para el niño**: íconos, animación y sonido. El texto queda para
  la zona de papás.
- **Sin castigo**: no hay vidas, tiempo límite ni "game over". Un error se
  corrige con una animación suave.
- **Blancos grandes**: mínimo 64 px, lejos de los bordes.
- **Tolerancia**: arrastres imprecisos funcionan; las piezas se acomodan solas.
- **Ayuda**: tras unos segundos sin avance aparece una pista animada.
- **Voz**: una frase corta dice qué hacer al empezar; nunca es la única
  forma de entenderlo, porque la voz puede estar apagada.
- **Niveles cortos**: de 30 a 60 segundos, con celebración al terminar.
- **Edad = dificultad**: se elige por partida entre las edades del juego; el
  valor inicial es la edad del perfil.
- **Nada externo**: sin anuncios, enlaces ni compras.

## Arte y sonido

- SVG en código, `viewBox="0 0 100 100"`, personajes mirando a la derecha.
- Los temas solo cambian arte, colores y sonidos; nunca reglas.
- Efectos de sonido cortos y suaves, usando los de la plataforma.

## Hecho significa

- `npm test` y `npm run build` pasan.
- Probado con el dedo en iPad, en horizontal.
- `plan.md` actualizado con lo terminado.
- `spec.md` refleja lo que el juego hace de verdad.
