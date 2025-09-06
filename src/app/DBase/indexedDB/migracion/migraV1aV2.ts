//todo migracion
// import { NgxIndexedDBService } from 'ngx-indexed-db';
// import { DB_CONFIG } from '../db.config';

// export async migrateV1ToV2() {
//   try {
//     const productos = await this.dbService.getAll<Producto>('productos').toPromise();

//     const productosActualizados = productos.map(p => ({
//       ...p,
//       categoria: p.categoria ?? 'Sin categoría'
//     }));

//     // Eliminar y reinsertar todos
//     await this.dbService.clear('productos');
//     for (const prod of productosActualizados) {
//       await this.dbService.add<Producto>('productos', prod);
//     }

//     console.log('Datos migrados a v2');
//   } catch (err) {
//     console.error('Error al migrar datos:', err);
//   }
// }

// export const migrateV1ToV2 = async (dbService: NgxIndexedDBService): Promise<void> => {
//   try {

//     // nombre de la base de datos
//     const dbName = DB_CONFIG.name;

//     // Paso 1: Abrimos la DB directamente para crear índices
//     const db = await new Promise<IDBDatabase>((resolve, reject) => {
//       const request = indexedDB.open(dbName, 2); // v2

//       request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
//         const db = (event.target as IDBOpenDBRequest).result;

//         // Si ya existe el objectStore, no se vuelve a crear
//         if (!db.objectStoreNames.contains('productos')) {
//           const store = db.createObjectStore('productos', { keyPath: 'id', autoIncrement: true });
//           // Creamos los índices nuevos aquí
//           store.createIndex('categoria', 'categoria', { unique: false });
//           store.createIndex('nombre', 'nombre', { unique: false });
//         }
//       };

//       request.onsuccess = (event: Event) => {
//         const db = (event.target as IDBOpenDBRequest).result;
//         resolve(db);
//       };

//       request.onerror = (event: Event) => {
//         reject((event.target as IDBOpenDBRequest).error);
//       };
//     });

//     // Paso 2: Migrar datos antiguos (opcional)
//     const tx = db.transaction('productos', 'readwrite');
//     const store = tx.objectStore('productos');
//     const getAllRequest = store.getAll();

//     await new Promise<void>((resolve, reject) => {
//       getAllRequest.onsuccess = (event: any) => {
//         const productos: any[] = event.target.result;

//         const updatedProductos = productos.map(p => ({
//           ...p,
//           categoria: p.categoria ?? 'Sin categoría'
//         }));

//         // Limpiar y reinsertar actualizados
//         const clearRequest = store.clear();
//         clearRequest.onsuccess = () => {
//           for (const prod of updatedProductos) {
//             store.put(prod);
//           }
//           resolve();
//         };
//       };

//       getAllRequest.onerror = (event: any) => {
//         reject(event.target.error);
//       };
//     });

//     db.close();
//     console.log('Migración v1 → v2 completada: índices creados y datos actualizados.');
//   } catch (err) {
//     console.error('Error al migrar de v1 a v2:', err);
//     throw err;
//   }
// };