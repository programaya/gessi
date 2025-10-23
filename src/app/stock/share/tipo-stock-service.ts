import { Injectable } from '@angular/core';
import { FlagsTipoProducto,
         FlagsTipoProductoValue,
         DatosTipoProducto,
         TipoProductoUtils } from './tipo-stock.modelo';

@Injectable({
  providedIn: 'root' // O 'platform' si es un singleton global
})
export class PermisoService {

  /**
   * Verifica si un valor de datos tiene activo un flag específico
   * @deprecated Use los métodos específicos como  el método genérico con key
   */
  estaActivo(datos: number, dato: FlagsTipoProductoValue): boolean {
    return TipoProductoUtils.estaActivo(datos, dato);
  }

  /**
   * Verifica si un dato está activo usando una clave de string
   */
  tieneDatoPorNombre(datoNumber: number, datoNombre: keyof DatosTipoProducto): boolean {
    const flag = (FlagsTipoProducto as any)[datoNombre.toUpperCase()];
    if (flag === undefined) {
      console.warn(`Permiso desconocido: ${datoNombre}`);
      return false;
    }
    return TipoProductoUtils.estaActivo(datoNumber, flag);
  }

  /**
   * Convierte un número de datos en un objeto de booleanos amigable
   */
  getTipoObj(datosNumber: number): DatosTipoProducto {
    return TipoProductoUtils.fromNumberToObj(datosNumber);
  }

  /**
   * Convierte un objeto de booleanos amigable en un número de datos
   */
  getDatosNumero(datosObj: DatosTipoProducto): number {
    return TipoProductoUtils.fromObjToNumber(datosObj);
  }

  // Métodos específicos para cada permiso (opcional pero muy legible)
//   tienePermisoFactura(permsNumber: number): boolean {
//     return this.tienePermisoPorNombre(permsNumber, 'factura');
//   }

//   tienePermisoStock(permsNumber: number): boolean {
//     return this.tienePermisoPorNombre(permsNumber, 'stock');
//   }

  // Agrega más métodos específicos aquí si lo deseas
  // tienePermisoCompras(permsNumber: number): boolean { ... }
}