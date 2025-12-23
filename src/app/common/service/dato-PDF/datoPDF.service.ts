// services/data-combiner.service.ts
import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { EtiquetaAnidada } from './datoPDF.model'

@Injectable({
    providedIn: 'root'
})
export class DatoPDFService {

    constructor() { }

    /**
     * Combina datos de diferentes servicios para crear la estructura de datos
     * que alimentará al servicio de generación de PDFs
     * @param dataSources Array de observables que devuelven los datos de cada fuente
     * @param transformations Funciones de transformación para mapear los datos a etiquetas
     * @returns Observable con la estructura de datos para el PDF
     */
    combinarDatosParaPDF(
        dataSources: Observable<any>[],
        transformations?: ((data: any, index: number) => any)[]
    ): Observable<EtiquetaAnidada> {

        if (dataSources.length === 0) {
            return of({});
        }

        return forkJoin(dataSources).pipe(
            map(results => {
                let combinedData: EtiquetaAnidada = {};

                results.forEach((result, index) => {
                    let transformedData = result;

                    // Aplicar transformaciones si se proporcionan
                    if (transformations && transformations[index]) {
                        transformedData = transformations[index](result, index);
                    }

                    // Combinar los datos transformados
                    const formattedData = this._transformarAFormatoEtiquetas(transformedData, `fuente_${index}`);
                    combinedData = { ...combinedData, ...formattedData };
                });

                return combinedData;
            }),
            catchError(error => {
                console.error('Error combinando datos para PDF:', error);
                return of({});
            })
        );
    }

    /**
     * Transforma un objeto de datos en formato de etiquetas anidadas
     * @param data Objeto de datos a transformar
     * @param prefix Prefijo opcional para las claves
     * @returns Objeto con etiquetas anidadas
     */
    private _transformarAFormatoEtiquetas(data: any, prefix: string = ''): EtiquetaAnidada {
        const resultado: EtiquetaAnidada = {};

        if (Array.isArray(data)) {
            // Si es un array, creamos entradas individuales para cada elemento
            data.forEach((item, index) => {
                const itemKey = prefix ? `${prefix}_${index}` : `item_${index}`;
                const itemResult = this._transformarAFormatoEtiquetas(item, itemKey);
                Object.assign(resultado, itemResult);
            });
        } else if (typeof data === 'object' && data !== null && !(data instanceof Date)) {
            // Si es un objeto, mapeamos sus propiedades
            Object.keys(data).forEach(key => {
                const value = data[key];
                const fullKey = prefix ? `${prefix}.${key}` : key;

                if (typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date)) {
                    // Recursión para objetos anidados
                    const nestedResult = this._transformarAFormatoEtiquetas(value, fullKey);
                    Object.assign(resultado, nestedResult);
                } else {
                    // Valor directo (primitivo o array)
                    resultado[fullKey] = value;
                }
            });
        } else {
            // Caso base - valor primitivo
            if (prefix) {
                resultado[prefix] = data;
            }
        }

        return resultado;
    }

    /**
     * Ejemplo específico para la lista de precios
     * Combina productos para generar etiquetas como {{ producto_0.nombre }}, {{ producto_0.precio }}, etc.
     */
    generarDatosListaPrecios(productos: any[]): EtiquetaAnidada {
        const resultado: EtiquetaAnidada = {
            'titulo': 'Lista de Precios',
            'fecha_generacion': new Date().toLocaleDateString(),
            'cantidad_productos': productos.length
        };

        productos.forEach((producto, index) => {
            const baseKey = `producto_${index}`;
            resultado[`${baseKey}.nombre`] = producto.nombre;
            resultado[`${baseKey}.sku`] = producto.sku;
            resultado[`${baseKey}.precio`] = producto.precio;
            resultado[`${baseKey}.descripcion`] = producto.descripcion || '';
        });

        return resultado;
    }

    /**
     * Ejemplo específico para facturas
     * Combina datos de cliente, empresa, items, etc.
     */
    generarDatosFactura(
        cliente: any,
        empresa: any,
        items: any[],
        encabezado: any = {}
    ): EtiquetaAnidada {
        const resultado: EtiquetaAnidada = {};

        // Datos del encabezado de la factura
        if (encabezado) {
            Object.keys(encabezado).forEach(key => {
                resultado[`factura.${key}`] = encabezado[key];
            });
        }

        // Datos del cliente
        if (cliente) {
            Object.keys(cliente).forEach(key => {
                resultado[`cliente.${key}`] = cliente[key];
            });
        }

        // Datos de la empresa
        if (empresa) {
            Object.keys(empresa).forEach(key => {
                resultado[`empresa.${key}`] = empresa[key];
            });
        }

        // Items de la factura
        if (items && Array.isArray(items)) {
            items.forEach((item, index) => {
                const baseKey = `item_${index}`;
                Object.keys(item).forEach(key => {
                    resultado[`${baseKey}.${key}`] = item[key];
                });
            });
            resultado['total_items'] = items.length;
        }

        // Calcular totales si es necesario
        if (items && Array.isArray(items)) {
            const total = items.reduce((sum, item) => sum + (item.precio || 0) * (item.cantidad || 1), 0);
            resultado['total_factura'] = total;
        }

        return resultado;
    }
}