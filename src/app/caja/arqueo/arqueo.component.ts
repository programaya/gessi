import { Component, computed, inject, signal } from '@angular/core';
import { TotalRevenueComponent } from './total-revenue/total-revenue.component';

import { DipsUsuarioService } from '@serv/usuario/usuario.service'
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { firstValueFrom } from 'rxjs';
import { Caja, Cajas } from '@dbTabla/caja.model';
import { MatDialogModule } from '@angular/material/dialog';

// Totales
import { TotalEfectivoComponent } from './total-efectivo/total-efectivo.component';
import { TotalDebitoComponent } from './total-debito/total-debito.component';
import { TotalCreditoComponent } from './total-credito/total-credito.component';
import { TotalBilleteraComponent } from './total-billetera/total-billetera.component';
import { TotalChequeComponent } from './total-cheque/total-cheque.component';
import { TotalTransferenciaComponent } from './total-transferencia/total-transferencia.component';
import { TotalCtacteComponent } from './total-ctacte/total-ctacte.component';
import { TotalGastoComponent } from './total-gasto/total-gasto.component';

@Component({
    selector: 'app-arqueo',
    imports: [

        MatDialogModule,
        TotalRevenueComponent,

        // Totales
        TotalEfectivoComponent,
        TotalDebitoComponent,
        TotalCreditoComponent,
        TotalBilleteraComponent,
        TotalChequeComponent,
        TotalTransferenciaComponent,
        TotalCtacteComponent,
        TotalGastoComponent

    ],
    templateUrl: './arqueo.component.html',
    styleUrl: './arqueo.component.scss'
})
export class ArqueoComponent {

    cuentaDatos: any;
    puntoVenta: any;

    cajaIdActual = signal<string | null>(null);

    // 1. Añadimos un signal para mantener el objeto completo de la caja
    cajaData = signal<Caja | null>(null);

    // 2. Definición de la variable reactiva para el total de gastos
    totalGastos = computed(() => {
        const caja = this.cajaData();

        // Si no hay caja o el array de gastos no existe/está vacío, el total es 0
        if (!caja || !caja.gastos || caja.gastos.length === 0) {
            return 0;
        }

        // Sumamos todos los montos de la lista (soporta positivos y negativos)
        return caja.gastos.reduce((acumulado, gasto) => acumulado + (gasto.monto || 0), 0);
    });

    #dbService = inject(NgxIndexedDBService);

    constructor(
        private _usuarioService: DipsUsuarioService,

    ) {
        // Obtener datos de cuenta
        this._usuarioService.cuenta$.subscribe((cuenta) => {
            this.cuentaDatos = cuenta;
            if (cuenta) {
                this.puntoVenta = this._usuarioService.getPuntoVentaActual;

                this.abreCaja().then((cajaId) => {
                    if (cajaId) {
                        console.log(`[Caja] Caja abierta con ID: ${cajaId}`);
                    } else {
                        console.log(`[Caja] No se pudo abrir la caja.`);
                    }
                }).catch((error) => {
                    console.error('[Caja] Error al abrir la caja:', error);
                });

            }
        });
    }

    async abreCaja(): Promise<string | null> {

        try {
            // 1. Buscar la caja existente para el punto de venta
            const resultado = await firstValueFrom(
                this.#dbService.getByIndex('caja', 'puntoVentaIndex', this.puntoVenta)
            );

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
            } else {
                const nuevaCaja = new Cajas();
                nuevaCaja.cerrada = false;
                nuevaCaja.puntoVenta = this.puntoVenta;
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
            }

            // 3. Guardamos el objeto completo de la caja en nuestro signal para los hijos
            this.cajaData.set(caja);

            // 4. Persistir los cambios en la base de datos y devolver el ID como string
            if (esNueva) {
                const { id, ...cajaSinId } = caja as any;

                const idGenerado = await firstValueFrom(
                    this.#dbService.add('caja', cajaSinId)
                );

                // Actualizamos el ID en el objeto de la caja local
                caja.id = idGenerado.id;
                this.cajaIdActual.set(String(idGenerado.id));
                this.cajaData.set({ ...caja });

                return String(idGenerado.id);

            } else {
                await firstValueFrom(this.#dbService.update('caja', caja));
                this.cajaIdActual.set(String(caja.id));
                this.cajaData.set({ ...caja });

                return String(caja.id);
            }

        } catch (error) {
            console.error('[Caja] Error crítico al procesar pagos:', error);
            throw error;
        }
    }

    // Función centralizada para guardar los cambios cuando un hijo modifica un dato
    async guardarCambiosCaja() {
        const cajaActual = this.cajaData();
        if (cajaActual) {
            try {
                await firstValueFrom(this.#dbService.update('caja', cajaActual));
                console.log('[Caja] Base de datos actualizada con los nuevos totales.');
            } catch (error) {
                console.error('[Caja] Error al guardar cambios automáticos:', error);
            }
        }
    }

    actualizarCaja(nuevaCaja: Caja) {
        this.cajaData.set({ ...nuevaCaja });
        this.guardarCambiosCaja();
    }
}



//////////////////////////////////////////////////////////////////////////////////////


// import { Component, model } from '@angular/core';
// import { FormsModule } from '@angular/forms'; // Necesario para usar [(ngModel)]

// @Component({
//   selector: 'app-total-customers',
//   imports: [FormsModule],
//   template: `
//     <div class="card">
//       <label>Efectivo en Caja:</label>
//       <!-- El input modifica directamente el model, notificando al padre al instante -->
//       <input type="number" [(ngModel)]="efectivo" />
//     </div>
//   `
// })
// export class TotalCustomersComponent {
//   // Define un enlace bidireccional automático
//   efectivo = model<number>(0);
// }
