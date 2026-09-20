/*
Este servicio permite:
    - Sincronización bidireccional (local ↔ remoto).
    - Resolución automática o manual de conflictos.
    - Soporte multi-sucursales y multi-dispositivo.
    - Manejo robusto de errores y reintentos.
    - Fallback automático si no hay conexión.
    - Integración con RxJS y Firebase Firestore.
*/
import { Injectable } from '@angular/core';
import { Observable, of, EMPTY, forkJoin, defer, Subject, Subscription } from 'rxjs';
import { map, switchMap, tap, catchError, finalize } from 'rxjs/operators';
import {
  collection, doc, setDoc, deleteDoc, getDocs, query,
  where, Timestamp, getDoc
} from 'firebase/firestore';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { Local, StorageService } from '@serv/localStorage/localStorage.service'
import { Firestore } from '@angular/fire/firestore';

import { DipsUtils } from '@comun/utils'
import { DipsUsuarioService } from '@serv/usuario/usuario.service'

/**
 * Interfaz que representa un elemento sincronizable entre IndexedDB y Firestore
 *
 * Incluye metadatos adicionales que ayudan a resolver conflictos y controlar el estado de sincronización
 */
export interface SyncItem {
  id: string;
  [key: string]: any;

  createdAt: string | Timestamp;       // Fecha de creación (local o remota)
  updatedAt: string | Timestamp;       // Última actualización

  _lastSyncedAt?: string;              // Última vez que este item fue sincronizado exitosamente
  _localVersion: number;               // Control de versiones local para evitar conflictos
  _remoteVersion?: number;             // Versión del servidor remoto
  _deviceId: string;                   // Identificador único del dispositivo que modificó este item
  _pendingSync?: boolean;               // Cambios pendientes de subir al servidor
  _deletedLocal?: boolean;             // Si fue eliminado localmente
  _conflicted?: boolean;               // Indica si hay conflicto entre local y remoto
  _conflictData?: any;                 // Datos del conflicto para revisión manual
  _branchId?: string;                  // Identificador de la sucursal (útil en entornos multi-sucursal)
}

/**
 * Configuración de resolución de conflictos
 *
 * Define cómo resolver los conflictos:
 * - server-wins: Gana la versión del servidor.
 * - client-wins: Gana la versión local.
 * - timestamp-wins: Gana la más reciente.
 * - manual: Deja que el usuario decida.
 */
export interface ConflictResolutionConfig {
  strategy: 'server-wins' | 'client-wins' | 'timestamp-wins' | 'manual';
  onConflict?: (localItem: SyncItem, remoteItem: SyncItem) => SyncItem;
}

/**
 * Resultado devuelto tras cada sincronización
 *
 * Contiene estadísticas útiles para monitorear el proceso:
 * - Cuántos elementos subidos/bajados.
 * - Cuántos conflictos encontrados.
 * - Errores ocurridos.
 * - Fecha/hora de última sincronización.
 */
export interface SyncResult {
  collectionName: string;
  uploaded: number;
  downloaded: number;
  conflicts: number;
  errors: string[];
  lastSyncTime: string;
}

/**
 * Opciones adicionales para personalizar la sincronización
 *
 * - isGlobal: Si es true, se sincroniza con colección global (no asociada a una sucursal)
 * - role: Rol del usuario ('admin-central' o 'employee-local') para control de acceso
 */
export interface SyncOptions {
  isGlobal?: boolean;
  role?: 'admin-central' | 'employee-local';
}

@Injectable({
  providedIn: 'root'
})
export class SyncService {

  private _deviceId!: string;
  private _branchId!: string;
  //  private _syncEnProceso = false;
  private _syncEnProceso = new Map<string, boolean>();


  private _localSubscripcion!: Subscription

  cuentaUID: any

  /**
   * Notificacion
   */
  private _changeSubject = new Subject<void>();
  cambio$ = this._changeSubject.asObservable();


  /**
   * Constructor del servicio
   * @param dbService Servicio local para operaciones en IndexedDB
   * @param firestore Instancia de Firebase Firestore
   */
  constructor(
    private _storageService: StorageService,
    private _indexeDB: NgxIndexedDBService,
    private _db: Firestore,
    private _local: StorageService,
    private _usuarioService: DipsUsuarioService,
    // private _firestore: any
  ) {

    console.log("Sincronizacion Service inicio")

    this._localSubscripcion = this._local.cambio$.subscribe(() => {
      console.log('Cambio en dato Local ...');

      const datoLocal = this._local.getItem<Local>('gessi')

      console.log("DATOS LOCALES ---------------", datoLocal)

      if (datoLocal != null) {        // es nulo

        this._deviceId = datoLocal!['device']
        this._branchId = datoLocal!['sucursal']
      }
    });

  }


  // ===================================================================
  // ##  Notificacion
  // ===================================================================

  /**
   * Notifica que un cambio se ha producido
   * y por ende se debe sicronizar
   */
  notificarCambio() {
    this._changeSubject.next();
  }

  // ===================================================================
  // ##  Inicialización
  // ===================================================================

  /**
  * Obtiene el ID de la sucursal desde localStorage
  * Si no existe, usa 'default_branch' como valor por defecto
  */
  private _getBranchId(): string {
    const stored = this._storageService.getItem<{ DeviceId: string, rol: string }>('gessi');
    return stored?.rol || 'central';
  }

  /**
   * Configuración predeterminada para resolución de conflictos
   */
  private _conflictResolutionConfig: ConflictResolutionConfig = {
    strategy: 'timestamp-wins'
  };


  // ===================================================================
  // ##  Función Principal
  // ===================================================================

  /**
   * Inicia una sincronización completa (subida + bajada)
   *
   * Sube desde IndexedDB a Firestore.
   * Baja desde Firestore a IndexedDB.
   * Devuelve un objeto con estadísticas de la sincronización.
   */
  // public performFullSync(collectionName: string, options: SyncOptions = {}): Observable<SyncResult> {

  //   console.log('en performFullSync', collectionName, options)
  //   if (this._syncEnProceso) return EMPTY;

  //   this._syncEnProceso = true;
  //   console.log(`🔄 Iniciando sincronización para "${collectionName}"`);

  //   const startTime = new Date().toISOString();
  //   let result: SyncResult = {
  //     collectionName: collectionName,
  //     uploaded: 0,
  //     downloaded: 0,
  //     conflicts: 0,
  //     errors: [],
  //     lastSyncTime: startTime
  //   };

  //   console.log("Resultado ", result)

  //   const collectionRef = this._getCollectionReference(collectionName, options);

  //   console.log("Referencia firestore", collectionRef)

  //   //return EMPTY
  //   return forkJoin({
  //     upload: this._syncFromIndexedDBToFirestore(collectionName, collectionRef, options),
  //     download: this._syncFromFirestoreToIndexedDB(collectionName, collectionRef, options)
  //   }).pipe(
  //     map(({ upload, download }) => {

  //       result.uploaded = upload.uploaded;
  //       result.downloaded = download.downloaded;
  //       result.conflicts = upload.conflicts + download.conflicts;
  //       result.errors = [...upload.errors, ...download.errors];
  //       result.lastSyncTime = new Date().toISOString();
  //       return result;
  //     }),
  //     tap(() => {
  //       console.log('✅ Sincronización completada:', result);
  //       localStorage.setItem(`lastSync_${collectionName}`, result.lastSyncTime);
  //     }),
  //     catchError(error => {
  //       console.error('❌ Error en sincronización:', error);
  //       result.errors.push(error.message);
  //       return of(result);
  //     }),
  //     tap(() => this._syncEnProceso = false)
  //   );
  // }


  public performFullSync(collectionName: string, options: SyncOptions = {}): Observable<SyncResult> {

    // Verifica solo para esta colección
    if (this._syncEnProceso.get(collectionName)) {
      console.log(`⏭️ Sincronización de "${collectionName}" ya en progreso`);
      return EMPTY;
    }

    this._syncEnProceso.set(collectionName, true);
    console.log(`🔄 Iniciando sincronización para "${collectionName}"`);

    const startTime = new Date().toISOString();
    let result: SyncResult = {
      collectionName: collectionName,
      uploaded: 0,
      downloaded: 0,
      conflicts: 0,
      errors: [],
      lastSyncTime: startTime
    };

    const collectionRef = this._getCollectionReference(collectionName, options);

    console.log(" Referencia firestore", collectionName)

    return forkJoin({
      upload: this._syncFromIndexedDBToFirestore(collectionName, collectionRef, options),
      download: this._syncFromFirestoreToIndexedDB(collectionName, collectionRef, options)
    }).pipe(
      map(({ upload, download }) => {
        result.uploaded = upload.uploaded;
        result.downloaded = download.downloaded;
        result.conflicts = upload.conflicts + download.conflicts;
        result.errors = [...upload.errors, ...download.errors];
        result.lastSyncTime = new Date().toISOString();
        return result;
      }),
      tap(() => {
        console.log('✅ Sincronización completada:', result);
        localStorage.setItem(`lastSync_${collectionName}`, result.lastSyncTime);
      }),
      catchError(error => {

        // 🔥 LOG IMPORTANTE 🔥
        //        console.error(`❌ Error CRUDO al subir ${item.id}:`, error);
        console.error(`❌ Mensaje del error:`, error.message); // <-- ESTE ES CLAVE
        console.error(`❌ Código del error (si existe):`, error.code);
        console.error(`❌ Detalles del error (si existen):`, error.details);
        //        console.error(`❌ Payload enviado a Firestore:`, itemToUpload); // <-- Ver qué se envió exactamente
        // Fin LOG

        console.error('❌ Error en sincronización:', error);
        result.errors.push(error.message);
        return of(result);
      }),

      // ✅ Libera SOLO esta colección, incluso si hay error
      finalize(() => {
        this._syncEnProceso.delete(collectionName);
        console.log(`🔓 Liberado lock para "${collectionName}"`);
      })
    );
  }


  // ===================================================================
  // ##  Rutas Dinámicas basadas en Sucursal y Rol
  // ===================================================================

  /**
   * Devuelve una referencia a una colección en Firestore
   * según si es global o específica de una sucursal
   */
  private _getCollectionReference(collectionName: string, options: SyncOptions) {
    const { isGlobal = false } = options;

    if (isGlobal) {
      return collection(this._db, this._usuarioService.coleccionCuentas, this.cuentaUID, collectionName);
    } else {
      return collection(this._db, this._usuarioService.coleccionCuentas, this.cuentaUID, 'sucursales', this._branchId, collectionName);
    }
  }

  // ===================================================================
  // ##  Subida Local → Firestore
  // ===================================================================

  /**
   * Sube cambios locales a Firestore
   * Sincroniza los elementos marcados como pendientes (_pendingSync) hacia Firestore.
   */
  private _syncFromIndexedDBToFirestore(
    collectionName: string,
    collectionRef: any,
    options: SyncOptions
  ): Observable<{ uploaded: number; conflicts: number; errors: string[] }> {

    console.log('📤 Sincronizando cambios locales a Firestore...');
    return defer(() => this._indexeDB.getAll(collectionName)).pipe(
      map(items => items as SyncItem[]),
      switchMap(items => {
        const pendingItems = items.filter(item => item._pendingSync);
        if (pendingItems.length === 0) {
          console.log('✨ No hay cambios pendientes');
          return of({ uploaded: 0, conflicts: 0, errors: [] });
        }
        console.log(`📦 Subiendo ${pendingItems.length} elementos`);
        const uploads = pendingItems.map(item => this._uploadSingleItem(item, collectionName, collectionRef, options));
        return forkJoin(uploads).pipe(
          map(results => ({
            uploaded: results.filter(r => r.status === 'success').length,
            conflicts: results.filter(r => r.status === 'conflict').length,
            errors: results.filter(r => r.status === 'error').map(e => e.error || '')
          }))
        );
      })
    );
  }

  /**
   * Sube un solo elemento, ya sea normal o borrado
   */
  private _uploadSingleItem(
    item: SyncItem,
    collectionName: string,
    collectionRef: any,
    options: SyncOptions): Observable<{ status: string; error?: string }> {
    return defer(() => {
      if (item._deletedLocal) {
        return this._handleItemDeletion(item, collectionName, collectionRef, options);
      } else {
        return this._handleItemUpload(item, collectionName, collectionRef, options);
      }
    });
  }

  /**
   * Sube un elemento a Firestore y lo marca como sincronizado localmente
   */
  private _handleItemUpload(
    item: SyncItem,
    collectionName: string,
    collectionRef: any,
    options: SyncOptions
  ): Observable<{ status: string; error?: string }> {
    const docRef = doc(collectionRef, item.id);

    return defer(() => getDoc(docRef)).pipe(
      switchMap(snapshot => {
        const remoteItem = snapshot.exists() ? snapshot.data() as SyncItem : null;
        //todo resolver conflicto
        if (remoteItem && this._hasConflict(item, remoteItem)) {
          return this._resolveConflictAndUpload(item, remoteItem, collectionName, collectionRef);
        }
        return this._performUpload(item, collectionName, collectionRef, options);
      }),
      catchError(err => {
        console.error(`❌ Error subiendo ${item.id}:`, err);
        return of({ status: 'error', error: err.message });
      })
    );
  }

  /**
   * Realiza la carga efectiva del elemento a Firestore
   */
  private _performUpload(
    item: SyncItem,
    collectionName: string,
    collectionRef: any,
    options: SyncOptions
  ): Observable<{ status: string; error?: string }> {
    const itemToUpload = { ...item };
    delete itemToUpload._pendingSync;
    delete itemToUpload._deletedLocal;
    delete itemToUpload._conflicted;
    delete itemToUpload._conflictData;
    delete itemToUpload._lastSyncedAt;

    itemToUpload.updatedAt = Timestamp.fromDate(new Date());
    itemToUpload._deviceId = this._deviceId;
    itemToUpload._localVersion = (item._localVersion || 0) + 1;
    itemToUpload._branchId = this._branchId;

    const docRef = doc(collectionRef, item.id);

    console.log("SETDOC", itemToUpload)

    return defer(() => setDoc(docRef, itemToUpload, { merge: true })).pipe(
      switchMap(() => {
        const updatedLocalItem: SyncItem = {
          ...item,
          _pendingSync: false,
          _lastSyncedAt: new Date().toISOString(),
          _remoteVersion: itemToUpload._localVersion,
          updatedAt: new Date().toISOString(),
          _branchId: this._branchId
        };
        return defer(() => this._indexeDB.update(collectionName, updatedLocalItem));
      }),
      map(() => ({ status: 'success' })),
      catchError(err => {
        console.error(`❌ Error al subir ${item.id}:`, err);
        return of({ status: 'error', error: err.message });
      })
    );
  }

  /**
   * Detecta si hay conflicto entre versión local y remota
   */
  private _hasConflict(localItem: SyncItem, remoteItem: SyncItem): boolean {
    if (remoteItem._localVersion && localItem._remoteVersion) {
      return remoteItem._localVersion > localItem._remoteVersion;
    }
    if (localItem._lastSyncedAt && remoteItem.updatedAt) {
      const lastSync = new Date(localItem._lastSyncedAt);
      const remoteUpdate = remoteItem.updatedAt instanceof Timestamp
        ? remoteItem.updatedAt.toDate()
        : new Date(remoteItem.updatedAt as string);
      return remoteUpdate > lastSync;
    }
    return false;
  }

  /**
   * Aplica estrategia de resolución de conflictos definida por el usuario
   */
  private _resolveConflict(localItem: SyncItem, remoteItem: SyncItem): SyncItem | null {
    switch (this._conflictResolutionConfig.strategy) {
      case 'server-wins':
        return { ...remoteItem, _pendingSync: false, _lastSyncedAt: new Date().toISOString() };
      case 'client-wins':
        return { ...localItem, _remoteVersion: (remoteItem._localVersion || 0) + 1 };
      case 'timestamp-wins':
        const localTime = new Date(localItem.updatedAt as string);
        const remoteTime = remoteItem.updatedAt instanceof Timestamp
          ? remoteItem.updatedAt.toDate()
          : new Date(remoteItem.updatedAt as string);
        return localTime > remoteTime ? localItem : remoteItem;
      case 'manual':
        return null;
      default:
        return localItem;
    }
  }

  /**
   * Marca un elemento como conflicto para resolver manualmente
   */
  private _markAsConflicted(
    localItem: SyncItem,
    remoteItem: SyncItem,
    collectionName: string
  ): Observable<void> {
    const conflictedItem: SyncItem = {
      ...localItem,
      _conflicted: true,
      _conflictData: {
        local: localItem,
        remote: remoteItem,
        timestamp: new Date().toISOString()
      }
    };
    //return defer(() => this._indexeDB.update(collectionName, conflictedItem));
    return defer(() => this._indexeDB.update(collectionName, conflictedItem)).pipe(
      map(() => void 0))
  }

  /**
   * Resuelve un conflicto y sube el resultado a Firestore
   */
  private _resolveConflictAndUpload(
    localItem: SyncItem,
    remoteItem: SyncItem,
    collectionName: string,
    collectionRef: any
  ): Observable<{ status: string; error?: string }> {
    console.log(`⚠️ Conflicto detectado para ${localItem.id}`);
    const resolvedItem = this._resolveConflict(localItem, remoteItem);
    if (resolvedItem === null) {
      return this._markAsConflicted(localItem, remoteItem, collectionName).pipe(
        map(() => ({ status: 'conflict' }))
      );
    }
    return this._performUpload(resolvedItem, collectionName, collectionRef, {});
  }

  /**
   * Elimina un elemento en Firestore y en IndexedDB
   */
  private _handleItemDeletion(
    item: SyncItem,
    collectionName: string,
    collectionRef: any,
    options: SyncOptions
  ): Observable<{ status: string; error?: string }> {
    const docRef = doc(collectionRef, item.id);
    return defer(() => deleteDoc(docRef)).pipe(
      switchMap(() => this._indexeDB.delete(collectionName, item.id)),
      map(() => ({ status: 'success' })),
      catchError(err => {
        console.error(`❌ Error eliminando ${item.id}:`, err);
        return of({ status: 'error', error: err.message });
      })
    );
  }

  // ===================================================================
  // ##  Bajada Firestore → IndexedDB
  // ===================================================================

  /**
   * Descarga cambios desde Firestore hacia IndexedDB
   */
  private _syncFromFirestoreToIndexedDB(
    collectionName: string,
    collectionRef: any,
    options: SyncOptions
  ): Observable<{ downloaded: number; conflicts: number; errors: string[] }> {
    console.log('📥 Sincronizando cambios remotos desde Firestore...');
    const lastSyncTime = localStorage.getItem(`lastSync_${collectionName}`);
    let q = query(collectionRef);
    if (lastSyncTime) {
      q = query(q, where('updatedAt', '>', new Date(lastSyncTime)));
    }
    return defer(() => getDocs(q)).pipe(
      switchMap(snapshot => {

        const remoteItems = snapshot.docs.map(doc => {
          const data = doc.data() as Record<string, any>;
          return {
            id: doc.id,
            ...data
          } as SyncItem;
        });

        if (remoteItems.length === 0) {
          console.log('✨ No hay cambios remotos nuevos');
          return of({ downloaded: 0, conflicts: 0, errors: [] });
        }
        console.log(`📦 Descargando ${remoteItems.length} elementos...`);
        const downloads = remoteItems.map(item => this._downloadSingleItem(item, collectionName));
        return forkJoin(downloads).pipe(
          map(results => ({
            downloaded: results.filter(r => r.status === 'success').length,
            conflicts: results.filter(r => r.status === 'conflict').length,
            errors: results.filter(r => r.status === 'error').map(e => e.error || '')
          }))
        );
      })
    );
  }

  /**
   * Descarga un elemento remoto y lo inserta/localiza en IndexedDB
   */
  private _downloadSingleItem(
    remoteItem: SyncItem,
    collectionName: string): Observable<{ status: string; error?: string }> {
    return defer(() => this._indexeDB.getByID(collectionName, remoteItem.id))
      .pipe(
        switchMap(datoItem => {

          const localItem = datoItem ? datoItem as SyncItem : null;

          if (!localItem) {  // No existe inserta
            return this._insertRemoteItem(remoteItem, collectionName).pipe(
              map(() => ({ status: 'inserted' } as const))
            );
          }

          if (localItem._pendingSync && this._hasConflict(localItem, remoteItem)) {
            return this._markAsConflicted(localItem, remoteItem, collectionName).pipe(
              map(() => ({ status: 'conflict' }))
            );
          }

          if (this._isRemoteNewer(localItem, remoteItem)) {
            return this._updateWithRemoteData(localItem, remoteItem, collectionName).pipe(
              map(() => ({ status: 'updated' } as const))
            );
          }

          return of({ status: 'skipped' });
        }),

        catchError(err => {
          console.error(`❌ Error descargando ${remoteItem.id}:`, err);
          return of({ status: 'error', error: err.message });
        })
      );
  }

  /**
   * Compara timestamps para decidir si el elemento remoto debe sobrescribir al local
   */
  private _isRemoteNewer(localItem: SyncItem, remoteItem: SyncItem): boolean {
    const localTime = new Date(localItem.updatedAt as string);
    const remoteTime = remoteItem.updatedAt instanceof Timestamp
      ? remoteItem.updatedAt.toDate()
      : new Date(remoteItem.updatedAt as string);
    return remoteTime > localTime;
  }

  /**
   * Inserta un nuevo elemento desde Firestore
   */
  private _insertRemoteItem(remoteItem: SyncItem, collectionName: string): Observable<{ status: string; error?: string }> {
    const localItem: SyncItem = {
      ...remoteItem,
      _pendingSync: false,
      _lastSyncedAt: new Date().toISOString(),
      _localVersion: 1,
      _remoteVersion: remoteItem._localVersion || 1,
      updatedAt: remoteItem.updatedAt instanceof Timestamp
        ? remoteItem.updatedAt.toDate().toISOString()
        : remoteItem.updatedAt
    };
    return defer(() => this._indexeDB.add(collectionName, localItem)).pipe(
      map(() => ({ status: 'success' })),
      catchError(err => of({ status: 'error', error: err.message }))
    );
  }

  /**
   * Actualiza datos locales con información remota
   */
  private _updateWithRemoteData(
    localItem: SyncItem,
    remoteItem: SyncItem,
    collectionName: string
  ): Observable<{ status: string; error?: string }> {
    const updatedItem: SyncItem = {
      ...remoteItem,
      _pendingSync: localItem._pendingSync,
      _lastSyncedAt: new Date().toISOString(),
      _localVersion: localItem._localVersion,
      _remoteVersion: remoteItem._localVersion || 1,
      updatedAt: remoteItem.updatedAt instanceof Timestamp
        ? remoteItem.updatedAt.toDate().toISOString()
        : remoteItem.updatedAt
    };
    return defer(() => this._indexeDB.update(collectionName, updatedItem)).pipe(
      map(() => ({ status: 'success' })),
      catchError(err => of({ status: 'error', error: err.message }))
    );
  }

  // ===================================================================
  // ##  Funciones Auxiliares
  // ===================================================================

  /**
   * Establece la estrategia de resolución de conflictos
   */
  // public setConflictResolutionStrategy(config: ConflictResolutionConfig): void {
  //   this.conflictResolutionConfig = config;
  // }

  /**
   * Obtiene elementos que están en conflicto
   */
  // public getConflictedItems(collectionName: string): Observable<SyncItem[]> {
  //   return defer(() => this.dbService.getAll(collectionName)).pipe(
  //     map(items => items.filter(item => item._conflicted))
  //   );
  // }

  /**
   * Resuelve un conflicto manualmente
   */
  // public resolveConflictManually(itemId: string, resolvedData: SyncItem, collectionName: string): Observable<void> {
  //   const finalItem: SyncItem = {
  //     ...resolvedData,
  //     _conflicted: false,
  //     _conflictData: undefined,
  //     _pendingSync: true,
  //     _localVersion: (resolvedData._localVersion || 0) + 1,
  //     updatedAt: new Date().toISOString()
  //   };
  //   return defer(() => this._indexeDB.update(collectionName, finalItem));
  // }

  /**
   * Devuelve estadísticas de sincronización
   *
   * Total de elementos, pendientes, en conflicto, última sincronización, ID del dispositivo y sucursal
   */
  // public getSyncStats(collectionName: string): Observable<any> {
  //   return defer(() => this.dbService.getAll(collectionName)).pipe(
  //     map(items => {
  //       const pending = items.filter(item => item._pendingSync).length;
  //       const conflicted = items.filter(item => item._conflicted).length;
  //       const lastSync = localStorage.getItem(`lastSync_${collectionName}`);
  //       return {
  //         totalItems: items.length,
  //         pendingSync: pending,
  //         conflicts: conflicted,
  //         lastSyncTime: lastSync,
  //         deviceId: this.deviceId,
  //         branchId: this.branchId
  //       };
  //     })
  //   );
  // }

  /**
   *  Prepara los datos para sincronizacion
   * agregando los datos necesarios
   *
   * @param item datos a los que se le van a agregar los de sincronizacion
   * @returns
   */
  public preparaParaSync<T extends SyncItem>(item: T): T {

    const now = new Date().toISOString();

    if (!item.id) {  //Nuevo
      item.id = DipsUtils.generateGUID()
      item.createdAt = now
    }

    item.updatedAt = now;
    item._pendingSync = true;
    item._localVersion = (item._localVersion || 0) + 1;
    item._deviceId = this._deviceId;
    item._branchId = this._branchId;

    return item;
  }

  public markAsSynced<T extends SyncItem>(item: T): T {
    item._pendingSync = false;
    item._lastSyncedAt = new Date().toISOString();
    item._remoteVersion = item._localVersion;

    return item;
  }

}
