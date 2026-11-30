/** Valida y registra una importación de productos completa en una transacción local. */
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { environment } from '@envs/environment';
import { Producto, Productos } from '@dbTabla/producto.model';
import { SyncService } from '@dbSync/sync.service';
import { FlagsTipoProducto } from '@comun/flags/flags-producto';
import { CsvService } from '../csv.service';

export type ModalidadImportacion = 'todos' | 'nuevos' | 'existentes';
export interface ResultadoProducto {
    linea: number;
    anterior: Producto | null;
    posterior: Producto;
}
type Fila = { linea: number; sku: string; cambios: Record<string, string | number> };

/** El último separador es decimal; los anteriores deben formar grupos de miles válidos. */
export function numeroCsv(texto: string): number {
    const valor = texto.trim();
    if (!/^[+-]?\d[\d.,]*$/.test(valor)) throw new Error('Número inválido.');
    const sinSigno = valor.replace(/^[+-]/, '');
    const ultimo = Math.max(sinSigno.lastIndexOf('.'), sinSigno.lastIndexOf(','));
    let normalizado = valor;
    if (ultimo >= 0) {
        const entero = sinSigno.slice(0, ultimo);
        const decimales = sinSigno.slice(ultimo + 1);
        if (!/^\d+$/.test(decimales) || !/^(?:\d+|\d{1,3}(?:[.,]\d{3})+)$/.test(entero)) throw new Error('Número inválido.');
        normalizado = (valor.startsWith('-') ? '-' : '') + entero.replace(/[.,]/g, '') + '.' + decimales;
    }
    const numero = Number(normalizado);
    if (!Number.isFinite(numero) || Math.abs(numero) > Number.MAX_SAFE_INTEGER) throw new Error('Número fuera de rango.');
    return numero;
}

@Injectable({ providedIn: 'root' })
export class ImportacionProductosService {
    constructor(private csv: CsvService, private db: NgxIndexedDBService, private sync: SyncService) {}

    /** Valida todo antes de escribir; relee el catálogo bajo bloqueo local y revierte el lote ante cualquier error. */
    async importar(archivo: File, separador: string, columnas: { campo: string }[], excluidas: Set<number>, modalidad: ModalidadImportacion): Promise<ResultadoProducto[]> {
        const registros = await this.csv.leerFilas(archivo, separador);
        const permitidos = new Set(['sku', 'nombre', 'descripcion', 'ean', 'precioPublico', 'costoProducto', 'stock', 'categoria']);
        const numericos = new Set(['precioPublico', 'costoProducto', 'stock']);
        const indiceSku = columnas.findIndex(c => c.campo === 'sku');
        if (!registros.length || indiceSku < 0 || columnas.some(c => c.campo && !permitidos.has(c.campo))) throw new Error('Correspondencia de columnas inválida.');
        const filas = registros.slice(1).filter(r => !excluidas.has(r.linea));
        await firstValueFrom(this.db.getDatabaseVersion());
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const solicitud = indexedDB.open(environment.DBNombre);
            solicitud.onsuccess = () => resolve(solicitud.result);
            solicitud.onerror = () => reject(new Error('No se pudo abrir la base de productos.'));
        });
        try {
            const resultados = await new Promise<ResultadoProducto[]>((resolve, reject) => {
                const tx = db.transaction('productos', 'readwrite');
                const store = tx.objectStore('productos');
                const salida: ResultadoProducto[] = [];
                let fallo: Error | undefined;
                tx.oncomplete = () => resolve(salida);
                tx.onabort = () => reject(fallo ?? new Error('No se pudieron guardar los productos. No se aplicaron cambios.'));
                const consulta = store.getAll();
                consulta.onsuccess = () => {
                    try {
                        const productos = consulta.result as Producto[];
                        const porSku = new Map(productos.map(p => [p.sku, p]));
                        const vistos = new Set<string>();
                        for (const registro of filas) {
                            const sku = (registro.valores[indiceSku] ?? '').trim();
                            if (!sku || vistos.has(sku)) throw new Error(`SKU vacío o repetido en la fila ${registro.linea}.`);
                            vistos.add(sku);
                            const anterior = porSku.get(sku);
                            if ((modalidad === 'nuevos' && anterior) || (modalidad === 'existentes' && !anterior)) continue;
                            if (registro.valores.length !== columnas.length) throw new Error(`La fila ${registro.linea} tiene una cantidad incorrecta de columnas.`);
                            const cambios: Record<string, string | number> = {};
                            columnas.forEach ( (columna, i) => {
                                const valor = registro.valores[i].trim();
                                if (!columna.campo || !valor) return;
                                try { cambios[columna.campo] = numericos.has(columna.campo) ? numeroCsv(valor) : valor; }
                                catch { throw new Error(`Valor numérico inválido en la fila ${registro.linea}, columna ${i + 1}.`); }
                            });
                            const fila: Fila = { linea: registro.linea, sku, cambios };
                            if (!anterior && !fila.cambios['nombre']) throw new Error(`Falta el nombre del producto nuevo en la fila ${fila.linea}.`);
                            const base = anterior ? { ...anterior } : { ...new Productos(), tipo: 'producto' as const, datos: FlagsTipoProducto.gestionaStock | FlagsTipoProducto.actualizaPrecio };
                            const posterior = { ...base, ...fila.cambios, sku: fila.sku, fechaModificacion: new Date().toISOString() } as Producto;
                            const ean = posterior.ean?.trim();
                            if (ean && productos.some(p => p.id !== anterior?.id && p.ean === ean)) throw new Error(`El código de barras de la fila ${fila.linea} ya existe.`);
                            const guardado = this.sync.preparaParaSync(posterior);
                            if (anterior) store.put(guardado); else store.add(guardado);
                            productos.push(guardado);
                            salida.push({ linea: fila.linea, anterior: anterior ? { ...anterior } : null, posterior: { ...guardado } });
                        }
                    } catch (error) { fallo = error instanceof Error ? error : new Error('No se pudo validar la importación.'); tx.abort(); }
                };
            });
            if (resultados.length) this.sync.notificarCambio();
            return resultados;
        } finally { db.close(); }
    }
}
