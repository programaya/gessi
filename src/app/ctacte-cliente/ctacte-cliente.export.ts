/** Descarga local de vistas de consulta; neutraliza fórmulas en campos textuales
 * y escapa comillas/separadores para abrir el CSV en una hoja de cálculo.
 */
export function exportarCsv(nombre: string, columnas: string[], filas: (string | number)[][]): void {
    const celda = (valor: string | number): string => {
        const texto = typeof valor === 'number' ? String(valor) : (/^[\s]*[=+\-@]/.test(valor) ? "'" + valor : valor);
        return '"' + texto.replace(/"/g, '""') + '"';
    };
    const csv = '\uFEFF' + [columnas, ...filas].map(f => f.map(celda).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const enlace = document.createElement('a');
    enlace.href = url; enlace.download = nombre; enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
