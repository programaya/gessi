
//todo migracion

// import { Injectable, inject } from '@angular/core';
// import { NgxIndexedDBService } from 'ngx-indexed-db';
// import { DB_CONFIG } from '../db.config';

// // Migraciones
// //import { migrateV1ToV2 } from './migraV1aV2';

// @Injectable({ providedIn: 'root' })
// export class IndexedDbService {
//   private dbService = inject(NgxIndexedDBService);

//   async initializeApp(): Promise<void> {

//     //! poner en true la siguiente linea solo cuando se quiere reiniciar la base de datos
//     //! normalmente esta en false
//     const resetDB = false  
//     if (resetDB){this.resetDatabase('gessi').then(() => {});}

//     const currentVersion = await this.getDatabaseVersion();
//     const targetVersion = DB_CONFIG.version;

//     console.log("versiones DB", currentVersion, targetVersion)



//     // if (currentVersion < targetVersion!) {
//     //   console.log(`Migrando desde v${currentVersion} a v${targetVersion}`);
//     //   if (currentVersion === 1) {
//     //     await migrateV1ToV2(this.dbService);
//     //   }
//     //   // Aquí puedes agregar más migraciones: v2 -> v3, etc.

//     // } else {
//     //   console.log(`Versión actual: v${currentVersion}, no se requiere migración.`);
//     // }
//   }

//   private getDatabaseVersion(): Promise<number> {
//     return new Promise((resolve, reject) => {
//       const request = indexedDB.open(DB_CONFIG.name);
//       request.onsuccess = (event: any) => {
//         const db = event.target.result;
//         resolve(db.version);
//         db.close();
//       };
//       request.onerror = () => reject('No se pudo abrir la base de datos.');
//     });
//   }

//   private async resetDatabase(dbName: string) {
//     // return new Promise<void>((resolve, reject) => {
//     //   const deleteRequest = indexedDB.deleteDatabase(dbName);
  
//     //   deleteRequest.onsuccess = () => {
//     //     console.log(`Base "${dbName}" eliminada`);
//     //     resolve();
//     //   };
  
//     //   deleteRequest.onerror = () => {
//     //     reject(`No se pudo eliminar la base "${dbName}"`);
//     //   };
  
//     //   deleteRequest.onblocked = () => {
//     //     reject(`La base "${dbName}" está bloqueada y no puede eliminarse`);
//     //   };
//     // });
//   }
// }