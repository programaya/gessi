/** Estado de consulta compartido por las pestañas de Cta. Cte. Se provee en el
 * padre, lee datos locales y conserva selección/filtros sin escribir ni conciliar saldos.
 */
import { Injectable, computed, inject, isDevMode, signal } from '@angular/core';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { firstValueFrom } from 'rxjs';
import { Cliente } from '../DBase/Modelos/clientes.model';
import { CtaCteMovimientoHistorico } from '../DBase/Modelos/ctacte-historico.model';
import { FlagsCliente } from '../common/flags/flags-cliente';

export type EstadoCuenta = 'bloqueada' | 'inactivo' | 'excedida' | 'favor' | 'deuda' | 'saldada' | 'desconocido';
export const ESTADOS_CUENTA: { valor: EstadoCuenta; texto: string }[] = [
    { valor: 'deuda', texto: 'Con deuda' }, { valor: 'saldada', texto: 'Sin saldo' },
    { valor: 'favor', texto: 'Crédito a favor' }, { valor: 'bloqueada', texto: 'Bloqueada' },
    { valor: 'excedida', texto: 'Excede límite' }, { valor: 'inactivo', texto: 'Cliente inactivo' },
    { valor: 'desconocido', texto: 'Saldo sin informar' }
];

/** Estados comerciales calculables sin inventar fechas de mora ni imputaciones. */
export function estadoCuenta(cliente: Cliente): EstadoCuenta {
    if (!cliente.activo) return 'inactivo';
    if (cliente.datos & FlagsCliente.CtaCteBloqueada) return 'bloqueada';
    if (!Number.isFinite(cliente.saldo)) return 'desconocido';
    if (cliente.limiteCredito > 0 && cliente.saldo > cliente.limiteCredito) return 'excedida';
    if (cliente.saldo < 0) return 'favor';
    return cliente.saldo > 0 ? 'deuda' : 'saldada';
}

@Injectable()
export class CtacteClienteService {
    private readonly db = inject(NgxIndexedDBService);
    readonly clientes = signal<Cliente[]>([]);
    readonly historico = signal<CtaCteMovimientoHistorico[]>([]);
    readonly seleccionadoId = signal<string | null>(null);
    readonly cargando = signal(false);
    readonly error = signal('');
    readonly busqueda = signal('');
    readonly filtroEstado = signal('todos');
    readonly filtroSaldo = signal('todos');
    readonly tab = signal(0);
    readonly cuentas = computed(() => this.clientes().filter(c => !!(c.datos & FlagsCliente.CtaCte)));
    readonly seleccionado = computed(() => this.cuentas().find(c => c.id === this.seleccionadoId()) ?? null);
    readonly filtrados = computed(() => {
        const texto = this.busqueda().trim().toLocaleLowerCase('es-AR');
        return this.cuentas().filter(c =>
            (!texto || [c.id, c.nombre, c.empresa, c.nombres, c.apellido, c.cuit].some(v => String(v ?? '').toLocaleLowerCase('es-AR').includes(texto))) &&
            (this.filtroEstado() === 'todos' || estadoCuenta(c) === this.filtroEstado()) &&
            (this.filtroSaldo() === 'todos' || (Number.isFinite(c.saldo) &&
                (this.filtroSaldo() === 'deudor' ? c.saldo > 0 : this.filtroSaldo() === 'favor' ? c.saldo < 0 : c.saldo === 0)))
        ).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    });
    readonly movimientos = computed(() => this.historico().filter(m => m.clienteId === this.seleccionadoId())
        .sort((a, b) => b.fecha.localeCompare(a.fecha) || a.id.localeCompare(b.id)));
    readonly deuda = computed(() => this.cuentas().reduce((s, c) => s + (Number.isFinite(c.saldo) ? Math.max(0, Math.round(c.saldo * 100)) : 0), 0) / 100);
    readonly favor = computed(() => this.cuentas().reduce((s, c) => s + (Number.isFinite(c.saldo) ? Math.max(0, -Math.round(c.saldo * 100)) : 0), 0) / 100);
    readonly desconocidos = computed(() => this.cuentas().filter(c => !Number.isFinite(c.saldo)).length);

    /** Carga un snapshot de consulta. Un fallo mantiene el error visible y no se
     * transforma en una cartera vacía exitosa; no inicializa saldos históricos.
     */
    async cargar(): Promise<void> {
        if (this.cargando()) return;
        this.cargando.set(true);
        this.error.set('');
        try {
            const [clientes, historico] = await Promise.all([
                firstValueFrom(this.db.getAll<Cliente>('clientes')),
                firstValueFrom(this.db.getAll<CtaCteMovimientoHistorico>('ctacte_movimientos'))
            ]);
            this.clientes.set(clientes);
            this.historico.set(historico);
            if (isDevMode()) console.debug('[GESSI][CTACTE] Pantallas de consulta cargadas');
        } catch {
            this.error.set('No se pudo actualizar la cuenta corriente. Reintentá la carga.');
            console.error('[GESSI][CTACTE] Falló la lectura de las pantallas de consulta');
        } finally { this.cargando.set(false); }
    }

    /** Cambia al detalle conservando los filtros de la cartera en esta instancia. */
    abrirCliente(id: string): void { this.seleccionadoId.set(id); this.tab.set(1); }
    /** Presenta el nombre del estado comercial sin mezclarlo con el estado de factura. */
    estadoTexto(cliente: Cliente): string { return ESTADOS_CUENTA.find(e => e.valor === estadoCuenta(cliente))!.texto; }
    /** Expone saldo ausente como desconocido, nunca como cero. */
    saldoValido(cliente: Cliente): boolean { return Number.isFinite(cliente.saldo); }
}
