export interface EstructuraJSON {
  general: General;
  elementos: Elemento[];
  tabla: Tabla;
}

export interface General {
  nombre: string;
  tamanoPapel: 'A4' | 'A5' | 'A6' | 'Letter' | 'Legal';
  orientacion: 'normal' | 'apaisada';
  archivo?: string;
  fuente: string;
  tamanoFuente: number;
  color: string;
  alturaEncabezado: number;
  alturaPie: number;
}

export type TipoElemento = 'texto' | 'numero' | 'linea' | 'rectangulo' | 'imagen' ;

export interface ElementoBase {
  id: string;
  nombre: string; // Solo para UI (se excluye del JSON final)
  tipo: TipoElemento;
  x?: number;
  y: number;
}

export interface ElementoTexto extends ElementoBase {
  tipo: 'texto';
  dato: string;
  fuente: string;
  tamanoFuente: number;
  longitud?: number;
  color: string;
}

export interface ElementoNumero extends ElementoBase {
  tipo: 'numero';
  dato: string;
  fuente: string;
  tamanoFuente: number;
  color: string;
  margenDerecho: number;
  simbolo?: string;
  atras?: boolean;
  colorNegativo?: string
  cerosIzquierda?: number;
  decimales: number;
}

export interface ElementoLinea extends ElementoBase {
  tipo: 'linea';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  grosor: number;
  color: string;
}

export interface ElementoRectangulo extends ElementoBase {
  tipo: 'rectangulo';
  x: number;
  y: number;
  ancho?: number;
  alto?: number;
  bordeGrosor?: number;
  bordeColor?: string;
  colorRelleno?: string;
  opacidadRelleno?: number;
  opacidadBorde?: number;
}

export interface ElementoImagen extends ElementoBase {
  tipo: 'imagen';
  ruta: string;
  x: number;
  y: number;
  ancho: number;
  alto: number;
}


export interface Columna {
  orden: number;      // Orden de columna
  titulo: string;
  x: number;
  ancho: number;
  fuente?: string;
  tamanoFuente?: number;
  color?: string;
  fondoColumna?: string;
  elemento: (ElementoTexto | ElementoNumero | ElementoImagen)[];
  multiline?: boolean;
}

export interface Tabla {
  x: number;
  y: number;
  ancho: number;
  alto: number;
  alturaFila: number;
  alturaCabecera: number;
  headerColor?: string;
  bordeGrosor?: number;
  bordeColor?: string;
  colorRelleno?: string;
  cellPadding?: number;
  maxRowsPerPage?: number; // ← (paginación)
  columnas: Columna[];
}

export interface Campo {
    orden: number
    xInicio: number
    xFin: number
    ancho: number
    titulo: string;
    fuente?: string;
    tamanoFuente?: number;
    color?: string;
    fondoColumna?: string;
    elemento: (ElementoTexto | ElementoNumero | ElementoImagen)[];    
}

export type Elemento = 
  | ElementoTexto 
  | ElementoNumero 
  | ElementoLinea 
  | ElementoRectangulo 
  | ElementoImagen 
