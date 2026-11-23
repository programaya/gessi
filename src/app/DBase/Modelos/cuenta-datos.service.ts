/**
 * Responsabilidad: implementación de cuenta-datos.service dentro de src/app/DBase/Modelos.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// src/app/shared/services/flags-handler.service.ts
import { Injectable } from '@angular/core';
import { datosCuenta, datosCuentaKey, datosCuentaValue } from './cuenta.model';

@Injectable({
    providedIn: 'root' // Este servicio estará disponible globalmente
})
export class CuentaDatosService {

    /**
     * Establece (activa) un flag específico en el valor numérico.
     * @param value El valor numérico actual de la máscara de bits.
     * @param flag El flag que se desea activar.
     * @returns El nuevo valor con el flag activado.
     */
    setFlag(value: number, flag: datosCuentaValue): number {
        return value | flag; // Operador OR bit a bit
    }

    /**
     * Limpia (desactiva) un flag específico en el valor numérico.
     * @param value El valor numérico actual de la máscara de bits.
     * @param flag El flag que se desea desactivar.
     * @returns El nuevo valor con el flag desactivado.
     */
    clearFlag(value: number, flag: datosCuentaValue): number {
        return value & ~flag; // Operador AND bit a bit con el complemento (~)
    }

    /**
     * Verifica si un flag específico está activo en el valor numérico.
     * @param value El valor numérico actual de la máscara de bits.
     * @param flag El flag que se desea verificar.
     * @returns `true` si el flag está activo, `false` en caso contrario.
     */
    hasFlag(value: number, flag: datosCuentaValue): boolean {
        return (value & flag) !== 0; // Operador AND bit a bit
    }

    /**
     * Alterna (invierte) el estado de un flag específico en el valor numérico.
     * @param value El valor numérico actual de la máscara de bits.
     * @param flag El flag cuyo estado se desea alternar.
     * @returns El nuevo valor con el flag invertido.
     */
    toggleFlag(value: number, flag: datosCuentaValue): number {
        return value ^ flag; // Operador XOR bit a bit
    }
}