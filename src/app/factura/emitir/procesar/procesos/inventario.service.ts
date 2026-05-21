import { inject, Injectable } from '@angular/core';

import { Observable, throwError, of, from, forkJoin, EMPTY } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';


import { ItemComprobante } from '../../../services/comprobante-items.service';
import { TipoService } from '@base/src/app/stock/share/tipo/tipo-stock.service';
import { Producto } from '@dbTabla/producto.model';
import { ProductoService } from '@dbIx/producto.service';
import { SyncService } from '@dbSync/sync.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service'


@Injectable({ providedIn: 'root' })
export class InventarioService {

  #syncService = inject(SyncService)
  #dbService = inject(NgxIndexedDBService);
  #alertaService = inject(DipsAlertaService);
  #tipoService = inject(TipoService);



  constructor(private _productoService: ProductoService) { }

  /**
   * Procesa el ajuste de stock después de guardar una factura/nota de crédito
   * @param factura Comprobante con sus items
   * @param esCredito Indica si es una nota de crédito (true) o factura de venta (false)
   */
  async procesarAjusteStock(itemComprobante: ItemComprobante[], esCredito: boolean) {

    console.log("itemComprobante", itemComprobante)
    console.log("esCredito", esCredito)

    // Crear array de observables
    const ajustes$ = itemComprobante.map(item => {
      console.log("item", item);

      return this._productoService.getProductoBySku(item.codSKU).pipe(
        switchMap((producto) => {
          console.log("producto", producto); // Este log debería aparecer ahora

          if (!producto) {
            console.warn(`[Stock] Producto no encontrado (SKU: ${item.codSKU})`);
            return EMPTY;
          }

          // Resto de la lógica...
          const gestionaStock = this.#tipoService.tieneDatoPorNombre(producto.datos, 'gestionaStock');
          if (!gestionaStock) {
            return EMPTY;
          }

          const cantidadAbs = Math.abs(item.cantidad);
          const ajuste = esCredito ? cantidadAbs : -cantidadAbs;

          if (!esCredito) {
            const permiteStockNegativo = this.#tipoService.tieneDatoPorNombre(producto.datos, 'stockNegativo');

            if (!permiteStockNegativo && producto.stock < cantidadAbs) {
              return throwError(() => new Error(
                `STOCK_INSUFICIENTE|${producto['codSKU']}|${producto.descripcion}|` +
                `Disponible: ${producto.stock}, Requerido: ${cantidadAbs}`
              ));
            }
          }

          let nuevoStock = producto.stock + ajuste;
          const permiteStockNegativo = this.#tipoService.tieneDatoPorNombre(producto.datos, 'stockNegativo');

          if (!permiteStockNegativo && nuevoStock < 0) {
            nuevoStock = 0;
          }

          let productoActualizado = {
            ...producto,
            stock: nuevoStock,
            ultimaModificacionStock: new Date().toISOString()
          };

          productoActualizado = this.#syncService.preparaParaSync(productoActualizado);

          return this.#dbService.update('productos', productoActualizado).pipe(
            tap(() => {
              console.log(`[Stock] Ajustado ${producto['codSKU']}: ${producto.stock} → ${nuevoStock}`);
            })
          );
        }),
        catchError(error => {
          if (error.message?.includes('STOCK_INSUFICIENTE')) {
            const [_, sku, desc, msg] = error.message.split('|');
            this.#alertaService.danger(
              'Stock insuficiente',
              `${desc} (SKU: ${sku})\n${msg}`,
              7000,
              true
            );
          } else {
            console.error(`[Stock] Error procesando ${item.codSKU}:`, error);
          }
          return of(null);
        })
      );
    });

    // Ejecutar todos los observables
    forkJoin(ajustes$).subscribe({
      next: (resultados) => {
        console.log('Todos los ajustes de stock completados:', resultados);
      },
      error: (error) => {
        console.error('Error en uno de los ajustes de stock:', error);
      }
    });

    // const ajustes$ = itemComprobante.map(async item => {
    //   console.log("item", item)
    //   return await this._productoService.getProductoBySku(item.codSKU).pipe(
    //     switchMap(async (producto) => {
    //       console.log("producto", producto)
    //       if (!producto) {
    //         console.warn(`[Stock] Producto no encontrado (SKU: ${item.codSKU})`);
    //         return of(null);
    //       }

    //       // Verificar si el producto gestiona stock (flag principal)

    //       //    this.enDolares = this.#tipoService.tieneDatoPorNombre(producto.datos, 'enDolares');
    //       //    this.mayorista = this.#tipoService.tieneDatoPorNombre(producto.datos, 'mayorista');

    //       const gestionaStock = this.#tipoService.tieneDatoPorNombre(producto.datos, 'gestionaStock');
    //       if (!gestionaStock) {
    //         return of(null);
    //       }

    //       // Calcular cantidad absoluta (maneja posibles negativos en datos)
    //       const cantidadAbs = Math.abs(item.cantidad);
    //       const ajuste = esCredito ? cantidadAbs : -cantidadAbs;

    //       // Validar stock negativo solo en ventas
    //       if (!esCredito) {
    //         const permiteStockNegativo = this.#tipoService.tieneDatoPorNombre(producto.datos, 'stockNegativo');

    //         if (!permiteStockNegativo && producto.stock < cantidadAbs) {
    //           return throwError(() => new Error(
    //             `STOCK_INSUFICIENTE|${producto['codSKU']}|${producto.descripcion}|` +
    //             `Disponible: ${producto.stock}, Requerido: ${cantidadAbs}`
    //           ));
    //         }
    //       }

    //       // Calcular nuevo stock (respetando reglas de negativos)
    //       let nuevoStock = producto.stock + ajuste;
    //       const permiteStockNegativo = this.#tipoService.tieneDatoPorNombre(producto.datos, 'stockNegativo');

    //       if (!permiteStockNegativo && nuevoStock < 0) {
    //         nuevoStock = 0; // No permitir negativos si el flag está desactivado
    //       }

    //       // Preparar actualización
    //       let productoActualizado = {
    //         ...producto,
    //         stock: nuevoStock,
    //         ultimaModificacionStock: new Date().toISOString()


    //       };

    //       // sincronizar guardado
    //       productoActualizado = this.#syncService.preparaParaSync(productoActualizado);

    //       return await this.#dbService.update('productos', productoActualizado).pipe(
    //         tap(() => {
    //           console.log(`[Stock] Ajustado ${producto['codSKU']}: ${producto.stock} → ${nuevoStock}`);
    //         })
    //       );
    //     }),

    //     catchError(error => {
    //       // Manejar errores específicos de stock
    //       if (error.message?.includes('STOCK_INSUFICIENTE')) {
    //         const [_, sku, desc, msg] = error.message.split('|');
    //         this.#alertaService.danger(
    //           'Stock insuficiente',
    //           `${desc} (SKU: ${sku})\n${msg}`,
    //           7000,
    //           true
    //         );
    //       } else {
    //         console.error(`[Stock] Error procesando ${item.codSKU}:`, error);
    //       }
    //       return of(null);
    //     })
    //   );
    // });

    //? ejecutar una sola vez en toda la factura
    // Ejecutar todos los ajustes en paralelo
    // return forkJoin(ajustes$).pipe(
    //   tap(results => {
    //     // Solo notificar sync si hubo ajustes exitosos
    //     if (results.some(r => r !== null)) {
    //       this.#syncService.notificarCambio();
    //     }
    //   }),
    //   catchError(error => {
    //     console.error('[Stock] Error crítico en ajustes:', error);
    //     return throwError(() => error);
    //   })
    // );
  }

}
