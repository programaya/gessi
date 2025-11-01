// src/app/path/to/service/tipo-stock-service.ts
import { Injectable } from '@angular/core';
import { AbstractControl, FormGroup, Validators } from '@angular/forms';
import {
  FlagsTipoProducto,
  FlagsTipoProductoValue,
  DatosTipoProducto,
  TipoProductoUtils,
  ConfiguracionCampo,
  PlantillaTipo,
  TipoProducto
} from './tipo-stock.modelo'; // Asegúrate que la ruta sea correcta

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
  /**
   * Aplica configuración de campos a un FormGroup específico.
   * @param formGroup El FormGroup a modificar.
   * @param plantilla La plantilla con las configuraciones.
   * @param nombrePestana Opcional. Si se proporciona, solo aplica la configuración para los campos de esta pestaña.
   * @param datosIniciales Opcional. Datos iniciales para establecer valores predeterminados si no existen.
   */
  aplicarConfiguracion(
    formGroup: FormGroup,
    plantilla: PlantillaTipo,
    nombrePestana?: string, 
    datosIniciales?: any
  ): void {

    console.log("Aplicando configuración a FormGroup:", formGroup);
    console.log("Plantilla recibida:", plantilla);

    const { pestañas, campos } = plantilla;

    // Si se especifica una pestaña, solo aplicamos a esa
    const pestañasAProcesar = nombrePestana ? { [nombrePestana]: pestañas[nombrePestana] } : pestañas;
    const camposAProcesar = nombrePestana ? { [nombrePestana]: campos[nombrePestana] } : campos;

    Object.keys(pestañasAProcesar).forEach(nombrePestanaInterna => {
      // Verificar si la pestaña está visible (si no se especificó nombrePestana, ignora este chequeo)
      if (nombrePestana === undefined && pestañasAProcesar[nombrePestanaInterna] !== true) {
        console.log(`[TipoService] Pestaña '${nombrePestanaInterna}' no visible, saltando.`);
        return; // Saltar si la pestaña no es visible y no se está filtrando específicamente
      }

      const camposDePestana = camposAProcesar[nombrePestanaInterna];
      if (!camposDePestana) {
        console.warn(`No se encontraron campos para la pestaña: ${nombrePestanaInterna} en la plantilla.`);
        return;
      }

      console.log(`Procesando campos para pestaña: ${nombrePestanaInterna}`, camposDePestana);

      Object.keys(camposDePestana).forEach(nombreCampo => {
        const control = formGroup.get(nombreCampo);
        console.log(`Campo: ${nombreCampo}, Control encontrado: ${!!control}`);

        if (control) {
          const configCampo = camposDePestana[nombreCampo];
          console.log(`Configuración para ${nombreCampo}:`, configCampo);

          // Aplicar valor predeterminado si no tiene valor y existe config.valorPredeterminado
          if (control.value === null || control.value === undefined || control.value === '') {
            if (configCampo.valorPredeterminado !== undefined) {
              console.log(`Aplicando valor predeterminado para ${nombreCampo}:`, configCampo.valorPredeterminado);
              control.setValue(configCampo.valorPredeterminado);
            } else if (datosIniciales && datosIniciales[nombreCampo] !== undefined) {
              console.log(`Aplicando valor inicial para ${nombreCampo}:`, datosIniciales[nombreCampo]);
              control.setValue(datosIniciales[nombreCampo]);
            }
          }

          // Aplicar estado (enable/disable)
          if (configCampo.disable === true) {
            console.log(`Deshabilitando campo ${nombreCampo}`);
            control.disable({ emitEvent: false });
          } else if (configCampo.disable === false) {
            console.log(`Habilitando campo ${nombreCampo}`);
            control.enable({ emitEvent: false });
          }

          // Aplicar validación (required)
          const validadoresActuales = control.validator ? [control.validator] : [];
          const validadorRequeridoIndex = validadoresActuales.findIndex(v => this.isValidatorRequired(v));

          if (configCampo.obligatorio === true) {
            console.log(`Haciendo ${nombreCampo} obligatorio.`);
            if (validadorRequeridoIndex === -1) {
              validadoresActuales.push(Validators.required);
            }
          } else if (configCampo.obligatorio === false) {
            console.log(`Haciendo ${nombreCampo} opcional.`);
            if (validadorRequeridoIndex !== -1) {
              validadoresActuales.splice(validadorRequeridoIndex, 1);
            }
          }

          const nuevoValidador = Validators.compose(validadoresActuales);
          control.setValidators(nuevoValidador);
          control.updateValueAndValidity({ onlySelf: true, emitEvent: false });
        } else {
          console.warn(`Control no encontrado en el FormGroup para el campo: ${nombreCampo}`);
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

  // Método auxiliar para aplicar solo obligatoriedad (opcional, mejora la robustez)
  private _aplicarObligatoriedad(control: AbstractControl, esObligatorio: boolean): void {
    let validators = control.validator ? [control.validator] : [];
    validators = validators.filter(v => v !== Validators.required);

    if (esObligatorio) {
      validators.push(Validators.required);
    }

    control.setValidators(validators.length > 0 ? Validators.compose(validators) : null);
    control.updateValueAndValidity({ onlySelf: true, emitEvent: false });
  }
}