// app/DBase/servicios/cliente.service.ts
import { Injectable } from '@angular/core';
import { Observable, catchError, from, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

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

    // Usando el tipo genérico <Cliente> en getAll()
    getAllClientes(): Observable<Cliente[]> {
        return from(this._dbService.getAll<Cliente>('clientes'));
    }

    // Usando el tipo genérico <Cliente> en getByKey()
    getClienteById(id: string): Observable<Cliente> {
        return from(this._dbService.getByKey<Cliente>('clientes', id));
    }

    // Nuevo método: Buscar cliente por código
    getClienteByCodigo(codigo: string): Observable<Cliente | undefined> {
        return from(this._dbService.getAllByIndex<Cliente>('clientes', 'codigoIndex', IDBKeyRange.only(codigo)))
            .pipe(
                map(result => result && result.length > 0 ? result[0] : undefined)
            );
    }

    // Nuevo método: Buscar cliente por CUIT
    getClienteByCuit(cuit: string): Observable<Cliente | undefined> {
        return from(this._dbService.getAllByIndex<Cliente>('clientes', 'cuitIndex', IDBKeyRange.only(cuit)))
            .pipe(
                map(result => result && result.length > 0 ? result[0] : undefined)
            );
    }

    // Usando el tipo genérico <Cliente> en getAllByIndex() para nombre
    getClientesByNombre(nombre: string): Observable<Cliente[]> {
        return from(this._dbService.getAllByIndex<Cliente>('clientes', 'nombreIndex', IDBKeyRange.only(nombre)));
    }

    // Ejemplo de cómo los métodos add/update también se benefician del genérico
    async updateCliente(cliente: Cliente): Promise<any> {
        return await this._dbService.update<Cliente>('clientes', cliente);
    }

    async addCliente(cliente: Cliente): Promise<any> {
        console.log("add", cliente);
        const res = await this._dbService.add<Cliente>('clientes', cliente);
        console.log("respuesta", res);
    }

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