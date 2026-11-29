/** Lee y valida el encabezado de archivos CSV locales sin persistir sus datos. */
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CsvService {
    /** Interpreta filas CSV completas, conservando el número de línea inicial y rechazando sintaxis inválida. */
    async leerFilas(archivo: File, separador: string): Promise<{ linea: number; valores: string[] }[]> {
        const texto = (await archivo.text()).replace(/^\uFEFF/, '');
        const filas: { linea: number; valores: string[] }[] = [];
        let valores: string[] = [];
        let valor = '';
        let entreComillas = false;
        let cerrada = false;
        let linea = 1;
        let inicio = 1;
        let tieneContenido = false;
        for (let i = 0; i < texto.length; i++) {
            const c = texto[i];
            if (entreComillas) {
                if (c === '"' && texto[i + 1] === '"') { valor += '"'; i++; }
                else if (c === '"') { entreComillas = false; cerrada = true; }
                else { valor += c; if (c === '\n' || (c === '\r' && texto[i + 1] !== '\n')) linea++; }
            } else if (c === '"' && valor === '' && !cerrada) {
                entreComillas = true; tieneContenido = true;
            } else if (c === separador) {
                valores.push(valor); valor = ''; cerrada = false; tieneContenido = true;
            } else if (c === '\r' || c === '\n') {
                if (c === '\r' && texto[i + 1] === '\n') i++;
                if (tieneContenido || valor !== '' || valores.length) filas.push({ linea: inicio, valores: [...valores, valor] });
                valores = []; valor = ''; cerrada = false; tieneContenido = false; linea++; inicio = linea;
            } else if (cerrada || c === '"') {
                throw new Error(`CSV inválido en la línea ${linea}.`);
            } else { valor += c; tieneContenido = true; }
        }
        if (entreComillas) throw new Error(`Comillas sin cerrar desde la línea ${inicio}.`);
        if (tieneContenido || valor !== '' || valores.length) filas.push({ linea: inicio, valores: [...valores, valor] });
        return filas;
    }
    /** Lee la primera fila con el separador elegido, preservando comillas escapadas. */
    async leerEncabezados(archivo: File, separador: string): Promise<string[]> {
        const texto = await archivo.text();
        const campos: string[] = [];
        let valor = '';
        let entreComillas = false;
        for (let i = 0; i < texto.length; i++) {
            const caracter = texto[i];
            if (caracter === '"') {
                if (entreComillas && texto[i + 1] === '"') { valor += '"'; i++; }
                else if (entreComillas || valor === '') entreComillas = !entreComillas;
                else throw new Error('Comillas inválidas');
            } else if (!entreComillas && caracter === separador) {
                campos.push(valor.trim()); valor = '';
            } else if (!entreComillas && (caracter === '\n' || caracter === '\r')) break;
            else valor += caracter;
        }
        if (entreComillas) throw new Error('Comillas sin cerrar');
        campos.push(valor.trim());
        campos[0] = campos[0].replace(/^\uFEFF/, '');
        if (campos.some(campo => !campo)) throw new Error('Encabezado vacío');
        return campos;
    }
}
