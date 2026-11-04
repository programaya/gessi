/** Detalle de consulta de un cliente. Filtra el histórico nuevo sin reconstruirlo
 * desde facturas ni modificar saldos; conserva sus filtros al cambiar de pestaña.
 */
import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CtaCteMovimientoHistorico } from '../../DBase/Modelos/ctacte-historico.model';
import { CtacteClienteService, estadoCuenta } from '../ctacte-cliente.service';
import { exportarCsv } from '../ctacte-cliente.export';

@Component({
    selector: 'app-ctacte-movimientos', standalone: true,
    imports: [CurrencyPipe, DatePipe, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
        MatTabsModule, MatButtonModule, MatIconModule, MatTooltipModule],
    templateUrl: './ctacte-movimientos.component.html', styleUrl: './ctacte-movimientos.component.scss'
})
export class CtacteMovimientosComponent {
    readonly estado = inject(CtacteClienteService);
    readonly clasificar = estadoCuenta;
    readonly texto = signal('');
    readonly tipo = signal('todos');
    readonly desde = signal('');
    readonly hasta = signal('');
    readonly detalle = signal<CtaCteMovimientoHistorico | null>(null);
    readonly fechaInvalida = computed(() => !!this.desde() && !!this.hasta() && this.desde() > this.hasta());
    readonly filas = computed(() => {
        if (this.fechaInvalida()) return [];
        const texto = this.texto().trim().toLocaleLowerCase('es-AR');
        const desde = this.desde() ? new Date(this.desde() + 'T00:00:00').getTime() : -Infinity;
        const hasta = this.hasta() ? new Date(this.hasta() + 'T23:59:59.999').getTime() : Infinity;
        return this.estado.movimientos().filter(m => {
            const fecha = new Date(m.fecha).getTime();
            return (this.tipo() === 'todos' || m.tipo === this.tipo()) && fecha >= desde && fecha <= hasta &&
                (!texto || [m.concepto, m.origenId, m.id].some(v => v.toLocaleLowerCase('es-AR').includes(texto)));
        });
    });
    readonly totales = computed(() => this.estado.movimientos().reduce((t, m) => ({
        debe: t.debe + m.debeCentavos, haber: t.haber + m.haberCentavos,
        facturas: t.facturas + (m.tipo === 'factura' ? 1 : 0), cobros: t.cobros + (m.tipo === 'cobro' ? 1 : 0)
    }), { debe: 0, haber: 0, facturas: 0, cobros: 0 }));
    /** Distingue estado financiero de factura de un cobro que no tiene deuda propia. */
    estadoMovimiento(m: CtaCteMovimientoHistorico): string {
        return m.tipo === 'factura' ? ({ adeudada: 'Adeudada', pago_parcial: 'Pago parcial', saldada: 'Saldada' })[m.estado] : 'Registrado';
    }
    /** Exporta únicamente los movimientos que pasan los filtros visibles. */
    exportar(): void {
        exportarCsv('movimientos-cuenta-corriente.csv', ['Fecha', 'Origen', 'Tipo', 'Concepto', 'Debe', 'Haber', 'Saldo', 'Estado'],
            this.filas().map(m => [m.fecha, m.origenId, m.tipo, m.concepto, m.debeCentavos / 100,
                m.haberCentavos / 100, m.saldoPosteriorCentavos / 100, this.estadoMovimiento(m)]));
    }
}
