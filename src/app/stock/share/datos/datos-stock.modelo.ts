// flags Tipo Producto
export const FlagsDatosProducto = {
  noVenta:              1 << 0,  // 1   
  eanBalanza:           1 << 1,  // 2
  balanzaUnid:          1 << 2,  // 4
  pesoGr:               1 << 3,  // 8 
  enDolares:            1 << 4,  // 16
  mayorista:            1 << 5,  // 32
  inactivo:             1 << 6,  // 64

} as const;

// DATOS TIPO 
export interface DatosProducto {
  noVenta:              boolean     // No a la Venta
  eanBalanza:           boolean     // Codigo impreso x balanza
  balanzaUnid:          boolean     // Peso x balanza
  pesoGr:               boolean     // Peso en Kg
  enDolares:            boolean     // Precio en Dolares
  mayorista:            boolean     // Mayorista
  inactivo:             boolean     // Inactivo

}
  
// Tipo para las claves de los flags
export type FlagDatoProductoKey = keyof typeof FlagsDatosProducto;
  
// Tipo para el valor numérico de los flags
export type FlagsDatoProductoValue = typeof FlagsDatosProducto[keyof typeof FlagsDatosProducto];


export class DatoProductoUtils {
  /**
   * Convierte un número de Dato en un objeto de booleanos amigable
   */
  static fromNumberToObj(datosNumber: number): DatosProducto {
    const result: Partial<DatosProducto> = {};
    for (const [key, value] of Object.entries(FlagsDatosProducto) as [FlagDatoProductoKey, FlagsDatoProductoValue][]) {
      // El nombre de la clave debe coincidir con la interfaz DatosTipoProducto
      (result as any)[key.toLowerCase()] = (datosNumber & value) !== 0;
    }
    return result as DatosProducto;
  }

  /**
   * Convierte un objeto de booleanos amigable en un número de permisos
   */
  static fromObjToNumber(datosObj: DatosProducto): number {

    let result = 0;
    for (const [key, isActive] of Object.entries(datosObj)) {
      const flagKey = key as FlagDatoProductoKey;
      
      if (isActive && FlagsDatosProducto[flagKey] !== undefined) {
        result |= FlagsDatosProducto[flagKey];
      }
    }
    return result;
  }


  // /**
  //  * Verifica si un valor de datosTipo tiene activo un flag específico
  //  */
  static estaActivo(datoNumber: number, dato: FlagsDatoProductoValue): boolean {
    return (datoNumber & dato) !== 0;
  }
}

