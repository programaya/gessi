import { inject, Injectable } from '@angular/core';

import { Observable, throwError, of, from, forkJoin, EMPTY } from 'rxjs';
import { find, map, switchMap, tap } from 'rxjs/operators';
import { firstValueFrom } from 'rxjs';

import { ProductoService } from '@dbIx/producto.service';
import { SyncService } from '@dbSync/sync.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service'
import { Cajas, Caja } from '@dbTabla/caja.model';


@Injectable({ providedIn: 'root' })
export class AsientoCajaService {

  #syncService = inject(SyncService)
  #dbService = inject(NgxIndexedDBService);
  #alertaService = inject(DipsAlertaService);
  //#tipoService = inject(TipoService);

  datosCaja = new Cajas();

  constructor(private _productoService: ProductoService) { }

  async procesarCaja(
    pagos: { tipo: string; descripcion: string; monto: number }[],
    puntoVenta: number
  ): Promise<string> {
    try {
      // 1. Buscar la caja existente para el punto de venta
      const resultado = await firstValueFrom(
        this.#dbService.getByIndex('caja', 'puntoVentaIndex', puntoVenta)
      );

      console.log(`[Caja] Resultado de búsqueda para PV ${puntoVenta}:`, resultado);

      // 2. Validación robusta: buscamos la caja que NO esté cerrada.
      let cajaAbierta: Caja | null = null;

      if (Array.isArray(resultado)) {
        cajaAbierta = resultado.find((c: Caja) => !c.cerrada) || null;
      } else {
        const cajaEncontrada = resultado as Caja;
        cajaAbierta = (cajaEncontrada && !cajaEncontrada.cerrada) ? cajaEncontrada : null;
      }

      let caja: Caja;
      let esNueva = false;

      if (cajaAbierta) {
        caja = cajaAbierta;
        console.log(`[Caja] Caja abierta encontrada y reutilizada (ID: ${caja.id})`);
      } else {
        const nuevaCaja = new Cajas();
        nuevaCaja.cerrada = false;
        nuevaCaja.puntoVenta = puntoVenta;
        nuevaCaja.fechaApertura = new Date();

        if (!nuevaCaja.totales) {
          nuevaCaja.totales = {} as any;
        }

        const tiposPago = ['efectivo', 'debito', 'credito', 'billetera', 'transferencia', 'cheque', 'ctacte', 'movimientos'];
        for (const tipo of tiposPago) {
          if ((nuevaCaja.totales as any)[tipo] === undefined) {
            (nuevaCaja.totales as any)[tipo] = 0;
          }
        }

        caja = nuevaCaja;
        esNueva = true;
        console.log(`[Caja] No se encontró caja abierta, se crea una nueva.`);
      }

      // 3. Mapa para relacionar el 'tipo' de pago con la clave estricta de 'totales'
      const mapaTotales: Record<string, keyof Caja['totales']> = {
        efectivo: 'efectivo',
        tarjeta_debito: 'debito',
        debito: 'debito',
        tarjeta_credito: 'credito',
        credito: 'credito',
        billetera_virtual: 'billetera',
        billetera: 'billetera',
        transferencia: 'transferencia',
        cheque: 'cheque',
        cta_cte: 'ctacte',
        ctacte: 'ctacte',
        movimientos: 'movimientos',
      };

      // 4. Procesar y acumular cada pago de forma síncrona en memoria
      for (const pago of pagos) {
        const claveTotal = mapaTotales[pago.tipo];

        if (claveTotal) {
          const valorActual = (caja.totales as any)[claveTotal] || 0;
          (caja.totales as any)[claveTotal] = valorActual + pago.monto;
        } else {
          console.warn(
            `[Caja] Tipo de pago no mapeado: '${pago.tipo}'. ` +
            `Monto ${pago.monto} no acumulado.`
          );
        }
      }

      // 5. Persistir los cambios en la base de datos y devolver el ID como string
      if (esNueva) {
        const { id, ...cajaSinId } = caja as any;

        const idGenerado = await firstValueFrom(
          this.#dbService.add('caja', cajaSinId)
        );

        console.log(`[Caja] Nueva caja creada y guardada con ID:`, idGenerado.id);

        return String(idGenerado.id);
      } else {
        await firstValueFrom(this.#dbService.update('caja', caja));
        console.log(`[Caja] Caja existente actualizada con ID: ${caja.id}`);

        return String(caja.id);
      }

    } catch (error) {
      console.error('[Caja] Error crítico al procesar pagos:', error);
      throw error;
    }
  }
}
