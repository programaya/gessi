/** Prueba estados y migración aditiva del histórico con IndexedDB nativo. */
import { ctacteHistoricoEsquemas, estadoFacturaCtaCte } from './ctacte-historico.model';

describe('Base del histórico de Cta. Cte.', () => {
    it('distingue deuda completa, pago parcial y factura saldada', () => {
        expect(estadoFacturaCtaCte(10000, 10000)).toBe('adeudada');
        expect(estadoFacturaCtaCte(10000, 7000)).toBe('pago_parcial');
        expect(estadoFacturaCtaCte(10000, 0)).toBe('saldada');
    });

    it('rechaza importes inválidos sin crear estados ficticios', () => {
        for (const [total, pendiente] of [[0, 0], [100, -1], [100, 101], [NaN, 0], [100, 0.1]]) {
            expect(() => estadoFacturaCtaCte(total, pendiente)).toThrow();
        }
    });

    it('añade tablas vacías en v5 y preserva registros de v4', async () => {
        const nombre = 'gessi-historico-test-' + crypto.randomUUID();
        let db: IDBDatabase | undefined;
        try {
            db = await abrir(nombre, 4, base => {
                base.createObjectStore('clientes', { keyPath: 'id' }).add({ id: 'prueba', saldo: 123.45 });
                base.createObjectStore('ctacte', { keyPath: 'id' }).add({ id: 'cobro-prueba', monto: 20 });
            });
            db.close();
            db = await abrir(nombre, 5, base => {
                for (const esquema of ctacteHistoricoEsquemas) {
                    const store = base.createObjectStore(esquema.store, esquema.storeConfig);
                    for (const indice of esquema.storeSchema) store.createIndex(indice.name, indice.keypath, indice.options);
                }
            });
            const tx = db.transaction(['clientes', 'ctacte', 'ctacte_movimientos', 'ctacte_imputaciones']);
            const [cliente, cobro, movimientos, imputaciones] = await Promise.all([
                resultado(tx.objectStore('clientes').get('prueba')),
                resultado(tx.objectStore('ctacte').get('cobro-prueba')),
                resultado(tx.objectStore('ctacte_movimientos').count()),
                resultado(tx.objectStore('ctacte_imputaciones').count())
            ]);
            expect(cliente.saldo).toBe(123.45);
            expect(cobro.monto).toBe(20);
            expect(movimientos).toBe(0);
            expect(imputaciones).toBe(0);
            expect(tx.objectStore('ctacte_movimientos').index('origenIndex').unique).toBeTrue();
            expect(tx.objectStore('ctacte_imputaciones').index('cobroFacturaIndex').unique).toBeTrue();
        } finally {
            db?.close();
            await resultado(indexedDB.deleteDatabase(nombre));
        }
    });
});

/** Abre una base de prueba aislada y aplica la creación solo durante el upgrade. */
function abrir(nombre: string, version: number, crear: (db: IDBDatabase) => void): Promise<IDBDatabase> {
    const request = indexedDB.open(nombre, version);
    request.onupgradeneeded = () => crear(request.result);
    return resultado(request);
}

/** Convierte solicitudes nativas a promesas sin ocultar errores de almacenamiento. */
function resultado<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
