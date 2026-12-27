/** Contrato entre la plataforma y los juegos. Ver docs/arquitectura-plataforma.md */

export interface Profile {
  id: string;
  name: string;
  /** Id de avatar de la plataforma (ui/avatars). */
  avatar: string;
  color: string;
  /** Edad preferida, 3 a 7. */
  age: number;
  createdAt: number;
}

export type SfxName = 'tap' | 'pick' | 'snap' | 'nope' | 'step' | 'win' | 'collect' | 'door' | 'hit' | 'rotate' | 'warp';

export interface AudioApi {
  play(name: SfxName): void;
  /** Dice una frase en español con la voz del dispositivo. */
  say(text: string): void;
}

/** Guardado de un documento. */
export interface GameStorage {
  load<T>(fallback: T): Promise<T>;
  save<T>(data: T): Promise<void>;
}

export interface Sticker {
  /** Único en toda la app; conviene prefijarlo con el id del juego. */
  id: string;
  /** SVG. */
  svg: string;
}

/** Álbum de calcomanías del perfil. */
export interface StickerApi {
  owned(): Promise<string[]>;
  /** Devuelve true si la calcomanía es nueva para el perfil. */
  award(id: string): Promise<boolean>;
}

export interface GameContext {
  profile: Profile;
  /** Progreso del perfil en este juego. */
  storage: GameStorage;
  /** Documento del juego compartido entre todos los perfiles. */
  shared: GameStorage;
  stickers: StickerApi;
  audio: AudioApi;
  /** Ajuste de papás: todos los niveles abiertos. */
  unlockAll: boolean;
  /** Vuelve al selector de juegos. */
  exit(): void;
}

export interface GameInstance {
  /** Libera bucles, listeners y DOM. */
  destroy(): void;
}

export interface GameModule {
  mount(container: HTMLElement, ctx: GameContext): GameInstance;
}

export interface GameDefinition {
  /** Estable: se usa como llave de guardado. */
  id: string;
  title: string;
  /** SVG. */
  icon: string;
  color: string;
  ages: number[];
  load(): Promise<GameModule>;
  /** Calcomanías que el juego puede dar, para mostrarlas en el álbum. */
  loadStickers?(): Promise<Sticker[]>;
}
