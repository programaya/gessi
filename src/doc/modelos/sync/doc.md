# 🎯 Objetivo
Entender cómo implementar el servicio ImprovedSyncService en una tabla local como products, y cómo se estructura en Firebase.

## 📦 ¿Qué es SyncItem?
SyncItem es una interfaz que define un elemento sincronizable , es decir, uno que puede estar tanto en tu base de datos local (IndexedDB) como en la remota (Firebase Firestore), con metadatos adicionales para manejar la sincronización.


```ts

export interface SyncItem {
  id: string;                 // ID único del elemento
  [key: string]: any;         // Otros campos dinámicos (ej. name, price, etc.)

  createdAt: string | Timestamp;     // Fecha de creación
  updatedAt: string | Timestamp;     // Última actualización

  _lastSyncedAt?: string;    // Última vez que este item fue sincronizado
  _localVersion: number;     // Número de versión local
  _remoteVersion?: number;   // Número de versión en el servidor
  _deviceId: string;         // Dispositivo que modificó el item
  _pendingSync: boolean;    // Pendiente de subir al servidor
  _deletedLocal?: boolean;  // Marcado como eliminado localmente
  _conflicted?: boolean;     // En conflicto entre local y remoto
  _conflictData?: any;       // Datos del conflicto
  _branchId?: string;        // Identificador de la sucursal
}
````

### ✅ Ejemplo: Producto (Product) extendiendo SyncItem

```ts
export interface Product extends SyncItem {
  name: string;
  price: number;
  stock: number;
}
```
Esto significa que un producto tiene todos los campos necesarios para la sincronización.

## 🧱 ¿Cómo funciona esto en IndexedDB?
Tu dbService debe interactuar con una base de datos local (por ejemplo, usando IndexedDB ) que tenga tablas/stores para cada colección.

Supongamos que tienes un store llamado products.
Estructura de datos local (IndexedDB):
| CAMPO | TIPO | DESCRIPCIÓN |
|---|---|---
|id | string | Clave primaria (ej: 'prod_001')|
|name | string | Nombre del producto|
|price|number|Precio
|stock|number|Stock disponible
|_localVersion|number|Para control de versiones
|_pendingSync|boolean|Si necesita ser subido
|_deletedLocal|boolean|Si fue borrado localmente
|_conflicted|boolean|Si hay conflicto
|_conflictData|object|Detalles del conflicto
|_deviceId|string|ID del dispositivo que lo modificó
|_branchId|string|Sucursal a la que pertenece
|_lastSyncedAt|string|Última sincronización exitosa|

## 🔁 ¿Y en Firebase Firestore?
Firestore también recibe elementos con estos mismos campos para mantener consistencia y poder compararlos durante la sincronización.

Ejemplo de documento en Firestore (branches/branch_001/products/prod_001):

json

```ts
{
  "id": "prod_001",
  "name": "Camiseta",
  "price": 29.99,
  "stock": 50,
  "_deviceId": "device_1234567890",
  "_localVersion": 3,
  "_remoteVersion": 2,
  "_branchId": "branch_001",
  "updatedAt": "2025-04-05T12:00:00Z"
}
```
⚠️ Nota : createdAt, updatedAt, _lastSyncedAt pueden ser Date o Timestamp según el entorno. 

## 💡 ¿Dónde se usa SyncItem?
| UBICACIÓN | USO |
|---|---|
|Firestore|Se envía como objeto JSON con los metadatos de sincronización.
|IndexedDB|Se almacena localmente con los mismos campos para control de cambios.
|Servicio|El servicio ImprovedSyncService trabaja directamente con objetos que implementan esta interfaz.

### 🛠️ Paso a Paso: Implementando SyncItem para una tabla de productos
#### 1. Define tu interfaz

```ts
// product.model.ts
import { SyncItem } from '../services/improved-sync.service';

export interface Product extends SyncItem {
  name: string;
  price: number;
  stock: number;
}
```
#### 2. Crea un servicio local para operar con IndexedDB
Aquí te doy un ejemplo básico usando una librería como ngx-indexed-db :

```ts
// product-db.service.ts
import { Injectable } from '@angular/core';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductDbService {

  private collectionName = 'products';

  constructor(private dbService: NgxIndexedDBService) {}

  getAll(): Promise<Product[]> {
    return this.dbService.getAll(this.collectionName);
  }

  getById(id: string): Promise<Product> {
    return this.dbService.getByKey(this.collectionName, id);
  }

  insert(item: Product): Promise<void> {
    return this.dbService.add(this.collectionName, item);
  }

  update(item: Product): Promise<void> {
    return this.dbService.update(this.collectionName, item);
  }

  delete(id: string): Promise<void> {
    return this.dbService.deleteByKey(this.collectionName, id);
  }
}
```
#### 3. Configura el servicio ImprovedSyncService
En tu componente, inyectas el servicio y usas performFullSync():
```ts
// products.component.ts
import { Component } from '@angular/core';
import { ImprovedSyncService } from '../services/improved-sync.service';
import { ProductDbService } from '../services/product-db.service';
import { Product } from '../models/product.model';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html'
})
export class ProductsComponent {
  syncResult: any;
  conflictedProducts: Product[] = [];

  constructor(
    private syncService: ImprovedSyncService,
    private productDb: ProductDbService
  ) {}

  syncProducts() {
    const collectionName = 'products';
    const options = {
      isGlobal: false,   // Solo sincroniza con la sucursal actual
      role: 'employee-local' // Rol del usuario
    };

    this.syncService.performFullSync(collectionName, options).subscribe(result => {
      this.syncResult = result;
      this.loadConflicts();
    });
  }

  loadConflicts() {
    this.syncService.getConflictedItems('products').subscribe(items => {
      this.conflictedProducts = items as Product[];
    });
  }

  resolveConflict(productId: string) {
    const resolvedData: Partial<Product> = {
      name: 'Producto resuelto',
      _conflicted: false
    };
    this.syncService.resolveConflictManually(productId, resolvedData as Product, 'products')
      .subscribe(() => {
        console.log(`✅ Conflicto resuelto para ${productId}`);
        this.loadConflicts();
      });
  }
}
```
#### 4. Plantilla HTML Básica
```ts
<!-- products.component.html -->
<button (click)="syncProducts()">Sincronizar Productos</button>

<div *ngIf="syncResult">
  <p>📤 Subidos: {{ syncResult.uploaded }}</p>
  <p>📥 Descargados: {{ syncResult.downloaded }}</p>
  <p>⚠️ Conflictos: {{ syncResult.conflicts }}</p>
  <p>🕒 Última sincronización: {{ syncResult.lastSyncTime }}</p>
</div>

<h3>⚠️ Elementos en Conflicto</h3>
<ul>
  <li *ngFor="let product of conflictedProducts">
    {{ product.name }} - ID: {{ product.id }}
    <button (click)="resolveConflict(product.id)">Resolver</button>
  </li>
</ul>
```
## 🌐 ¿Se usa SyncItem en Firebase?
Sí, pero no como tipo especial de Firestore. Firestore simplemente almacena los mismos campos que SyncItem, como parte de sus documentos.

Por ejemplo, cuando haces:
```ts
product: Product = {
  id: 'prod_001',
  name: 'Pantalón',
  price: 49.99,
  stock: 100,

  // Metadatos de sincronización:
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  _deviceId: 'device_abc123',
  _localVersion: 1,
  _pendingSync: true
};
```

Este objeto se guarda en ambos lados (IndexedDB y Firestore), manteniendo coherencia.

## 🧩 ¿Cómo configuro IndexedDB para que acepte SyncItem?
Depende de qué librería uses. Aquí un ejemplo básico si usas ngx-indexed-db :
```ts
import { NgxIndexedDBModule } from 'ngx-indexed-db';

const dbConfig = {
  name: 'AppOfflineDB',
  version: 1,
  objectStoresMeta: {
    products: {
      keyPath: 'id',
      indexes: {
        id: { keyPath: 'id', auto: false },
        name: { keyPath: 'name' },
        price: { keyPath: 'price' },
        stock: { keyPath: 'stock' },
        _localVersion: { keyPath: '_localVersion' },
        _pendingSync: { keyPath: '_pendingSync' },
        _conflicted: { keyPath: '_conflicted' },
        _branchId: { keyPath: '_branchId' }
      }
    }
  }
};
```
Luego inicializas el módulo:
```ts

@NgModule({
  imports: [
    NgxIndexedDBModule.forRoot(dbConfig),
    ...
  ],
  providers: [ProductDbService],
  ...
})
export class AppModule {}
```
## 🧪 Resumen de Flujo de Sincronización
1. Un producto se crea o modifica localmente
    * Se marca _pendingSync = true
    * Se asigna _deviceId y _localVersion += 1
2. Cuando hay conexión
    * El servicio sube el producto a Firestore.
    * Marca _pendingSync = false y actualiza _remoteVersion.
3. Desde otro dispositivo
    * El mismo producto se descarga desde Firestore.
    * Se compara _localVersion vs _remoteVersion para evitar sobreescribir cambios.
4. Si hay conflicto
    * Se marca _conflicted = true.
    * Se almacena _conflictData.

## ✅ Conclusión

|CONCEPTO|¿USA SYNCITEM?|¿SOLO LOCAL?|¿SOLO REMOTO?|¿AMBOS?|
|---|---|---|---|---|
|IndexedDB|✅ Sí|✅|❌|-
|Firebase Firestore|✅ Sí
|❌|✅|-
|Servicio de Sincronización
|✅ Sí|✅|✅|✅ Ambos

## 📦 Próximos Pasos Recomendados
|ACCIÓN|DESCRIPCIÓN|
|---|---|
|✅ Implementar dbService|Asegúrate de que soporte las funciones requeridas
|✅ Definir estructura en IndexedDB|Usando SyncItem como base
|✅ Crear componentes UI |Para mostrar conflictos y permitir resolverlos
|✅ Probar escenarios offline|Modificar sin conexión y ver cómo se sincroniza después
