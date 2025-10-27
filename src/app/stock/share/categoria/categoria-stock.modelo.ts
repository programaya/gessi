// flags Categoria Producto
export const FlagsCategoriaProducto = {
  // gestionaStock:        1 << 0,  // 1
  // esServicio:           1 << 1,  // 2
  // esFabricado:          1 << 2,  // 4
  // esMateriaPrima:       1 << 3,  // 8 Puede ser útil para 'insumo' o 'fabricado'
  // requiereVencimiento:  1 << 4,  // 16
  // usaVariantes:         1 << 5,  // 32
  // esDigital:            1 << 6,  // 64
  // esPesoVariable:       1 << 7,  // 128;
} as const;

// DATOS Categoria 
export interface DatosCategoriaProducto {
  // gestionaStock:        boolean
  // esServicio:           boolean
  // esFabricado:          boolean
  // esMateriaPrima:       boolean
  // requiereVencimiento:  boolean
  // usaVariantes:         boolean
  // esDigital:            boolean
  // esPesoVariable:       boolean
}
  
// Categoria para las claves de los flags
export type FlagCategoriaProductoKey = keyof typeof FlagsCategoriaProducto;
  
// Categoria para el valor numérico de los flags
export type FlagsCategoriaProductoValue = typeof FlagsCategoriaProducto[keyof typeof FlagsCategoriaProducto];

export interface ConfiguracionCampo {
  visible?: boolean;
  obligatorio?: boolean;
  editable?: boolean;
  disable?: boolean;
  valorPredeterminado?: any;
}

export interface PlantillaCategoria {
  pestañas: {
    [nombrePestana: string]: boolean; // true si está visible, false si no
  };
  campos: {
    [nombrePestana: string]: {
      [nombreCampo: string]: ConfiguracionCampo;
    };
  };
}

export interface CategoriaProducto {
  id: string; // 'producto', 'servicio', 'fabricado', 'insumo'
  nombreMostrar: string;
  datos: DatosCategoriaProducto;
  tipoProductoAsociado: string
  plantilla: PlantillaCategoria;
}

export class CategoriaProductoUtils {
  /**
   * Convierte un número de Dato en un objeto de booleanos amigable
   */
  static fromNumberToObj(datosNumber: number): DatosCategoriaProducto {
    const result: Partial<DatosCategoriaProducto> = {};
    for (const [key, value] of Object.entries(FlagsCategoriaProducto) as [FlagCategoriaProductoKey, FlagsCategoriaProductoValue][]) {
      // El nombre de la clave debe coincidir con la interfaz DatosCategoriaProducto
      (result as any)[key.toLowerCase()] = (datosNumber & value) !== 0;
    }
    return result as DatosCategoriaProducto;
  }

  /**
   * Convierte un objeto de booleanos amigable en un número de permisos
   */
  static fromObjToNumber(datosObj: DatosCategoriaProducto): number {

    let result = 0;
    for (const [key, isActive] of Object.entries(datosObj)) {
      const flagKey = key as FlagCategoriaProductoKey;
      
      if (isActive && FlagsCategoriaProducto[flagKey] !== undefined) {
        result |= FlagsCategoriaProducto[flagKey];
      }
    }
    return result;
  }


  /**
   * Verifica si un valor de datosCategoria tiene activo un flag específico
   */
  static estaActivo(datoNumber: number, dato: FlagsCategoriaProductoValue): boolean {
    return (datoNumber & dato) !== 0;
  }
}

