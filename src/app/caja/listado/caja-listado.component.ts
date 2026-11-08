/**
 * Responsabilidad: implementación de caja-listado.component dentro de src/app/caja/listado.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { ArqueosListComponent } from './arqueos-list/arqueos-list.component';
import { GraficoCajaComponent } from './grafico-caja/grafico-caja.component';
import { BotonCajaComponent } from './boton/boton-caja.component';
import { TotalEfectivoComponent } from './total-efectivo/total-efectivo.component';
import { TotalGastosComponent } from './total-gastos/total-gastos.component';
import { TotalVentasComponent } from './total-ventas/total-ventas.component';

import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { Caja } from '@dbTabla/caja.model';
import { firstValueFrom } from 'rxjs';
import { CajaGestorService } from './service/gestor-caja.service';

// Tour
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';


@Component({
    selector: 'app-caja-listado',
    imports: [
        GraficoCajaComponent, BotonCajaComponent, ArqueosListComponent,
        TotalEfectivoComponent, TotalGastosComponent, TotalVentasComponent,
        NgxWebTourModule
    ],
    templateUrl: './caja-listado.component.html',
    styleUrls: ['./caja-listado.component.scss']
})
export class CajaListadoComponent implements OnInit {

    #dbService = inject(NgxIndexedDBService);
    #usuarioService = inject(DipsUsuarioService);
    #cajaGestor = inject(CajaGestorService);

    cuentaDatos: any;
    puntoVenta: any;

    cajaIdActual = toSignal(this.#cajaGestor.cajaIdActual$, { initialValue: 'todoCerrado' });
    cajaData = signal<Caja | null>(null);

    totalGastos = computed(() => {
        const caja = this.cajaData();
        if (!caja || !caja.gastos || caja.gastos.length === 0) return 0;
        return caja.gastos.reduce((acumulado, gasto) => acumulado + (gasto.monto || 0), 0);
    });

    totalVentas = computed(() => {
        const caja = this.cajaData();
        if (!caja) return 0;

        const ventas = caja.totales.efectivo +
            caja.totales.debito +
            caja.totales.credito +
            caja.totales.transferencia +
            caja.totales.cheque +
            caja.totales.ctacte +
            caja.totales.movimientos +
            caja.totales.billetera;
        return ventas;
    });

    totalEfectivo = computed(() => {
        const caja = this.cajaData();
        if (!caja) return 0;

        const efectivo = caja.totales.efectivo +
            caja.montoInicial +
            this.totalGastos()
        return efectivo;
    });

    ngOnInit() {
        this.#usuarioService.cuenta$.subscribe((cuenta) => {
            if (cuenta) {
                this.cuentaDatos = cuenta;
                this.puntoVenta = this.#usuarioService.getPuntoVentaActual;
                this.#cajaGestor.notificarCambioEnCaja();
            }
        });

        this.#cajaGestor.cajaIdActual$.subscribe(id => {
            if (id && id !== 'todoCerrado') {
                this.cargarDatosDeCaja(id);
            } else {
                this.cajaData.set(null);
            }

        });
    }

    private async cargarDatosDeCaja(id: string) {
        try {
            const caja = await firstValueFrom(this.#dbService.getByKey('caja', id));
            this.cajaData.set(caja as Caja);
        } catch (error) {
            this.cajaData.set(null);
        }
    }

    refrescarEstadoCaja() {
        this.#cajaGestor.notificarCambioEnCaja();
    }
}

