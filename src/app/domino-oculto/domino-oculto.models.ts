/** Posición de una casilla: [fila, columna]. */
export type Casilla = readonly [number, number];

export interface Nivel {
  /** Número máximo del juego: las fichas van de 0-0 a n-n. */
  n: number;
  /** Grilla de (n+1) filas por (n+2) columnas. */
  g: number[][];
}

export interface Ficha {
  a: Casilla;
  b: Casilla;
}

/** Lo que se guarda en localStorage. */
export interface Partida {
  nivel: number;
  fichas: Ficha[];
  movs: number;
  /** Índices de los niveles superados. */
  hechos: number[];
  /** Movimientos usados en cada nivel superado. */
  puntos: (number | null)[];
}

export interface Victoria {
  titulo: string;
  texto: string;
  boton: string;
}
