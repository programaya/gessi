// src/app/facturas/services/producto-cache.service.ts
import { Injectable } from '@angular/core';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { Producto } from '@dbTabla/producto.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductoCacheService {
    constructor(private db: NgxIndexedDBService) { }

    getAll(): Observable<Producto[]> {
        return this.db.getAll<Producto>('productos');
    }
}