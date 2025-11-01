// src/app/path/to/modelo/tipo-stock.modelo.ts

// flags Tipo Producto
export const FlagsTipoProducto = {
  gestionaStock:        1 << 0,  // 1
  esServicio:           1 << 1,  // 2
  esFabricado:          1 << 2,  // 4
  esMateriaPrima:       1 << 3,  // 8 Puede ser útil para 'insumo' o 'fabricado'
  requiereVencimiento:  1 << 4,  // 16
  usaVariantes:         1 << 5,  // 32
  esDigital:            1 << 6,  // 64
  esPesoVariable:       1 << 7,  // 128;
} as const;

// DATOS TIPO 
export interface DatosTipoProducto {
  gestionaStock:        boolean
  esServicio:           boolean
  esFabricado:          boolean
  esMateriaPrima:       boolean
  requiereVencimiento:  boolean
  usaVariantes:         boolean
  esDigital:            boolean
  esPesoVariable:       boolean
}
  
// Tipo para las claves de los flags
export type FlagTipoProductoKey = keyof typeof FlagsTipoProducto;
  
// Tipo para el valor numérico de los flags
export type FlagsTipoProductoValue = typeof FlagsTipoProducto[keyof typeof FlagsTipoProducto];

export interface ConfiguracionCampo {
  visible?: boolean;
  obligatorio?: boolean;
  editable?: boolean;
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

export interface TipoProducto {
  id: string; // 'producto', 'servicio', 'fabricado', 'insumo'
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