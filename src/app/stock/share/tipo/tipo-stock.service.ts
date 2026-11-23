/**
 * Responsabilidad: implementación de tipo-stock.service dentro de src/app/stock/share/tipo.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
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
  // estaActivo(datos: number, dato: FlagsTipoProductoValue): boolean {
  //   return TipoProductoUtils.estaActivo(datos, dato);
  // }

  /**
   * Verifica si un dato está activo usando una clave de string
   */
  tieneDatoPorNombre(datoNumber: number, datoNombre: keyof DatosTipoProducto): boolean {
    const flagValue = FlagsTipoProducto[datoNombre as keyof typeof FlagsTipoProducto];
    if (flagValue === undefined) {
      return false;
    }
    return TipoProductoUtils.estaActivo(datoNumber, flagValue);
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
   * @param nombrePestana Opcional. Si se proporciona, solo aplica la configuración para los campos de esa pestaña.
   * @param datosIniciales Opcional. Datos iniciales para establecer valores predeterminados si no existen.
   */
  aplicarConfiguracion(
    formGroup: FormGroup,
    plantilla: PlantillaTipo,
    nombrePestana?: string, 
    datosIniciales?: any
  ): void {

    if (!formGroup) {
      return;
    }

    // ;
    // ;

    const { pestañas, campos: camposPlantilla } = plantilla;

    // Si se especifica la pestana, procesa solamente la pestaña, sino se procesa todas las pestañas
    const tabsToProcess = nombrePestana ? { [nombrePestana]: pestañas[nombrePestana] } : pestañas;

    // Colecciona todos los Campos que son parte de la actual plantilla a procesar.
    const allFieldNamesInTemplate = new Set<string>();

    Object.keys(tabsToProcess).forEach(currentTabName => {

  //

      // chequea si la pestana es visible. Si no es así, y no lo estamos tratando explícitamente, omítalo.
      if (nombrePestana === undefined && !pestañas[currentTabName]) {
   //     ;
        return;
      }

      const fieldsInTab = camposPlantilla[currentTabName];
      if (!fieldsInTab) {
        return;
      }

//;

      Object.keys(fieldsInTab).forEach(fieldName => {
        allFieldNamesInTemplate.add(fieldName);
        const control = formGroup.get(fieldName);
//;

        if (control) {
          const fieldConfig = fieldsInTab[fieldName];
      //    ;

          //1. Gestionar la visibilidad (aunque esto normalmente se maneja en la plantilla mediante `esVisible`).
          //Si un campo no es visible, debe deshabilitarse y, potencialmente, restablecerse.
          const isVisible = !(fieldConfig && fieldConfig.visible === false);

          // 2. Lógica para aplicar el valor predeterminado (`valorPredeterminado`)
          const configHasDefault = Object.prototype.hasOwnProperty.call(fieldConfig, 'valorPredeterminado');
          let shouldOverride = false;
          let overrideValue: any;

          if (!isVisible) {
            // Prioridad 1: Si el campo no es visible, SIEMPRE se debe sobreescribir/restablecer.
            shouldOverride = true;
            overrideValue = configHasDefault ? fieldConfig.valorPredeterminado : this.getSensibleDefault(control.value);
          } else if (configHasDefault) {
            // Prioridad 2: Si el campo ES visible y la plantilla especifica un valor, se asume que la plantilla tiene precedencia.
            shouldOverride = true;
            overrideValue = fieldConfig.valorPredeterminado;

          }

          if (shouldOverride && control.value !== overrideValue) {
        //    ;
            control.setValue(overrideValue, { emitEvent: true });

          // Caso 3: Fallback a datos iniciales si el campo está vacío y no se aplicó ningún valor de plantilla.
          } else if (!shouldOverride && datosIniciales && datosIniciales[fieldName] !== undefined && (control.value === null || control.value === undefined || control.value === '')) {
        //    ;
            control.setValue(datosIniciales[fieldName], { emitEvent: true });
          }

          // 3. Aplicar el estado de deshabilitado/editable
          // La propiedad `disable` tiene prioridad. Si `editable` es `false`, implica que el campo debe deshabilitarse.
          let shouldBeDisabled = false;
          if (fieldConfig.disable === true) {
            shouldBeDisabled = true;
          } else if (fieldConfig.soloLectura  === false) {
            shouldBeDisabled = true;
          }

          if (shouldBeDisabled) {
            if (control.enabled) {
           //   ;
              control.disable({ emitEvent: false });
            }
          } else {
            if (control.disabled) {
           //   ;
              control.enable({ emitEvent: false });
            }
          }

          // 4. Aplica Validacion (required)
          const currentValidators = control.validator ? [control.validator] : [];
          let newValidators = currentValidators.filter(v => v !== Validators.required); // Remove existing required validator

          if (fieldConfig.obligatorio === true) {
         //   ;
            newValidators.push(Validators.required);
          } else {
         //   ;
          }

          // Re-compone validadores y actualiza
          const composedValidators = newValidators.length > 0 ? Validators.compose(newValidators) : null;
          if (control.validator !== composedValidators) { // Only update if validators actually changed
            control.setValidators(composedValidators);
            control.updateValueAndValidity({ onlySelf: true, emitEvent: false });
          }
        } else {
        }
      });
    });
  }

  // Helper to determine a sensible default based on current value type
  private getSensibleDefault(currentValue: any): any {
    if (typeof currentValue === 'boolean') {
      return false;
    }
    if (typeof currentValue === 'number') {
      return 0;
    }
    if (typeof currentValue === 'string') {
      return '';
    }
    if (Array.isArray(currentValue)) {
      return [];
    }
    return null; // Fallback for other types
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