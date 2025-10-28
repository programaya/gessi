import { Injectable } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';

import {
  FlagsTipoProducto,
  FlagsTipoProductoValue,
  DatosTipoProducto,
  TipoProductoUtils,
  ConfiguracionCampo,
  PlantillaTipo,
  TipoProducto
} from './tipo-stock.modelo';


@Injectable({
  providedIn: 'root'
})
export class TipoService {

  // Métodos antiguos para manejar datos (flags)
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
      console.warn(`Dato desconocido: ${datoNombre}`);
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

  // Nuevo método: Aplicar configuración de campos
  aplicarConfiguracion(
      formGroup: FormGroup,
      plantilla: PlantillaTipo,
      datosIniciales?: any
    ): void {

      console.log("formGroup", formGroup)
      console.log("1 plantilla", plantilla)
      const { pestañas, campos } = plantilla;

      console.log("2 campos", campos)


      Object.keys(campos).forEach(nombrePestana => {
        // Verificar si la pestaña está visible
        if (pestañas[nombrePestana] !== true) {
          return; // Saltar si la pestaña no es visible
        }

        const camposDePestana = campos[nombrePestana];

        console.log("3 camposDePestana", camposDePestana)

        Object.keys(camposDePestana).forEach(nombreCampo => {
          console.log("nombreCampo", nombreCampo)

          const control = formGroup.get(nombreCampo);
          console.log("control", control)

          if (control) {
            const configCampo = camposDePestana[nombreCampo];

            console.log("4 configCampo", configCampo)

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
              console.log("obligatorio ***********************")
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