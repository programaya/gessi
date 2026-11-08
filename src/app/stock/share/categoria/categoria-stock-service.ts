/**
 * Responsabilidad: implementación de categoria-stock-service dentro de src/app/stock/share/categoria.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Injectable } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';

import {
  FlagsCategoriaProducto,
  FlagsCategoriaProductoValue,
  DatosCategoriaProducto,
  FlagCategoriaProductoKey,
  CategoriaProductoUtils,
  ConfiguracionCampo,
  PlantillaCategoria,
  CategoriaProducto
} from './categoria-stock.modelo';


@Injectable({
  providedIn: 'root'
})
export class CategoriaService {

  // Métodos antiguos para manejar datos (flags)
  /**
   * Verifica si un valor de datos tiene activo un flag específico
   * @deprecated Use los métodos específicos como  el método genérico con key
   */
  estaActivo(datos: number, dato: FlagsCategoriaProductoValue): boolean {
    return CategoriaProductoUtils.estaActivo(datos, dato);
  }

  /**
   * Verifica si un dato está activo usando una clave de string
   */
  tieneDatoPorNombre(datoNumber: number, datoNombre: keyof DatosCategoriaProducto): boolean {
    const flag = (FlagsCategoriaProducto as any)[datoNombre.toUpperCase()];
    if (flag === undefined) {
      return false;
    }
    return CategoriaProductoUtils.estaActivo(datoNumber, flag);
  }

  /**
   * Convierte un número de datos en un objeto de booleanos amigable
   */
  getCategoriaObj(datosNumber: number): DatosCategoriaProducto {
    return CategoriaProductoUtils.fromNumberToObj(datosNumber);
  }

  /**
   * Convierte un objeto de booleanos amigable en un número de datos
   */
  getDatosNumero(datosObj: DatosCategoriaProducto): number {
    return CategoriaProductoUtils.fromObjToNumber(datosObj);
  }

  // Nuevo método: Aplicar configuración de campos
  aplicarConfiguracion(
      formGroup: FormGroup,
      plantilla: PlantillaCategoria,
      datosIniciales?: any
    ): void {
      const { pestañas, campos } = plantilla;

      Object.keys(campos).forEach(nombrePestana => {
        // Verificar si la pestaña está visible
        if (pestañas[nombrePestana] !== true) {
          return; // Saltar si la pestaña no es visible
        }

        const camposDePestana = campos[nombrePestana];

        Object.keys(camposDePestana).forEach(nombreCampo => {
          const control = formGroup.get(nombreCampo);
          if (control) {
            const configCampo = camposDePestana[nombreCampo];

            // Aplicar valor predeterminado si no tiene valor y existe config.valorPredeterminado
            if (control.value === null || control.value === undefined || control.value === '') {
              if (configCampo.valorPredeterminado !== undefined) {
                control.setValue(configCampo.valorPredeterminado);
              } else if (datosIniciales && datosIniciales[nombreCampo] !== undefined) {
                control.setValue(datosIniciales[nombreCampo]);
              }
            }

            // Aplicar estado (enable/disable)
            if (configCampo.disable === true) {
              control.disable({ emitEvent: false });
            } else if (configCampo.disable === false) {
              control.enable({ emitEvent: false });
            }

            // Aplicar validación (required)
            const validadoresActuales = control.validator ? [control.validator] : [];
            const validadorRequeridoIndex = validadoresActuales.findIndex(v => this.isValidatorRequired(v));

            if (configCampo.obligatorio === true) {
              if (validadorRequeridoIndex === -1) {
                validadoresActuales.push(Validators.required);
              }
            } else if (configCampo.obligatorio === false) {
              if (validadorRequeridoIndex !== -1) {
                validadoresActuales.splice(validadorRequeridoIndex, 1);
              }
            }

            const nuevoValidador = Validators.compose(validadoresActuales);
            control.setValidators(nuevoValidador);
            control.updateValueAndValidity({ onlySelf: true, emitEvent: false });
          }
        });
      });
  }

  private isValidatorRequired(validator: any): boolean {
    try {
      const dummyControl = { value: null } as any;
      const result = validator(dummyControl);
      return result && result.required;
    } catch {
      return false;
    }
  }
}

  // Métodos específicos para cada permiso (opcional pero muy legible)
//   tienePermisoFactura(permsNumber: number): boolean {
//     return this.tienePermisoPorNombre(permsNumber, 'factura');
//   }

//   tienePermisoStock(permsNumber: number): boolean {
//     return this.tienePermisoPorNombre(permsNumber, 'stock');
//   }

//   // Agrega más métodos específicos aquí si lo deseas
//   // tienePermisoCompras(permsNumber: number): boolean { ... }
// }