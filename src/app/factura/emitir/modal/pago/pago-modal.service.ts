// services/pago-modal.service.ts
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
    private _alertService: DipsAlertaService
  ) { }

  async abrirModal(montoTotal: number): Promise<ResultadoPago> {


    // 🔒 Validación: Si el monto es 0 o negativo, no abrir modal
    if (!montoTotal || montoTotal <= 0) {
      this._alertService.info('El comprobante debe tener monto mayor a 0', 'Error', 4000);
      return Promise.resolve({
        pagos: [],
        montoTotal: 0,
        cancelado: true
      });
    }

    const dialogRef: MatDialogRef<PagoModalComponent, ResultadoPago | undefined> = this._dialog.open(PagoModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: {
        montoTotal: montoTotal
      }
    });

    return new Promise((resolve) => {
      dialogRef.afterClosed().subscribe((pagosResult: ResultadoPago | undefined) => {
        console.log('Modal de pago cerrado. Resultado:', pagosResult);

        if (pagosResult !== undefined) {
          console.log('Pagos recibidos:', pagosResult);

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

  private calcularMontoTotal(pagos: facturaPago[]): number {
    return pagos.reduce((total, pago) => {
      return total + pago.monto;
    }, 0);
  }
}