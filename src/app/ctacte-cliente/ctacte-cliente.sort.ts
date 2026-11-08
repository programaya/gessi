/** Ordenamiento de consulta compartido: no modifica los arreglos del servicio ni los datos persistidos. */
import { Sort } from '@angular/material/sort';

/** Ordena textos en español y números por valor. Los datos ausentes quedan al final
 * en ambas direcciones; sin dirección se conserva el orden original de la consulta.
 */
export function ordenarConsulta<T>(filas: readonly T[], orden: Sort,
    valor: (fila: T, columna: string) => string | number | null | undefined): T[] {
    if (!orden.direction) return [...filas];
    const sentido = orden.direction === 'asc' ? 1 : -1;
    return [...filas].sort((a, b) => {
        const x = valor(a, orden.active);
        const y = valor(b, orden.active);
        const faltaX = x == null || (typeof x === 'number' && Number.isNaN(x));
        const faltaY = y == null || (typeof y === 'number' && Number.isNaN(y));
        if (faltaX || faltaY) return faltaX === faltaY ? 0 : faltaX ? 1 : -1;
        return sentido * (typeof x === 'number' && typeof y === 'number'
            ? (x === y ? 0 : x < y ? -1 : 1)
            : String(x).localeCompare(String(y), 'es', { numeric: true, sensitivity: 'base' }));
    });
}
