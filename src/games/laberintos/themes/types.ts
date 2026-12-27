export interface ThemeCharacter {
  id: string;
  name: string;
  /** SVG 100×100 mirando a la derecha. */
  svg: string;
}

/** Un tema cambia arte y colores, nunca reglas. */
export interface Theme {
  id: string;
  name: string;
  /** SVG para el botón del tema. */
  icon: string;
  colors: {
    bg: string;
    /** Manchas del fondo. */
    bg2: string;
    /** Base de cada pieza. */
    tile: string;
    road: string;
    roadEdge: string;
  };
  characters: ThemeCharacter[];
  /** SVG de la meta. */
  goal: string;
  /** SVG de decoración para casillas vacías. */
  decor: string[];
  /** Objeto que se recoge (desde 5 años): SVG y nombre en plural para la voz. */
  item: string;
  itemName: string;
  /** SVG del obstáculo móvil (7 años). */
  enemy: string;
}
