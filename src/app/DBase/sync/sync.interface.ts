import { Timestamp } from 'firebase/firestore';
  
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
    _pendingSync: boolean;               // Cambios pendientes de subir al servidor
    _deletedLocal?: boolean;             // Si fue eliminado localmente
    _conflicted?: boolean;               // Indica si hay conflicto entre local y remoto
    _conflictData?: any;                 // Datos del conflicto para revisión manual
    _branchId?: string;                  // Identificador de la sucursal (útil en entornos multi-sucursal)
  }

  export let EsquemaSyncVersion = {
    name: 'localVersionIndex',         
    keypath: '_localVersion',           
    options: { unique: false } 
  }

  export let EsquemaSyncPendiente = {
      name: 'pendingSyncIndex',      
      keypath: '_pendingSync',        
      options: { unique: false } 
  }

  export let EsquemaSyncConflicto = {
      name: 'conflictedIndex',         
      keypath: '_conflicted',           
      options: { unique: false } 
  }

  export let EsquemaSyncBranch = {
      name: 'branchIdIndex',         
      keypath: '_branchId',           
      options: { unique: false } 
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
  