/** Guarda nuevas facturas y su deuda en una transacción local. Conserva el saldo
 * inicial e impide reaplicar un ID existente. No reconstruye deuda histórica.
 */
import { Injectable, inject, isDevMode } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { environment } from '@envs/environment';
import { CtaCte } from '../Modelos/ctacte.model';
import { Cliente } from '../Modelos/clientes.model';
import { Factura } from '../Modelos/factura.model';
import { SyncService } from '../sync/sync.service';
import { FlagsCliente } from '../../common/flags/flags-cliente';

/** Reconoce el identificador del modal y las variantes históricas de Cta. Cte. */
export function esPagoCtaCte(tipo: string): boolean {
    return ['cta_cte', 'ctacte', 'cuenta corriente', 'cuenta_corriente'].includes(String(tipo).toLowerCase());
}

/** Convierte a centavos y rechaza importes corruptos en lugar de ocultarlos. */
export function centavos(importe: number): number {
    if (!Number.isFinite(importe) || !Number.isSafeInteger(Math.round(importe * 100))) {
        throw new Error('Importe inválido para cuenta corriente.');
    }
    return Math.round(importe * 100);
}

/** Valida únicamente deuda comercial nueva; cero en límite significa ilimitado. */
export function validarCredito(cliente: Cliente, importe: number): void {
    if (importe <= 0) return;
    if (!cliente.activo || !(cliente.datos & FlagsCliente.CtaCte) || (cliente.datos & FlagsCliente.CtaCteBloqueada)) {
        throw new Error('El cliente no está habilitado para nuevas compras a cuenta corriente.');
    }
    const saldo = centavos(cliente.saldo);
    const limite = centavos(cliente.limiteCredito ?? 0);
    if (limite < 0) throw new Error('Límite de crédito inválido.');
    if (limite > 0 && saldo + importe > limite) throw new Error('La compra supera el límite de crédito.');
}

@Injectable({ providedIn: 'root' })
export class FacturaSaldoService {
    private readonly db = inject(NgxIndexedDBService);
    private readonly sync = inject(SyncService);

    /** Comprueba los datos vigentes antes de solicitar la autorización fiscal. */
    async validar(clienteId: string, pagos: Factura['pagos']): Promise<void> {
        const importe = pagos.filter(p => esPagoCtaCte(p.tipo)).reduce((s, p) => s + centavos(p.monto), 0);
        if (importe <= 0) return;
        const cliente = await firstValueFrom(this.db.getByKey<Cliente>('clientes', clienteId));
        if (!cliente) throw new Error('Cliente inexistente para cuenta corriente.');
        validarCredito(cliente, importe);
    }

    /** Registra un cobro y reduce saldo en la misma transacción; bloqueo y límite
     * no impiden cobrar. Relee saldo para proteger pagos concurrentes locales.
     */
    async guardarCobro(pago: CtaCte): Promise<void> {
        await firstValueFrom(this.db.getDatabaseVersion());
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const r = indexedDB.open(environment.DBNombre);
            r.onsuccess = () => resolve(r.result);
            r.onerror = () => reject(new Error('No se pudo abrir la base de cobros.'));
        });
        try {
            await new Promise<void>((resolve, reject) => {
                const tx = db.transaction(['ctacte', 'clientes'], 'readwrite');
                let fallo: Error | undefined;
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(fallo ?? new Error('No se pudo guardar el cobro.'));
                const store = tx.objectStore('clientes');
                const r = store.get(pago.clienteId);
                r.onsuccess = () => {
                    try {
                        const cliente = r.result as Cliente;
                        if (!cliente) throw new Error('Cliente inexistente.');
                        const monto = centavos(pago.monto);
                        const saldo = centavos(cliente.saldo);
                        if (monto <= 0 || monto > saldo) throw new Error('El cobro debe ser positivo y no superar la deuda vigente.');
                        tx.objectStore('ctacte').add(pago);
                        store.put(this.sync.preparaParaSync({ ...cliente, saldo: (saldo - monto) / 100 }));
                    } catch (e) { fallo = e instanceof Error ? e : new Error('Cobro inválido.'); tx.abort(); }
                };
            });
        } finally { db.close(); }
        this.sync.notificarCambio();
    }

    /** Confirma factura y saldo juntos. Una factura fiscal ya autorizada se registra
     * aunque el crédito cambie después de la validación previa: no se pierde su deuda.
     * ID existente se rechaza sin modificar saldo. No altera el esquema IndexedDB.
     */
    async guardar(factura: Factura, aplicarSaldo: boolean): Promise<Factura> {
        await firstValueFrom(this.db.getDatabaseVersion());
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const r = indexedDB.open(environment.DBNombre);
            r.onsuccess = () => resolve(r.result);
            r.onerror = () => reject(new Error('No se pudo abrir la base de facturación.'));
        });
        try {
            await new Promise<void>((resolve, reject) => {
                const tx = db.transaction(['factura', 'clientes'], 'readwrite');
                let fallo: Error | undefined;
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(fallo ?? new Error('No se pudo guardar factura y saldo; no vuelva a emitir el comprobante fiscal.'));
                try {
                    const importe = aplicarSaldo ? factura.pagos.filter(p => esPagoCtaCte(p.tipo))
                        .reduce((s, p) => s + centavos(p.monto), 0) : 0;
                    tx.objectStore('factura').add(factura);
                    if (importe) {
                        const store = tx.objectStore('clientes');
                        const r = store.get(factura.cliente.id);
                        r.onsuccess = () => {
                            try {
                                const cliente = r.result as Cliente;
                                if (!cliente) throw new Error('Cliente inexistente para registrar deuda.');
                                const saldo = centavos(cliente.saldo) + importe;
                                if (!Number.isSafeInteger(saldo)) throw new Error('Saldo fuera de rango.');
                                store.put(this.sync.preparaParaSync({ ...cliente, saldo: saldo / 100 }));
                            } catch (e) { fallo = e instanceof Error ? e : new Error('Saldo inválido.'); tx.abort(); }
                        };
                    }
                } catch (e) { fallo = e instanceof Error ? e : new Error('Factura inválida.'); tx.abort(); }
            });
        } finally { db.close(); }
        if (isDevMode()) console.debug('[GESSI][CTACTE] Factura y saldo confirmados localmente');
        this.sync.notificarCambio();
        return factura;
    }
}
