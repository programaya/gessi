// tipo-stock-service.ts
import { Injectable } from '@angular/core';
import {
  FlagsDatosProducto,
  DatosProducto,
  DatoProductoUtils,
  FlagsDatoProductoValue
} from './datos-stock.modelo'; // Asegúrate que la ruta sea correcta
import { initial } from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class DatosStockService {

  objetoDatos!: DatosProducto;

  constructor() { }

  init(datoNumeroActual: number): DatosProducto {
    return this.objetoDatos = this.getDatoObj(datoNumeroActual);
  }

  /**
   * Verifica si un valor de datos tiene activo un flag específico
   * @deprecated Use los métodos específicos como  el método genérico con key
   */
  estaActivo(datos: number, dato: FlagsDatoProductoValue): boolean {
    return DatoProductoUtils.estaActivo(datos, dato);
  }

  /**
   * Verifica si un dato está activo usando una clave de string
   */
  tieneDatoPorNombre(datoNumber: number, datoNombre: keyof DatosProducto): boolean {
    const flag = (FlagsDatosProducto as any)[datoNombre.toUpperCase()];
    if (flag === undefined) {
      console.warn(`Dato desconocido: ${datoNombre}`);
      return false;
    }
    return DatoProductoUtils.estaActivo(datoNumber, flag);
  }

  /**
   * Convierte un número de datos en un objeto de booleanos amigable
   */
  getDatoObj(datosNumber: number): DatosProducto {
    return DatoProductoUtils.fromNumberToObj(datosNumber);
  }

  /**
   * Convierte un objeto de booleanos amigable en un número de datos
   */
  getDatosNumero(datosObj: DatosProducto): number {
    return DatoProductoUtils.fromObjToNumber(datosObj);
  }

}