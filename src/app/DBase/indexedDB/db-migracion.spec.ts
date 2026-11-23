/** Comprueba la migración de numeración fiscal con IndexedDB aislada. */
import { migrarNumeroFactura } from './db-migracion';
import { facturaEsquema } from '../Modelos/factura.model';

describe('Migración de numeración de comprobantes', () => {
    it('conserva registros y permite el mismo número en distintas series', async () => {
        const nombre = `gessi-factura-migracion-${crypto.randomUUID()}`;
        let db: IDBDatabase | undefined;
        try {
            const inicial = indexedDB.open(nombre, 5);
            inicial.onupgradeneeded = () => {
                const store = inicial.result.createObjectStore('factura', { keyPath: 'id' });
                store.createIndex('numeroIndex', 'numero', { unique: true });
                store.add({ id: 'factura', numero: 1, docCod: 1, puntoVenta: 1 });
            };
            db = await resultado(inicial);
            db.close();
            const apertura = indexedDB.open(nombre, 6);
            apertura.onupgradeneeded = () => migrarNumeroFactura(apertura.result, apertura.transaction!);
            db = await resultado(apertura);
            const escritura = db.transaction('factura', 'readwrite');
            escritura.objectStore('factura').add({ id: 'nota', numero: 1, docCod: 3, puntoVenta: 1 });
            await transaccion(escritura);
            const store = db.transaction('factura').objectStore('factura');
            expect(store.index('numeroIndex').unique).toBeFalse();
            const encontrados = await resultado(store.index('numeroIndex').getAll(1));
            expect(encontrados.map(f => f.id).sort()).toEqual(['factura', 'nota']);
        } finally {
            db?.close();
            await resultado(indexedDB.deleteDatabase(nombre));
        }
    });

    it('configura el índice no único para bases nuevas', () => {
        expect(facturaEsquema.storeSchema.find(i => i.name === 'numeroIndex')?.options.unique).toBeFalse();
    });
});

/** Expone el resultado o error de una solicitud nativa. */
function resultado<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

/** Espera la confirmación efectiva de las escrituras. */
function transaccion(tx: IDBTransaction): Promise<void> {
    return new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
    });
}
