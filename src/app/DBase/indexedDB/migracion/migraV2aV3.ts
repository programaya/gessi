//todo migracion
// import { NgxIndexedDBService } from 'ngx-indexed-db';
// import { DB_CONFIG } from '../db.config';

// export const migrateV2ToV3 = async (dbService: NgxIndexedDBService): Promise<void> => {

//     // nombre de la base de datos
//     const dbName = DB_CONFIG.name;

//     const db = await new Promise<IDBDatabase>((resolve, reject) => {
//       const request = indexedDB.open(dbName, 3);
  
//       request.onupgradeneeded = (event) => {
//         const db = (event.target as IDBOpenDBRequest).result;
//         const store = db.transaction('productos', 'readwrite').objectStore('productos');
  
//         // Crear índice nuevo
//         if (!store.indexNames.contains('fechaCreacion')) {
//           store.createIndex('fechaCreacion', 'fechaCreacion', { unique: false });
//         }
//       };
  
//       request.onsuccess = (event) => {
//         resolve((event.target as IDBOpenDBRequest).result);
//         db.close();
//       };
  
//       request.onerror = (event) => {
//         reject((event.target as IDBOpenDBRequest).error);
//       };
//     });
  
//     console.log('Migración v2 → v3 completada: índice fechaCreacion creado.');
//   };