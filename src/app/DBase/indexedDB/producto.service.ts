// app/DBase/servicios/producto.service.ts
import { Injectable } from '@angular/core';
import { Observable, catchError, defer, from, throwError, of } from 'rxjs';
import { map } from 'rxjs/operators';

// DB
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// Modelo
import { Producto } from '@dbTabla/producto.model'

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  constructor(
    private _dbService: NgxIndexedDBService,
    private _syncService: SyncService
  ) { }

  // Usando el tipo genérico <Producto> en getAll()
  getAllProductos(): Observable<Producto[]> {
    return from(this._dbService.getAll<Producto>('productos'));
  }

  // Usando el tipo genérico <Producto> en getByKey()
  getProductoById(id: string): Observable<Producto> {
    return from(this._dbService.getByKey<Producto>('productos', id));
  }

  // Nuevo método: Buscar producto por SKU
  getProductoBySku(sku: string): Observable<Producto | undefined> {
    return from(this._dbService.getAllByIndex<Producto>('productos', 'skuIndex', IDBKeyRange.only(sku)))
      .pipe(
        map(result => result && result.length > 0 ? result[0] : undefined)
      );
  }

  // Nuevo método: Buscar producto por EAN
  getProductoByEan(ean: string): Observable<Producto | undefined> {
    return from(this._dbService.getAllByIndex<Producto>('productos', 'eanIndex', IDBKeyRange.only(ean)))
      .pipe(
        map(result => result && result.length > 0 ? result[0] : undefined)
      );
  }

  // Usando el tipo genérico <Producto> en getAllByIndex() para título
  getProductosByTitulo(titulo: string): Observable<Producto[]> {
    return from(this._dbService.getAllByIndex<Producto>('productos', 'nombreIndex', IDBKeyRange.only(titulo)));
  }

  // Ejemplo de cómo los métodos add/update también se benefician del genérico
  async updateProducto(producto: Producto): Promise<any> {
    return await this._dbService.update<Producto>('productos', producto);
  }

  async addProducto(producto: Producto): Promise<any> {
    console.log("add", producto);
    const res = await this._dbService.add<Producto>('productos', producto);
    console.log("respuesta", res);
  }

  salvaProducto(producto: Producto): Observable<any> {
    const nuevo = !producto.id;
    const updatedProducto = this._syncService.preparaParaSync(producto);

    if (nuevo) {
      // updatedProducto.id = this._syncService.generaId();
    }

    return from(
      nuevo
        ? this.addProducto(updatedProducto)
        : this.updateProducto(updatedProducto)
    ).pipe(
      catchError(err => {
        console.error('Error al guardar en IndexedDB:', err);
        return throwError(() => err);
      })
    );
  }
}