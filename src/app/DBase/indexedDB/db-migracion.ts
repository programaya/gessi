/**
 * Responsabilidad: implementación de db-migracion dentro de src/app/DBase/indexedDB.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
export function Migracion() {
    return {
        // Rutinas que se ejecutan SÓLO si el usuario viene de una versión anterior y sube a la v4
        4: (db: IDBDatabase, transaction: IDBTransaction) => {
            migrar3a4(db, transaction);
        },
        6: (db: IDBDatabase, transaction: IDBTransaction) => {
            migrarNumeroFactura(db, transaction);
        },

    };
}

/** Conserva registros y consultas por número, permitiendo series fiscales distintas. */
export function migrarNumeroFactura(db: IDBDatabase, transaction: IDBTransaction): void {
    if (!db.objectStoreNames.contains('factura')) return;
    const store = transaction.objectStore('factura');
    if (store.indexNames.contains('numeroIndex')) store.deleteIndex('numeroIndex');
    store.createIndex('numeroIndex', 'numero', { unique: false });
}

function migrar3a4(db: IDBDatabase, transaction: IDBTransaction): void {
    // Agregar un nuevo índice a la tabla 'factura'
    if (db.objectStoreNames.contains('factura')) {
        const facturaStore = transaction.objectStore('factura');

        // 1- Agregar nuevo índice de forma síncrona
        if (!facturaStore.indexNames.contains('cajaIndex')) {
            facturaStore.createIndex('cajaIndex', 'idCaja', { unique: false });
        }

        // 2- Migrar datos existentes usando el flujo síncrono por eventos
        migrateRecords(facturaStore, (record) => {
            if (!record.idCaja) {
                record.idCaja = '';
            }
            return record;
        });
    }

    // Caja
    if (db.objectStoreNames.contains('caja')) {
        const cajaStore = transaction.objectStore('caja');

        // 1- Agregar nuevo índice de forma síncrona
        if (!cajaStore.indexNames.contains('cajaIndex')) {
            cajaStore.createIndex('cajaIndex', ['puntoVenta', 'cerrada'], { unique: false });
        }

        // 2- Migrar datos existentes usando el flujo síncrono por eventos
        migrateRecords(cajaStore, (record) => {
            if (!record.idCaja) {
                record.idCaja = '';
            }
            return record;
        });
    }

}

/**
* Migra registros de un store guiado por eventos nativos (sin async/await)
*/
function migrateRecords(
    store: IDBObjectStore,
    transform: (record: any) => any
): void {
    const cursorRequest = store.openCursor();

    cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result;

        // Si no hay más registros, el ciclo termina de forma segura
        if (!cursor) {
            return;
        }

        const updatedRecord = transform(cursor.value);

        if (updatedRecord) {
            cursor.update(updatedRecord);
        }

        // Solicita el siguiente registro. Esto mantiene viva la transacción automáticamente.
        cursor.continue();
    };

    cursorRequest.onerror = () => {
    };
}
