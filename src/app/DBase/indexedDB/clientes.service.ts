/** GESSI-DEV-001: acceso IndexedDB de Clientes. El guardado de formulario
 * relee y combina campos en una transacción local para preservar saldo concurrente.
 * La reconciliación entre dispositivos continúa siendo responsabilidad de SyncService.
 */
// app/DBase/servicios/cliente.service.ts
import { Injectable, isDevMode } from '@angular/core';
import { Observable, catchError, from, throwError } from 'rxjs';
import { map } from 'rxjs/operators';
import { firstValueFrom } from 'rxjs';
import { environment } from '@envs/environment';

// DB
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// Modelo
import { Cliente } from '@dbTabla/clientes.model'

@Injectable({
    providedIn: 'root'
})
export class ClienteService {

    constructor(
        private _dbService: NgxIndexedDBService,
        private _syncService: SyncService
    ) { }

    /** Abre un cliente para editar y migra únicamente la ausencia de saldo.
     * Relee y escribe en la misma transacción para no pisar un saldo concurrente.
     * La migración se confirma al abrir, aunque luego el operario no guarde el formulario.
     * No cambia esquema ni convierte valores inválidos en cero; notifica sync solo si migra.
     */
    async abrirClienteParaEdicion(id: string): Promise<Cliente> {
        await firstValueFrom(this._dbService.getDatabaseVersion());
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const request = indexedDB.open(environment.DBNombre);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(new Error('No se pudo abrir la base de clientes.'));
        });
        let migrado = false;
        let resultado!: Cliente;
        try {
            await new Promise<void>((resolve, reject) => {
                const tx = db.transaction('clientes', 'readwrite');
                const store = tx.objectStore('clientes');
                let fallo: Error | undefined;
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(fallo ?? new Error('No se pudo inicializar el saldo del cliente.'));
                const request = store.get(id);
                request.onsuccess = () => {
                    try {
                        const vigente = request.result as Cliente | undefined;
                        if (!vigente) throw new Error('Cliente no encontrado.');
                        resultado = inicializarSaldoAusente(vigente);
                        migrado = resultado !== vigente;
                        if (migrado) {
                            resultado = this._syncService.preparaParaSync(resultado);
                            store.put(resultado);
                        }
                    } catch (error) {
                        fallo = error instanceof Error ? error : new Error('Saldo de cliente inválido.');
                        tx.abort();
                    }
                };
            });
        } finally { db.close(); }
        if (migrado) {
            if (isDevMode()) console.debug('[GESSI][CLIENTES] Saldo histórico inicializado en cero');
            this._syncService.notificarCambio();
        }
        return resultado;
    }

    /** Guarda alta/edición sin cambiar esquema ni saldo de registros existentes.
     * La función componer es síncrona: valida sobre el registro vigente dentro de
     * la misma transacción readwrite. El índice único de CUIT protege duplicados.
     * Solo notifica sincronización después de confirmar la transacción.
     */
    async guardarFormulario(cliente: Cliente, nuevo: boolean, componer: (vigente: Cliente) => Cliente): Promise<void> {
        await firstValueFrom(this._dbService.getDatabaseVersion());
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const request = indexedDB.open(environment.DBNombre);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(new Error('No se pudo abrir la base de clientes.'));
        });
        try {
            await new Promise<void>((resolve, reject) => {
                const tx = db.transaction('clientes', 'readwrite');
                const store = tx.objectStore('clientes');
                let fallo: Error | undefined;
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(fallo ?? new Error(tx.error?.name === 'ConstraintError'
                    ? 'CUIT ya existe.' : 'No se pudo guardar el cliente.'));
                const guardar = (vigente: Cliente) => {
                    try {
                        const combinado = componer(vigente);
                        const preparado = this._syncService.preparaParaSync(combinado);
                        if (nuevo) store.add(preparado); else store.put(preparado);
                    } catch (error) {
                        fallo = error instanceof Error ? error : new Error('Datos de cliente inválidos.');
                        tx.abort();
                    }
                };
                if (nuevo) guardar({ ...cliente, saldo: 0 });
                else {
                    const request = store.get(cliente.id);
                    request.onsuccess = () => {
                        if (!request.result) {
                            fallo = new Error('El cliente ya no existe.');
                            tx.abort();
                        } else guardar(request.result as Cliente);
                    };
                }
            });
        } finally { db.close(); }
        this._syncService.notificarCambio();
    }

    // Usando el tipo genérico <Cliente> en getAll()
    /** Lee clientes sin normalizar ni sobrescribir saldos históricos. */
    getAllClientes(): Observable<Cliente[]> {
        return from(this._dbService.getAll<Cliente>('clientes'));
    }

    // Usando el tipo genérico <Cliente> en getByKey()
    /** Recupera el registro persistido para edición o consulta. */
    getClienteById(id: string): Observable<Cliente> {
        return from(this._dbService.getByKey<Cliente>('clientes', id));
    }

    // Nuevo método: Buscar cliente por código
    /** Búsqueda heredada; requiere un codigoIndex que no está en el esquema actual. */
    getClienteByCodigo(codigo: string): Observable<Cliente | undefined> {
        return from(this._dbService.getAllByIndex<Cliente>('clientes', 'codigoIndex', IDBKeyRange.only(codigo)))
            .pipe(
                map(result => result && result.length > 0 ? result[0] : undefined)
            );
    }

    // Nuevo método: Buscar cliente por CUIT
    /** Consulta por el índice único de CUIT. */
    getClienteByCuit(cuit: string): Observable<Cliente | undefined> {
        return from(this._dbService.getAllByIndex<Cliente>('clientes', 'cuitIndex', IDBKeyRange.only(cuit)))
            .pipe(
                map(result => result && result.length > 0 ? result[0] : undefined)
            );
    }

    // Usando el tipo genérico <Cliente> en getAllByIndex() para nombre
    /** Busca coincidencias exactas en el índice de nombre. */
    getClientesByNombre(nombre: string): Observable<Cliente[]> {
        return from(this._dbService.getAllByIndex<Cliente>('clientes', 'nombreIndex', IDBKeyRange.only(nombre)));
    }

    // Ejemplo de cómo los métodos add/update también se benefician del genérico
    /** Contrato heredado: devuelve el observable mediante una promesa; no usar para el formulario. */
    async updateCliente(cliente: Cliente): Promise<any> {
        return await this._dbService.update<Cliente>('clientes', cliente);
    }

    /** Alta heredada; el formulario utiliza guardarFormulario para confirmar la transacción. */
    async addCliente(cliente: Cliente): Promise<any> {
        const res = await this._dbService.add<Cliente>('clientes', cliente);
    }

    /** Flujo heredado de sincronización; no ofrece protección transaccional de saldo. */
    salvaCliente(cliente: Cliente): Observable<any> {
        const nuevo = !cliente.id;
        const updatedCliente = this._syncService.preparaParaSync(cliente);

        if (nuevo) {
            // updatedCliente.id = this._syncService.generaId();
        }

        return from(
            nuevo
                ? this.addCliente(updatedCliente)
                : this.updateCliente(updatedCliente)
        ).pipe(
            catchError(err => {
                console.error('Error al guardar en IndexedDB:', err);
                return throwError(() => err);
            })
        );
    }
}

/** Inicializa solo un saldo ausente; conserva exactamente los saldos existentes.
 * Devuelve el mismo objeto si no necesita migración, permitiendo evitar escrituras
 * y notificaciones duplicadas. Un valor presente inválido exige revisión explícita.
 */
export function inicializarSaldoAusente(cliente: Cliente): Cliente {
    if (!Object.prototype.hasOwnProperty.call(cliente, 'saldo') || cliente.saldo === undefined) {
        return { ...cliente, saldo: 0 };
    }
    if (!Number.isFinite(cliente.saldo)) throw new Error('El saldo del cliente contiene un valor inválido.');
    return cliente;
}
