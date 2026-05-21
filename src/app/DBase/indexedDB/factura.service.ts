// app/DBase/servicios/cliente.service.ts
import { Injectable } from '@angular/core';
import { Observable, catchError, from, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

// DB
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// Modelo
import { Factura } from '@dbTabla/factura.model'

@Injectable({
    providedIn: 'root'
})
export class FacturaService {

    constructor(
        private _dbService: NgxIndexedDBService,
        private _syncService: SyncService
    ) { }

    // Usando el tipo genérico <Factura> en getAll()
    getAllFacturas(): Observable<Factura[]> {
        return from(this._dbService.getAll<Factura>('facturas'));
    }

    //Usando el tipo genérico <Factura> en getByKey()
    getFacturaById(id: string): Observable<Factura> {
        return from(this._dbService.getByKey<Factura>('facturas', id));
    }

    // Nuevo método: Buscar factura por numero
    getFacturaByNumero(numero: number): Observable<Factura | undefined> {
        return from(this._dbService.getAllByIndex<Factura>('facturas', 'numeroIndex', IDBKeyRange.only(numero)))
            .pipe(
                map(result => result && result.length > 0 ? result[0] : undefined)
            );
    }

    // Nuevo método: Buscar factura por CUIT
    getFacturaByCuit(cuit: string): Observable<Factura | undefined> {
        return from(this._dbService.getAllByIndex<Factura>('facturas', 'cuitIndex', IDBKeyRange.only(cuit)))
            .pipe(
                map(result => result && result.length > 0 ? result[0] : undefined)
            );
    }

    // Usando el tipo genérico <Factura> en getAllByIndex() para nombre
    getFacturaByNombre(nombre: string): Observable<Factura[]> {
        return from(this._dbService.getAllByIndex<Factura>('facturas', 'nombreIndex', IDBKeyRange.only(nombre)));
    }

    // Usando el tipo genérico <Factura> en getAllByIndex() para fecha
    getFacturaByFecha(fecha: Date): Observable<Factura[]> {
        return from(this._dbService.getAllByIndex<Factura>('facturas', 'fechaIndex', IDBKeyRange.only(fecha)));
    }

    // Ejemplo de cómo los métodos add/update también se benefician del genérico
    async updateFactura(factura: Factura): Promise<any> {
        return await this._dbService.update<Factura>('facturas', factura);
    }

    async addFactura(factura: Factura): Promise<any> {
        console.log("add", factura);
        const res = await this._dbService.add<Factura>('facturas', factura);
        console.log("respuesta", res);
    }

    salvaFactura(factura: Factura): Observable<any> {
        const nuevo = !factura.id;
        const updatedFactura = this._syncService.preparaParaSync(factura);

        if (nuevo) {
            // updatedCliente.id = this._syncService.generaId();
        }

        return from(
            nuevo
                ? this.addFactura(updatedFactura)
                : this.updateFactura(updatedFactura)
        ).pipe(
            catchError(err => {
                console.error('Error al guardar en IndexedDB:', err);
                return throwError(() => err);
            })
        );
    }
}