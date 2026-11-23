/**
 * Responsabilidad: implementación de grafico-caja.component dentro de src/app/caja/listado/grafico-caja.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Component, effect, input, OnDestroy, afterNextRender, Injector, inject, computed } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { ProjectsProgressService } from './grafico-caja.service';
import { Caja } from '@dbTabla/caja.model';

@Component({
    selector: 'app-grafico-caja',
    imports: [MatCardModule, MatMenuModule, MatButtonModule],
    templateUrl: './grafico-caja.component.html',
    styleUrls: ['./grafico-caja.component.scss']
})
export class GraficoCajaComponent implements OnDestroy {

    moneda = input<Caja | null>(null);
    #injector = inject(Injector); // Requerido para inicializar el effect dentro del ciclo de renderizado

    totalVentas = computed(() => {
        const caja = this.moneda();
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

    constructor(private _chartService: ProjectsProgressService) {

        // 1️⃣ Esperamos estrictamente a que el contenedor #grafico-caja-chart exista en el DOM
        afterNextRender(() => {

            // 2️⃣ Una vez que el DOM está listo, activamos el efecto reactivo para escuchar el input
            effect(() => {
                const cajaActual = this.moneda();

                if (cajaActual && cajaActual.totales) {
                    this._chartService.renderTotalesChart(cajaActual.totales, this.totalVentas(), 'grafico-caja-chart');
                } else {
                    this._chartService.renderTotalesChart({}, this.totalVentas(), 'grafico-caja-chart');
                }
            }, { injector: this.#injector });

        });
    }

    ngOnDestroy(): void {
        this._chartService.destroyChart();
    }
}
