# Laberintos — Spec

## Resumen
El niño lleva a un personaje hasta su meta por un camino. Según la edad,
también arma el camino con piezas, recoge objetos, abre puertas, esquiva
obstáculos o programa la ruta con flechas. Además puede dibujar sus propios
laberintos.

- **Id**: `laberintos`
- **Edades**: 3 a 7
- **Habilidades**: motricidad fina, orientación espacial, reconocer formas,
  planear una ruta, secuencias

## Jugabilidad

### Modos de juego

**Recorrer.** El niño pone el dedo sobre el camino y lo arrastra; el personaje
lo sigue. No hace falta tocar al personaje. Solo avanza hasta unas casillas
del dedo (3, o 5 en laberintos de 8 columnas o más), así que hay que trazar la
ruta y no basta con tocar la meta.

**Armar.** Al camino le faltan piezas. Los huecos se ven punteados y las
piezas esperan en una bandeja. Si la pieza se suelta cerca de su hueco se
acomoda sola; si no encaja, regresa a la bandeja. Con todas puestas, el
personaje recorre solo el camino.

**Programar** (7 años). El niño arma una secuencia de hasta 12 flechas y la
ejecuta. Si una flecha choca con una pared, el personaje empuja, la flecha se
marca en rojo y regresa al inicio para corregir.

**Crear.** Desde "preparar partida", el botón del lápiz abre los laberintos
creados. El editor tiene una barra de herramientas abajo:

| Herramienta | Qué hace |
|---|---|
| Camino | Arrastrar el dedo dibuja camino; tocar una casilla con camino la borra, con lo que tenga encima |
| Objeto del tema | Tocar una casilla del camino pone un objeto para recoger (hasta 6) |
| Puerta y llave | El primer toque pone la puerta y el siguiente su llave; el botón muestra cuál sigue y de qué color (hasta 3 pares) |
| Obstáculo | Pone un obstáculo (hasta 4) |
| Teletransportador | Pone un portal; con dos, entrar a uno lleva al otro. Un tercero reemplaza al más viejo |
| Tamaño | Cambia la cuadrícula: la de la edad, 9×6, 12×8 y 15×10. Conserva lo dibujado que quepa |

Tocar un objeto con su misma herramienta lo quita; una puerta se va junto con
su llave. Cada casilla admite un solo objeto, nunca sobre el inicio ni la
meta. Una puerta sin llave o un portal sin pareja parpadean y no se guardan.

El personaje queda donde empezó el primer trazo y la meta donde terminó;
trazar desde la meta la lleva más lejos. El botón de jugar se activa solo
cuando el laberinto se puede ganar: se llega a la meta recogiendo todos los
objetos y cada llave se alcanza antes que su puerta. Al guardar se juega de
inmediato. Los laberintos se comparten entre todos los perfiles del
dispositivo, y cada quien puede borrar los suyos manteniendo presionado el
bote.

En la partida, un obstáculo puesto a mano va y viene por su pasillo (hasta 2
casillas a cada lado) si con eso no tapa un paso obligado; si lo taparía, se
queda en su casilla y aparece y desaparece (1.8 s visible de cada 3.4 s), y
hay que cruzar cuando se esconde. Al entrar a un portal el personaje sale por
el otro y el dedo deja de guiarlo hasta soltarlo.

### Dificultad por edad

| Edad | Cuadrícula | Recorrer | Armar |
|---|---|---|---|
| 3 | 3×2 a 5×4 | Camino único; al final, un callejón de 1 casilla | 1 o 2 piezas; el hueco muestra la silueta |
| 4 | 4×3 a 6×5 | 1 a 3 callejones de hasta 3 casillas | 2 a 4 piezas, sin silueta |
| 5 | 6×4 a 8×6 | Recoger 2 o 3 objetos antes de la meta | 3 a 5 piezas más 1 o 2 sobrantes que no encajan |
| 6 | 7×5 a 10×7 | 1 a 3 puertas con llave del mismo color | 4 a 6 piezas giradas; se rotan con un toque |
| 7 | 9×6 a 12×8 | 1 a 4 obstáculos móviles, más puertas y objetos | Se reemplaza por programar con flechas |

Las cuadrículas son más anchas que altas para aprovechar el iPad en horizontal.

**Objetos.** Se colocan primero al fondo de los callejones. La meta se ve
apagada hasta recogerlos todos, y arriba hay un marcador.

**Puertas y llaves.** La puerta tapa el camino solución. Su llave siempre
está en la zona que se alcanza sin cruzarla. Al tomar la llave, la puerta de
ese color se abre sola.

**Obstáculos.** Van y vienen por un callejón y cruzan el camino. Si tocan al
personaje, este regresa unas casillas y parpadea un momento sin poder ser
tocado. Terminar sin chocar da una segunda estrella.

### Ayudas y celebración
- Tras 6 segundos sin avance, una mano muestra el siguiente movimiento:
  trazar hacia el objeto, llave o meta; llevar una pieza a su hueco; o tocar
  la pieza que falta girar.
- Una voz dice la instrucción al empezar cada nivel y felicita al terminar.
- Nunca se pierde. No hay tiempo ni vidas.
- Al terminar: confeti, estrella en el mapa y una calcomanía nueva.

## Flujo de pantallas

```
Preparar partida ──► Mapa de niveles ──► Partida ──► Celebración
       │              (12 por edad)
       └─► Laberintos creados ──► Editor ──► Partida
```

- Preparar partida recuerda la última elección del perfil.
- La edad inicial es la del perfil.
- Con el ajuste de papás "todos los niveles abiertos" el mapa no bloquea nada.

## Niveles
- 12 niveles por edad, definidos en `core/levels.ts` como parámetros.
- Laberinto y objetos se generan con semilla fija: cada nivel es siempre igual.
- Se desbloquean en orden. El progreso es por edad y no depende del tema.

### Generación
1. Árbol de expansión aleatorio sobre la cuadrícula.
2. El camino solución es el más largo del árbol, recortado a `maxPath`.
3. Se agregan callejones; desde los 5 años pueden salir de otros callejones.
4. `core/objects.ts` coloca puertas, llaves, objetos, rutas de obstáculos y
   las piezas de la bandeja.

Cada casilla con camino es una pieza definida por sus conexiones (norte, este,
sur, oeste). Por eso todos los modos comparten el mismo laberinto.

## Temas
Un tema cambia personajes, meta, decoración, objeto, obstáculo y colores. No
cambia reglas. Cada tema tiene 10 personajes.

| Tema | Personajes | Meta | Objeto | Obstáculo |
|---|---|---|---|---|
| Dinos | T-rex, triceratops, cuello largo, estegosaurio, pterodáctilo, espinosaurio, anquilosaurio, parasaurolofo, velociraptor, bebé dino | Nido | Huevo | Bola de lava |
| Coches | Coche, camión, bombero, taxi, patrulla, autobús, ambulancia, coche de carreras, camioneta, camión de volteo | Garaje | Gasolina | Bache |
| Océano | Pez, tortuga, pulpo, ballena, delfín, tiburón, cangrejo, caballito de mar, medusa, pez globo | Cofre | Concha | Erizo |
| Espacio | Cohete, astronauta, ovni, robot, alien, cohete azul, satélite, cometa, estrellita, explorador | Planeta | Estrella | Meteoro |
| Granja | Pollito, vaca, tractor, cerdo, oveja, caballo, perro, conejo, gallina, pato | Granero | Zanahoria | Abrojo |

Para agregar un tema se crea un archivo en `themes/` que cumpla la interfaz
`Theme` y se agrega a `themes/index.ts`. Las piezas de dibujo comunes están en
`themes/parts.ts`.

## Calcomanías
El catálogo (`stickers.ts`) son los 50 personajes y las 5 metas. Cada nivel
terminado da la siguiente calcomanía del tema en juego que el perfil no tenga,
empezando por el personaje elegido.

## Datos guardados

Progreso del perfil (`ctx.storage`):

```ts
interface LabProgress {
  v: 1;
  last: { theme: string; character: string; age: number } | null;
  done: Record<string, number[]>;    // edad → niveles terminados
  bonus: Record<string, number[]>;   // edad → niveles sin chocar
}
```

Laberintos creados, comunes a todos los perfiles (`ctx.shared`):

```ts
interface CreatedDoc {
  v: 1;
  mazes: { id; w; h; tiles; start; goal; author; createdAt;
           items?; doors?; enemies?; portals? }[];              // máximo 30; los opcionales faltan en laberintos viejos
}
```

## Arquitectura

| Carpeta | Contenido |
|---|---|
| `core/` | `rng`, `maze` (generación y rutas), `objects` (puertas, objetos, obstáculos, piezas), `levels` (tabla por edad), `walker` (movimiento), `progress` |
| `render/` | piezas, huecos, sprites, llave y puerta |
| `scenes/` | `screens` (preparar, mapa, partida), `playScene` (canvas de partida), `create` y `editorScene` (modo crear) |
| `themes/` | un archivo por tema y `parts` |

Se prueba `core/`: los 60 niveles se generan iguales cada vez, nada se
encima, cada llave se alcanza antes de su puerta, los obstáculos cruzan la
solución lejos del inicio y cada hueco tiene una pieza que encaja.

En desarrollo, la partida expone `window.__lab` y el editor
`window.__labEditor` con la geometría, para pruebas automáticas en el navegador.

## Fuera de alcance por ahora
- Voces grabadas: hoy se usa la voz del dispositivo.
- Compartir laberintos entre dispositivos (solo vía respaldo).
