// src/app/path/to/service/tipo-stock-service.ts
import { Injectable } from '@angular/core';
import { AbstractControl, FormGroup, Validators } from '@angular/forms';

import {
    FlagsDatosCuenta,
    FlagsDatosCuentaValue,
    DatosCuenta,
    DatosCuentaUtils,
} from './cuenta-dato.model';

import { from } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CuentaDatosService {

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
    tieneDatoPorNombre(datoNumber: number, datoNombre: keyof DatosCuenta): boolean {
        const flagValue = FlagsDatosCuenta[datoNombre as keyof typeof FlagsDatosCuenta];
        if (flagValue === undefined) {
            console.warn(`Dato desconocido: ${datoNombre}`);
            return false;
        }
        return DatosCuentaUtils.estaActivo(datoNumber, flagValue);
    }

    /**
     * Convierte un número de datos en un objeto de booleanos amigable
     */
    getTipoObj(datosNumber: number): DatosCuenta {
        return DatosCuentaUtils.fromNumberToObj(datosNumber);
    }

    /**
     * Convierte un objeto de booleanos amigable en un número de datos
     */
    getDatosNumero(datosObj: DatosCuenta): number {
        return DatosCuentaUtils.fromObjToNumber(datosObj);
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