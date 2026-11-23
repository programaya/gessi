/** Resumen de consulta de la cartera actual. Reutiliza el snapshot del padre;
 * no escribe saldos ni deduce vencimientos o series históricas sin conciliación.
 */
import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe, PercentPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FlagsCliente } from '../../common/flags/flags-cliente';
import { CtacteClienteService } from '../ctacte-cliente.service';

@Component({
    selector: 'app-ctacte-dashboard', standalone: true,
    imports: [CurrencyPipe, PercentPipe, MatCardModule, MatIconModule, MatButtonModule],
    templateUrl: './ctacte-dashboard.component.html',
    styleUrl: './ctacte-dashboard.component.scss'
})
export class CtacteDashboardComponent {
    readonly estado = inject(CtacteClienteService);
    readonly deudores = computed(() => this.estado.cuentas().filter(c => Number.isFinite(c.saldo) && c.saldo > 0).length);
    // Son indicadores independientes: un cliente inactivo también puede estar bloqueado o excedido.
    readonly bloqueadas = computed(() => this.estado.cuentas().filter(c => !!(c.datos & FlagsCliente.CtaCteBloqueada)).length);
    readonly excedidas = computed(() => this.estado.cuentas().filter(c => Number.isFinite(c.saldo) && c.limiteCredito > 0 && c.saldo > c.limiteCredito).length);
    readonly composicion = computed(() => {
        const deuda = Math.round(this.estado.deuda() * 100);
        const favor = Math.round(this.estado.favor() * 100);
        const total = deuda + favor;
        return { total, proporcionDeuda: total ? deuda / total : 0, proporcionFavor: total ? favor / total : 0 };
    });
    /** Compara magnitudes positivas de deuda y crédito. No presenta el neto como
     * deuda total ni distribuye importes por mora cuando falta la fecha base.
     */
    readonly gradiente = computed(() => this.composicion().total
        ? `conic-gradient(#e55365 0% ${this.composicion().proporcionDeuda * 100}%, #36a57d ${this.composicion().proporcionDeuda * 100}% 100%)`
        : 'conic-gradient(#e7eaf0 0% 100%)');
}
