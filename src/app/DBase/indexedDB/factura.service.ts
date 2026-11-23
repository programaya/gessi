/**
 * Responsabilidad: implementación de factura.service dentro de src/app/DBase/indexedDB.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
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
        return from(this._dbService.getAll<Factura>('factura'));
    }

    //Usando el tipo genérico <Factura> en getByKey()
    getFacturaById(id: string): Observable<Factura> {
        return from(this._dbService.getByKey<Factura>('factura', id));
    }

    /**
     * Busca por número cuando identifica un único comprobante local.
     * Al permitir numeraciones por tipo y punto de venta, escoger el primer
     * resultado podría asociar o modificar un comprobante equivocado.
     */
    getFacturaByNumero(numero: number): Observable<Factura | undefined> {
        return from(this._dbService.getAllByIndex<Factura>('factura', 'numeroIndex', IDBKeyRange.only(numero)))
            .pipe(
                map(result => {
                    if (result.length > 1) {
                        throw new Error('El número corresponde a varios comprobantes; indique el tipo y punto de venta.');
                    }
                    return result[0];
                })
            );
    }

    // Nuevo método: Buscar factura por CUIT
    getFacturaByCuit(cuit: string): Observable<Factura | undefined> {
        return from(this._dbService.getAllByIndex<Factura>('factura', 'cuitIndex', IDBKeyRange.only(cuit)))
            .pipe(
                map(result => result && result.length > 0 ? result[0] : undefined)
            );
    }

    // Usando el tipo genérico <Factura> en getAllByIndex() para nombre
    getFacturaByNombre(nombre: string): Observable<Factura[]> {
        return from(this._dbService.getAllByIndex<Factura>('factura', 'nombreIndex', IDBKeyRange.only(nombre)));
    }

    // Usando el tipo genérico <Factura> en getAllByIndex() para fecha
    getFacturaByFecha(fecha: Date): Observable<Factura[]> {
        return from(this._dbService.getAllByIndex<Factura>('factura', 'fechaIndex', IDBKeyRange.only(fecha)));
    }

    // Ejemplo de cómo los métodos add/update también se benefician del genérico
    async updateFactura(factura: Factura): Promise<any> {
        return await this._dbService.update<Factura>('factura', factura);
    }

    async addFactura(factura: Factura): Promise<any> {
        const res = await this._dbService.add<Factura>('factura', factura);
    }

    salvaFactura(factura: Factura): Observable<any> {
        const nuevo = !factura.id;
        const updatedFactura = this._syncService.preparaParaSync(factura);



        return from(
            nuevo
                ? this.addFactura(updatedFactura)
                : this.updateFactura(updatedFactura)
        ).pipe(
            catchError(err => {
                return throwError(() => err);
            })
        );
    }
}
