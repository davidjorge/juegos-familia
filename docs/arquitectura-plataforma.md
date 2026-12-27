# Arquitectura de la plataforma

App de juegos infantiles (3 a 7 años) instalable en iPad como PWA. La plataforma
da lo común (perfiles, selector, guardado, audio, zona de papás) y cada juego es
un módulo aislado que se conecta por un contrato.

## Stack

| Capa | Elección |
|---|---|
| Lenguaje y build | TypeScript + Vite |
| PWA | vite-plugin-pwa (manifest + service worker, offline) |
| Menús | Preact |
| Juegos | Canvas 2D con el mini-motor de `src/platform/engine` |
| Arte | SVG como cadenas en código |
| Audio | Web Audio API (efectos sintetizados) y voz del dispositivo (speechSynthesis) |
| Guardado | IndexedDB, todo local |
| Pruebas | Vitest (lógica pura) |

## Estructura del repositorio

```
docs/                         documentación de la plataforma
  arquitectura-plataforma.md  este archivo
  estandar-juegos.md          reglas que cumple todo juego
  plantillas/                 plantillas de spec y plan para juegos nuevos
public/                       íconos de la PWA
scripts/                      utilidades de build (generar íconos)
src/
  main.tsx                    arranque
  platform/
    app.tsx                   navegación entre pantallas
    types.ts                  contrato plataforma ↔ juego
    registry.ts               lista de juegos instalados
    settings.ts               ajustes del dispositivo
    screens/                  ¿quién juega?, selector, álbum, editar perfil, zona de papás, anfitrión de juego
    storage/                  IndexedDB: perfiles, documentos y respaldo
    audio/                    efectos de sonido y voz
    engine/                   bucle, canvas, carga de SVG, confeti
    ui/                       componentes, íconos, avatares, estilos base
  games/
    <juego>/                  un juego por carpeta (ver estandar-juegos.md)
```

## Flujo de pantallas

```
¿Quién juega? ──► Selector de juegos ──► Juego (el juego controla sus pantallas)
      │                  │
      │                  └─► Álbum de calcomanías
      └─(mantener presionado el engrane)─► Zona de papás ──► Editar perfil
```

- Sin perfiles, la primera pantalla invita a crear uno.
- La zona de papás se abre manteniendo presionado el engrane 3 segundos.
  Ahí están los perfiles, los ajustes y el respaldo.

## Modelo de datos

**Perfil** (genérico, no sabe de ningún juego):

```ts
interface Profile {
  id: string;
  name: string;
  avatar: string;    // id de avatar de la plataforma
  color: string;
  age: number;       // edad preferida, 3 a 7
  createdAt: number;
}
```

**Documentos**: la plataforma guarda y entrega documentos con la forma que
cada juego decida.

| Almacén IndexedDB | Llave | Valor |
|---|---|---|
| `profiles` | `id` | `Profile` |
| `progress` | `"<perfil>:<juego>"` | progreso del perfil en un juego |
| `progress` | `"<perfil>:@album"` | calcomanías del perfil |
| `progress` | `"@shared:<juego>"` | documento del juego común a todos los perfiles |

Al borrar un perfil se borran su progreso en todos los juegos y su álbum.

**Ajustes del dispositivo** (`platform/settings.ts`, en localStorage): sonido,
voz y "todos los niveles abiertos".

**Respaldo**: exportar genera un archivo JSON con perfiles y todos los
documentos; importar reemplaza todo lo guardado.

## Contrato plataforma ↔ juego

Definido en `src/platform/types.ts`.

```ts
interface GameDefinition {
  id: string;            // estable; se usa como llave de guardado
  title: string;
  icon: string;          // SVG
  color: string;
  ages: number[];        // edades que soporta
  load(): Promise<GameModule>;        // import dinámico: se descarga al abrirlo
  loadStickers?(): Promise<Sticker[]>; // catálogo para el álbum
}

interface GameModule {
  mount(container: HTMLElement, ctx: GameContext): GameInstance;
}

interface GameContext {
  profile: Profile;
  storage: GameStorage;  // progreso del perfil en este juego
  shared: GameStorage;   // documento del juego común a todos los perfiles
  stickers: StickerApi;  // owned() / award(id)
  audio: AudioApi;       // play('tap' | 'snap' | 'win' | ...) y say('frase')
  unlockAll: boolean;    // ajuste de papás: todos los niveles abiertos
  exit(): void;          // volver al selector
}

interface GameInstance {
  destroy(): void;       // liberar bucles, listeners y DOM
}
```

La plataforma no conoce nada interno del juego, y el juego solo toca la
plataforma a través de `GameContext` y de los módulos compartidos `engine` y `ui`.

## PWA e iPad

- Se instala desde Safari con "Agregar a pantalla de inicio".
- El service worker precarga todo: funciona sin internet tras la primera carga.
- Se pide almacenamiento persistente al arrancar.
- Se desactivan zoom, selección de texto, menú contextual y rebote de scroll.
- Se respetan las áreas seguras (`env(safe-area-inset-*)`).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo, accesible en la red local |
| `npm test` | Pruebas |
| `npm run build` | Revisa tipos y genera `dist/` |
| `npm run preview` | Sirve `dist/` para probar la PWA |
| `npm run icons` | Regenera los íconos PNG desde el SVG |
