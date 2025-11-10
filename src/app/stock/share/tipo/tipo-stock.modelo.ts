// src/app/path/to/modelo/tipo-stock.modelo.ts

// flags Tipo Producto
export const FlagsTipoProducto = {
  gestionaStock:        1 << 0,  // 1
  esServicio:           1 << 1,  // 2
  esFabricado:          1 << 2,  // 4
  esMateriaPrima:       1 << 3,  // 8 
  inactivo:             1 << 4,  // 16  
  eanBalanza:           1 << 5,  // 32
  balanzaUnid:          1 << 6,  // 64
  pesoGr:               1 << 7,  // 128
  enDolares:            1 << 8,  // 256
  mayorista:            1 << 9,  // 512
  actualizaCosto:       1 << 10, // 1024
  actualizaPrecio:      1 << 11, // 2048


  // requiereVencimiento:  1 << 12, // 4096 
  // esDigital:            1 << 13, // 8192
} as const;

// DATOS TIPO 
export interface DatosTipoProducto {
  gestionaStock:        boolean
  esServicio:           boolean
  esFabricado:          boolean
  esMateriaPrima:       boolean
  inactivo:             boolean
  eanBalanza:           boolean
  balanzaUnid:          boolean
  pesoGr:               boolean
  enDolares:            boolean
  mayorista:            boolean 
  actualizaCosto:       boolean
  actualizaPrecio:      boolean
 

}
  

// Tipo para las claves de los flags
export type FlagTipoProductoKey = keyof typeof FlagsTipoProducto;
  
// Tipo para el valor numérico de los flags
export type FlagsTipoProductoValue = typeof FlagsTipoProducto[keyof typeof FlagsTipoProducto];

export interface ConfiguracionCampo {
  visible?: boolean;
  obligatorio?: boolean;
  soloLectura?: boolean;
  disable?: boolean;
  valorPredeterminado?: any;
}

export interface PlantillaTipo {
  pestañas: {
    [nombrePestana: string]: boolean; // true si está visible, false si no
  };
  campos: {
    [nombrePestana: string]: {
      [nombreCampo: string]: ConfiguracionCampo;
    };
  };
}

export type TipoProductoId = 'producto' | 'servicio' | 'fabricado' | 'insumo';

export interface TipoProducto {
  id: TipoProductoId;
  nombreMostrar: string;
  datos: DatosTipoProducto;
  plantilla: PlantillaTipo;
}


export class TipoProductoUtils {
  /**
   * Convierte un número de Dato en un objeto de booleanos amigable
   */
  static fromNumberToObj(datosNumber: number): DatosTipoProducto {
    const result: Partial<DatosTipoProducto> = {};
    for (const [key, value] of Object.entries(FlagsTipoProducto) as [FlagTipoProductoKey, FlagsTipoProductoValue][]) {
      // CORRECCIÓN: Usar la clave tal cual está definida en FlagsTipoProducto
      (result as any)[key] = (datosNumber & value) !== 0; // <-- Cambiado de key.toLowerCase() a key
    }
    return result as DatosTipoProducto;
  }

  /**
   * Convierte un objeto de booleanos amigable en un número de permisos
   */
  static fromObjToNumber(datosObj: DatosTipoProducto): number {
    let result = 0;
    for (const [key, isActive] of Object.entries(datosObj)) {
      const flagKey = key as FlagTipoProductoKey;
      
      if (isActive && FlagsTipoProducto[flagKey] !== undefined) {
        result |= FlagsTipoProducto[flagKey];
      }
    }
    return result;
  }


  /**
   * Verifica si un valor de datosTipo tiene activo un flag específico
   */
  static estaActivo(datoNumber: number, dato: FlagsTipoProductoValue): boolean {
    return (datoNumber & dato) !== 0;
  }
}