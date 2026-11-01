/** Abre pagos mixtos con preferencia tomada del cliente persistido vigente. */
// services/pago-modal.service.ts
import { firstValueFrom } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { Cliente } from '@dbTabla/clientes.model';
import { FlagsCliente } from '@comun/flags/flags-cliente';
import { Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { PagoModalComponent } from './pago.component';
import { ResultadoPago, facturaPago } from '../../modal/pago/pago.model'
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service'

@Injectable({
  providedIn: 'root'
})
export class PagoModalService {

  constructor(
    private _dialog: MatDialog,
    private db: NgxIndexedDBService,
    private _alertService: DipsAlertaService
  ) { }

  /** Prioriza crédito solo para clientes activos, habilitados y sin bloqueo. */
  async abrirModal(montoTotal: number, clienteId?: string): Promise<ResultadoPago> {


    // 🔒 Validación: Si el monto es 0 o negativo, no abrir modal
    if (!montoTotal || montoTotal <= 0) {
      this._alertService.info('El comprobante debe tener monto mayor a 0', 'Error', 4000);
      return Promise.resolve({
        pagos: [],
        montoTotal: 0,
        cancelado: true
      });
    }

    const cliente = clienteId ? await firstValueFrom(this.db.getByKey<Cliente>('clientes', clienteId)) : undefined;
    const preferirCtaCte = !!cliente && cliente.activo && !!(cliente.datos & FlagsCliente.CtaCte) && !(cliente.datos & FlagsCliente.CtaCteBloqueada);
    const dialogRef: MatDialogRef<PagoModalComponent, ResultadoPago | undefined> = this._dialog.open(PagoModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: {
        montoTotal: montoTotal,
        preferirCtaCte
      }
    });

    return new Promise((resolve) => {
      dialogRef.afterClosed().subscribe((pagosResult: ResultadoPago | undefined) => {


        if (pagosResult !== undefined) {


          // Se recibieron pagos válidos
          const montoTotalPagos = this.calcularMontoTotal(pagosResult.pagos);
          resolve({
            pagos: pagosResult.pagos,
            montoTotal: montoTotalPagos,
            cancelado: false
          });
        } else {
          // Modal cerrado sin pagos válidos o cancelado
          resolve({
            pagos: [],
            montoTotal: 0,
            cancelado: true
          });
        }
      });
    });
  }

  /** Suma las líneas aceptadas por el modal. */
  private calcularMontoTotal(pagos: facturaPago[]): number {
    return pagos.reduce((total, pago) => {
      return total + pago.monto;
    }, 0);
  }
}