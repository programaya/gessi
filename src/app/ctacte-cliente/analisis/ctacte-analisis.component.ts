/** Análisis de consulta: cartera actual y cantidad de movimientos efectivamente
 * registrados. Permite ordenar la tabla de mayores deudores. No infiere mora, antigüedad ni evolución histórica de saldos.
 */
import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, PercentPipe } from '@angular/common';
import { MatSortModule, Sort } from '@angular/material/sort';
import { ordenarConsulta } from '../ctacte-cliente.sort';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CtacteClienteService, ESTADOS_CUENTA, estadoCuenta } from '../ctacte-cliente.service';

@Component({
    selector: 'app-ctacte-analisis', standalone: true,
    imports: [MatSortModule, CurrencyPipe, PercentPipe, FormsModule, MatCardModule, MatFormFieldModule, MatSelectModule, MatButtonModule, MatIconModule],
    templateUrl: './ctacte-analisis.component.html', styleUrl: './ctacte-analisis.component.scss'
})
export class CtacteAnalisisComponent {
    readonly estado = inject(CtacteClienteService);
    readonly meses = signal(6);
    readonly orden = signal<Sort>({ active: 'saldo', direction: 'desc' });
    readonly top = computed(() => this.estado.cuentas().filter(c => Number.isFinite(c.saldo) && c.saldo > 0)
        .sort((a, b) => b.saldo - a.saldo).slice(0, 5));
    // Primero se eligen los cinco mayores: ordenar la tabla no cambia quién integra el ranking.
    readonly topOrdenado = computed(() => ordenarConsulta(this.top(), this.orden(), (c, columna) => {
        switch (columna) {
            case 'puesto': return this.top().indexOf(c) + 1;
            case 'nombre': return c.nombre;
            case 'saldo': case 'porcentaje': return c.saldo;
            default: return null;
        }
    }));
    readonly deudores = computed(() => this.estado.cuentas().filter(c => Number.isFinite(c.saldo) && c.saldo > 0).length);
    readonly colores = ['#5c65e8', '#36a57d', '#45a4d2', '#df6477', '#e1a33b', '#8893a3', '#bbbfc7'];
    readonly distribucion = computed(() => ESTADOS_CUENTA.map((e, i) => ({ ...e,
        cantidad: this.estado.cuentas().filter(c => estadoCuenta(c) === e.valor).length, color: this.colores[i]
    })));
    readonly gradiente = computed(() => {
        const total = this.estado.cuentas().length;
        if (!total) return 'conic-gradient(#e7eaf0 0% 100%)';
        let inicio = 0;
        return 'conic-gradient(' + this.distribucion().map(e => {
            const fin = inicio + e.cantidad / total * 100;
            const segmento = `${e.color} ${inicio}% ${fin}%`;
            inicio = fin;
            return segmento;
        }).join(',') + ')';
    });
    readonly actividad = computed(() => {
        const hoy = new Date();
        const ids = new Set(this.estado.cuentas().map(c => c.id));
        return Array.from({ length: this.meses() }, (_, i) => {
            const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - this.meses() + 1 + i, 1);
            const fin = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 1);
            const movimientos = this.estado.historico().filter(m => ids.has(m.clienteId) && new Date(m.fecha) >= fecha && new Date(m.fecha) < fin);
            return { etiqueta: fecha.toLocaleDateString('es-AR', { month: 'short', year: '2-digit' }),
                facturas: movimientos.filter(m => m.tipo === 'factura').length,
                cobros: movimientos.filter(m => m.tipo === 'cobro').length };
        });
    });
    readonly maxActividad = computed(() => Math.max(1, ...this.actividad().map(m => Math.max(m.facturas, m.cobros))));
    readonly tieneActividad = computed(() => this.actividad().some(m => m.facturas || m.cobros));
}
