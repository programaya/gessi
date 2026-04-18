// src/app/perfil/share/cuenta-dato.model.ts

// flags Tipo Producto
export const FlagsDatosCuenta = {
    facturaM: 1 << 0,  // 1

} as const;

// DATOS  
export interface DatosCuenta {
    facturaM: boolean
}


// Tipo para las claves de los flags
export type FlagDatosCuentaKey = keyof typeof FlagsDatosCuenta;

// Tipo para el valor numérico de los flags
export type FlagsDatosCuentaValue = typeof FlagsDatosCuenta[keyof typeof FlagsDatosCuenta];

export class DatosCuentaUtils {
    /**
     * Convierte un número de Dato en un objeto de booleanos amigable
     */
    static fromNumberToObj(datosNumber: number): DatosCuenta {
        const result: Partial<DatosCuenta> = {};
        for (const [key, value] of Object.entries(FlagsDatosCuenta) as [FlagDatosCuentaKey, FlagsDatosCuentaValue][]) {
            // CORRECCIÓN: Usar la clave tal cual está definida en FlagsTipoProducto
            (result as any)[key] = (datosNumber & value) !== 0; // <-- Cambiado de key.toLowerCase() a key
        }
        return result as DatosCuenta;
    }

    /**
     * Convierte un objeto de booleanos amigable en un número de permisos
     */
    static fromObjToNumber(datosObj: DatosCuenta): number {
        let result = 0;
        for (const [key, isActive] of Object.entries(datosObj)) {
            const flagKey = key as FlagDatosCuentaKey;

            if (isActive && FlagsDatosCuenta[flagKey] !== undefined) {
                result |= FlagsDatosCuenta[flagKey];
            }
        }
        return result;
    }

    /**
     * Verifica si un valor de datosTipo tiene activo un flag específico
     */
    static estaActivo(datoNumber: number, dato: FlagsDatosCuentaValue): boolean {
        return (datoNumber & dato) !== 0;
    }
}