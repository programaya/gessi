// app/services/producto-busqueda.service.ts
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Producto } from '@dbTabla/producto.model';
import { ProductoService } from '@dbIx/producto.service';
import { TipoService } from '@base/src/app/stock/share/tipo/tipo-stock.service';
//import { ItemComprobante } from './comprobante-items.service';

export type TipoBusqueda = 'sku' | 'ean' | 'balanza' | 'no-encontrado';

export interface ProductoBusquedaResultado {
    producto: Producto | null;
    tipoBusqueda: TipoBusqueda;
    codigoOriginal?: string;
    codigoInterno?: string;
    cantidad?: number; // Cambié de peso a cantidad para reflejar que puede ser peso o unidades
    esPeso?: boolean; // Indicador si la cantidad representa peso o unidades
}

@Injectable({
    providedIn: 'root'
})
export class ProductoBusquedaService {
    constructor(
        private productoService: ProductoService,
        private tipoService: TipoService
    ) { }

    buscarProducto(codigo: string): Observable<ProductoBusquedaResultado> {
        // Verificar si es un código de balanza
        if (this.esCodigoBalanza(codigo)) {
            return this.buscarProductoBalanza(codigo);
        }

        // Buscar por SKU o EAN
        return this.buscarPorSkuOEan(codigo);
    }

    private buscarPorSkuOEan(codigo: string): Observable<ProductoBusquedaResultado> {
        return new Observable(observer => {
            // Buscar por SKU
            this.productoService.getProductoBySku(codigo).subscribe({
                next: producto => {
                    if (producto) {
                        observer.next({ producto, tipoBusqueda: 'sku' });
                        observer.complete();
                    } else {
                        // Si no encuentra por SKU, buscar por EAN
                        this.productoService.getProductoByEan(codigo).subscribe({
                            next: productoEan => {
                                if (productoEan) {
                                    observer.next({ producto: productoEan, tipoBusqueda: 'ean' });
                                } else {
                                    observer.next({ producto: null, tipoBusqueda: 'no-encontrado' });
                                }
                                observer.complete();
                            },
                            error: () => {
                                observer.next({ producto: null, tipoBusqueda: 'no-encontrado' });
                                observer.complete();
                            }
                        });
                    }
                },
                error: () => {
                    // Si falla la búsqueda por SKU, intentar por EAN
                    this.productoService.getProductoByEan(codigo).subscribe({
                        next: productoEan => {
                            if (productoEan) {
                                observer.next({ producto: productoEan, tipoBusqueda: 'ean' });
                            } else {
                                observer.next({ producto: null, tipoBusqueda: 'no-encontrado' });
                            }
                            observer.complete();
                        },
                        error: () => {
                            observer.next({ producto: null, tipoBusqueda: 'no-encontrado' });
                            observer.complete();
                        }
                    });
                }
            });
        });
    }

    private esCodigoBalanza(codigo: string): boolean {
        return /^\d{13}$/.test(codigo) && codigo.startsWith('2');
    }

    private buscarProductoBalanza(codigo: string): Observable<ProductoBusquedaResultado> {
        return new Observable(observer => {
            const codigoInterno = codigo.substring(2, 7);
            const pesoStr = codigo.substring(7, 12);

            if (!/^\d{5}$/.test(codigoInterno) || !/^\d{5}$/.test(pesoStr)) {
                observer.next({
                    producto: null,
                    tipoBusqueda: 'no-encontrado',
                    codigoOriginal: codigo
                });
                observer.complete();
                return;
            }

            // Buscar el producto por el código interno
            this.productoService.getProductoByEan(codigoInterno).subscribe({
                next: producto => {
                    if (!producto) {
                        // Producto no localizado - error
                        observer.next({
                            producto: null,
                            tipoBusqueda: 'no-encontrado',
                            codigoOriginal: codigo
                        });
                        observer.complete();
                        return;
                    }

                    // Verificar si el producto tiene eanBalanza
                    if (!producto.datos) {
                        observer.next({
                            producto: null,
                            tipoBusqueda: 'no-encontrado',
                            codigoOriginal: codigo
                        });
                        observer.complete();
                        return;
                    }

                    const eanBalanza = this.tipoService.tieneDatoPorNombre(producto.datos, 'eanBalanza');

                    if (!eanBalanza) {
                        // Producto no tiene eanBalanza - error
                        observer.next({
                            producto: null,
                            tipoBusqueda: 'no-encontrado',
                            codigoOriginal: codigo
                        });
                        observer.complete();
                        return;
                    }

                    // Determinar si es peso o cantidad
                    const balanzaUnid = this.tipoService.tieneDatoPorNombre(producto.datos, 'balanzaUnid');

                    let cantidad: number;
                    let esPeso: boolean;

                    if (!balanzaUnid) {
                        // Es peso: convertir PPGGG a PP.GGG (kilos con gramos decimales)
                        const kgPart = parseInt(pesoStr.substring(0, 2), 10);
                        const grPart = parseInt(pesoStr.substring(2, 5), 10);
                        cantidad = kgPart + grPart / 1000;
                        esPeso = true;
                    } else {
                        // Es cantidad: PPGGG es solo un número de unidades con ceros adelantados
                        cantidad = parseInt(pesoStr, 10);
                        esPeso = false;
                    }

                    if (cantidad <= 0) {
                        observer.next({
                            producto: null,
                            tipoBusqueda: 'no-encontrado',
                            codigoOriginal: codigo
                        });
                        observer.complete();
                        return;
                    }

                    observer.next({
                        producto,
                        tipoBusqueda: 'balanza',
                        codigoOriginal: codigo,
                        codigoInterno,
                        cantidad,
                        esPeso
                    });
                    observer.complete();
                },
                error: () => {
                    observer.next({
                        producto: null,
                        tipoBusqueda: 'no-encontrado',
                        codigoOriginal: codigo
                    });
                    observer.complete();
                }
            });
        });
    }
}