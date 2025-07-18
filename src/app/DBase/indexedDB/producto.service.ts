import { Injectable } from '@angular/core';
import { Observable, catchError, defer, from, throwError } from 'rxjs'; // Asegúrate de importar 'from' si usas Promise.from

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
  ) {}

  // Usando el tipo genérico <Producto> en getAll()
  getAllProductos(): Observable<Producto[]> {
    return from(this._dbService.getAll<Producto>('productos')); // <-- ¡Aquí la clave!
  }

  // Usando el tipo genérico <Producto> en getByKey()
  getProductoById(id: string): Observable<Producto> {
    // El método getByKey ya debería devolver un Observable<Producto> o Observable<undefined> si se tipa correctamente.
    // Usamos 'from' para convertir la promesa interna a un Observable y luego .toPromise() para volver a promesa.
    return from(this._dbService.getByKey<Producto>('productos', id))

  }

  // Usando el tipo genérico <Producto> en getAllByIndex()
  getProductosByTitulo(titulo: string): Observable<Producto[]> {
    // IDBKeyRange.only es necesario para la búsqueda exacta por índice
    return from(this._dbService.getAllByIndex<Producto>('productos', 'tituloIndex', IDBKeyRange.only(titulo)));
  }

  // Ejemplo de cómo los métodos add/update también se benefician del genérico
  async updateProducto(producto: Producto): Promise<any> {
      return await this._dbService.update<Producto>('productos', producto);
  }

  async addProducto(producto: Producto): Promise<any> {
    console.log("add", producto    )
    const res = await this._dbService.add<Producto>('productos', producto)
    console.log("respuesta", res)
  }

  // Guarda o actualiza un producto (marca como pendiente)
  // salvaProducto(producto: Producto): Observable<any> {

  //   const nuevo = !producto.id

  //   const updatedProducto = this._syncService.preparaParaSync(producto)

  //   if (nuevo) { 
  //     updatedProducto.id = this._syncService.generaId()
  //     return from(this.addProducto(updatedProducto))
  //   } else {
  //     return from(this.updateProducto(updatedProducto))
  //   }

  //   // console.log("salva producto", updatedProducto)
    
  //   // return defer(() => {
  //   //   return (nuevo)
  //   //   ? from(this.addProducto(updatedProducto))
  //   //   : from(this.updateProducto(updatedProducto))
  //   // });
  // }
  salvaProducto(producto: Producto): Observable<any> {
    const nuevo = !producto.id;
    const updatedProducto = this._syncService.preparaParaSync(producto);

    if (nuevo) {
//      updatedProducto.id = this._syncService.generaId();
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

// import { Injectable } from '@angular/core';
// import { ImprovedSyncService } from '../sync/improved-sync.service';
// import { Product } from '../../models/product.model';

// @Injectable({
//   providedIn: 'root'
// })
// export class ProductSyncService {
//   private collectionName = 'products';

//   constructor(private syncService: ImprovedSyncService) {}

//   // Obtiene todos los productos locales
//   getAllProducts(): Observable<Product[]> {
//     return this.syncService.dbService.getAll(this.collectionName);
//   }

//   // Obtiene un producto por ID
//   getProductById(id: string): Observable<Product | undefined> {
//     return this.syncService.dbService.getById(this.collectionName, id);
//   }

//   // Guarda o actualiza un producto (marca como pendiente)
//   saveProduct(product: Product): Observable<void> {
//     const now = new Date().toISOString();
//     const isUpdate = !!product.id;

//     const updatedProduct: Product = {
//       ...product,
//       updatedAt: now,
//       _pendingSync: true,
//       _localVersion: isUpdate ? (product._localVersion || 0) + 1 : 1,
//       _deviceId: this.syncService['_deviceId'],
//       _branchId: this.syncService['_branchId']
//     };

//     if (!isUpdate) {
//       updatedProduct.createdAt = now;
//     }

//     return defer(() => {
//       return product.id
//         ? this.syncService.dbService.update(this.collectionName, updatedProduct)
//         : this.syncService.dbService.insert(this.collectionName, updatedProduct);
//     });
//   }

//   // Sincroniza productos con Firestore
//   syncProducts(): Observable<any> {
//     return this.syncService.performFullSync(this.collectionName);
//   }

//   // Obtiene estadísticas de sincronización
//   getSyncStats() {
//     return this.syncService.getSyncStats(this.collectionName);
//   }
// }






















///////////////////////////////////////////////////////////////////////

// import { Injectable, ApplicationConfig, Inject, InjectionToken } from '@angular/core';
// import { NgxIndexedDBService, DBConfig, provideIndexedDb } from 'ngx-indexed-db';

// import { dbConfig, SERVER_INDEXED_DB } from '@dbIx/indexeddb.esquema';

// //Tabla
// import { Producto } from '@dbIx/stock/stock.model'
// import { Observable } from 'rxjs';


// export const appConfig: ApplicationConfig = {
//   providers: [
//     provideIndexedDb(dbConfig)
//   ]
// }

// @Injectable({
//   providedIn: 'root',
// })

// export class ProductoIndexedDbService {
//   constructor(@Inject(NgxIndexedDBService) private dbService: NgxIndexedDBService) { }

//   // Añadir o actualizar 
//   async updateProducto(dato: any) {
//     // Si no tiene ID, lo generamos (ej. con un UUID o ID de Firestore temporal)
//     if (!dato.id) {
//         dato.id = 'temp-id-' + Math.random().toString(36).substr(2, 9); // Ejemplo simple, usar un UUID real o Firestore ID
//     }
//     await this.dbService.update('productos', dato); // update también añade si no existe
//     return dato;
//   }

//   // Buscar producto por ID (usa el keyPath, muy eficiente)
//   getProductoById(id: string): Promise<Producto | undefined> {
//     return this.dbService.getByKey<Producto>('productos', id).toPromise();
//   }

//   // Buscar producto por SKU (usa el índice 'skuIndex', eficiente)
//   // async getProductoBySku(sku: string) {
//   //   // getAllByIndex devuelve un array, aunque esperamos solo uno por ser 'unique: true'
//   //   return await this.dbService.getAllByIndex<Producto>('productos', 'skuIndex', IDBKeyRange.only(sku))
//   //     .toPromise()
//   //     .then(productos => productos && productos.length > 0 ? productos[0] : undefined);
//   // }

//   // Buscar productos por Título (usa el índice 'tituloIndex', eficiente)
//   async getProductosByTitulo(titulo: string) {
//     return await this.dbService.getAllByIndex<Producto>('productos', 'tituloIndex', IDBKeyRange.only(titulo))
//   }

//   // Obtener todos los productos (menos eficiente para grandes volúmenes)
//   async getAllProductos(): Promise<any[]> {
//     return await this.dbService.getAll<Producto>('productos')
//   }

//   // Eliminar producto por ID
//   async deleteProducto(id: any) {
//     return await this.dbService.delete('productos', id)
//   }
// }

