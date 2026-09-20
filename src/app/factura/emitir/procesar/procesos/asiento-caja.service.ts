import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';

import { ProductoService } from '@dbIx/producto.service';
import { SyncService } from '@dbSync/sync.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { Cajas, Caja } from '@dbTabla/caja.model';

import { IdGeneratorService } from '@serv/uid/id-generador.service';
import { CajaGestorService } from '@base/src/app/caja/listado/service/gestor-caja.service';

@Injectable({ providedIn: 'root' })
export class AsientoCajaService {

  #syncService = inject(SyncService);
  #dbService = inject(NgxIndexedDBService);
  #alertaService = inject(DipsAlertaService);

  #idGenerator = inject(IdGeneratorService);
  #cajaGestor = inject(CajaGestorService);

  constructor(private _productoService: ProductoService) { }

  async procesarCaja(
    pagos: { tipo: string; descripcion: string; monto: number }[],
    puntoVenta: number
  ): Promise<string> {
    try {
      // 1. ✅ CORRECCIÓN DE TIPO: Agregamos 'as Caja[]' para que TypeScript sepa qué contiene el arreglo
      const cajasPuntoVenta = await firstValueFrom(
        this.#dbService.getAllByIndex('caja', 'puntoVentaIndex', puntoVenta)
      ) as Caja[];

      // 2. Validación robusta: buscamos entre TODAS las cajas alguna que esté ABIERTA.
      let cajaAbierta: Caja | null = null;

      if (Array.isArray(cajasPuntoVenta)) {
        // Ahora TypeScript sabe que 'c' es de tipo 'Caja' y no dará error
        cajaAbierta = cajasPuntoVenta.find((c: Caja) => !c.cerrada) || null;
      }

      let caja: Caja;
      let esNueva = false;

      if (cajaAbierta) {
        caja = cajaAbierta;

        // Aseguramos que las claves de totales existan (defensa contra datos corruptos)
        if (!caja.totales) caja.totales = {} as any;
        const tiposPago = ['efectivo', 'debito', 'credito', 'billetera', 'transferencia', 'cheque', 'ctacte', 'movimientos'];
        for (const tipo of tiposPago) {
          if ((caja.totales as any)[tipo] === undefined) (caja.totales as any)[tipo] = 0;
        }

        console.log(`[Caja] Caja abierta encontrada y reutilizada (ID: ${caja.id})`);
      } else {
        const nuevaCaja = new Cajas();
        nuevaCaja.cerrada = false;
        nuevaCaja.puntoVenta = puntoVenta;
        nuevaCaja.fechaApertura = new Date();
        nuevaCaja.id = this.#idGenerator.generarId();

        // Inicializar TODAS las propiedades que ArqueoComponent requiere
        nuevaCaja.montoInicial = 0;
        nuevaCaja.montoCierre = 0;
        nuevaCaja.gastos = [];
        nuevaCaja.datos = 0;
        nuevaCaja.usuario = 'Sistema';

        nuevaCaja.totales = {
          movimientos: 0, efectivo: 0, debito: 0, credito: 0,
          billetera: 0, transferencia: 0, cheque: 0, ctacte: 0
        } as any;

        caja = nuevaCaja;
        esNueva = true;
        console.log(`[Caja] No se encontró caja abierta, se crea una nueva (ID: ${caja.id}).`);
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
          console.warn(`[Caja] Tipo de pago no mapeado: '${pago.tipo}'. Monto ${pago.monto} no acumulado.`);
        }
      }

      // 5. Persistir los cambios en la base de datos
      if (esNueva) {
        // Se pasa el objeto completo con su 'id' string.
        await firstValueFrom(
          this.#dbService.add('caja', caja)
        );

        this.#cajaGestor.notificarCambioEnCaja();
        console.log(`[Caja] Nueva caja creada y guardada exitosamente con ID:`, caja.id);
        return String(caja.id);

      } else {
        await firstValueFrom(this.#dbService.update('caja', caja));
        this.#cajaGestor.notificarCambioEnCaja();
        console.log(`[Caja] Caja existente actualizada con ID: ${caja.id}`);
        return String(caja.id);
      }

    } catch (error) {
      console.error('[Caja] Error crítico al procesar pagos:', error);
      throw error;
    }
  }
}