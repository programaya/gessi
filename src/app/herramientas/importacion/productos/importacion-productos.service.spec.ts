/** Comprueba la interpretación numérica utilizada antes de abrir la transacción. */
import { numeroCsv } from './importacion-productos.service';

describe('numeroCsv', () => {
    it('interpreta el último separador como decimal y admite grupos de miles', () => {
        expect(numeroCsv('1.234')).toBe(1.234);
        expect(numeroCsv('1,234')).toBe(1.234);
        expect(numeroCsv('1.234,50')).toBe(1234.5);
        expect(numeroCsv('-1,234.50')).toBe(-1234.5);
        expect(numeroCsv('0')).toBe(0);
    });
    it('rechaza valores mal formados o no finitos', () => {
        for (const valor of ['1,2,3', '1.', '12x', '1 000', 'Infinity']) {
            expect(() => numeroCsv(valor)).toThrow();
        }
    });
});

import { of } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service';
import { CsvService } from '../csv.service';
import { ImportacionProductosService } from './importacion-productos.service';

describe('ImportacionProductosService', () => {
    const nombreDb = 'gessi-prueba-importacion-productos';
    const abrir = indexedDB.open.bind(indexedDB);
    let db: IDBDatabase;
    let servicio: ImportacionProductosService;
    const columnas = [{ campo: 'sku' }, { campo: 'nombre' }, { campo: 'precioPublico' }];
    const archivo = new File([''], 'prueba.csv');
    let registros: { linea: number; valores: string[] }[];

    beforeEach(async () => {
        await new Promise<void>((resolve, reject) => {
            const eliminar = indexedDB.deleteDatabase(nombreDb);
            eliminar.onsuccess = () => resolve();
            eliminar.onerror = () => reject(eliminar.error);
        });
        db = await new Promise<IDBDatabase>((resolve, reject) => {
            const r = abrir(nombreDb, 1);
            r.onupgradeneeded = () => { const store = r.result.createObjectStore('productos', { keyPath: 'id' }); store.createIndex('skuIndex', 'sku', { unique: true }); };
            r.onsuccess = () => resolve(r.result);
            r.onerror = () => reject(r.error);
        });
        spyOn(indexedDB, 'open').and.callFake(() => abrir(nombreDb));
        registros = [];
        const csv = { leerFilas: async () => registros } as unknown as CsvService;
        const database = { getDatabaseVersion: () => of(1) } as unknown as NgxIndexedDBService;
        let id = 0;
        const sync = { preparaParaSync: (p: any) => ({ ...p, id: p.id || `nuevo-${++id}` }), notificarCambio: () => {} } as unknown as SyncService;
        servicio = new ImportacionProductosService(csv, database, sync);
    });
    afterEach(() => db.close());

    it('actualiza solo valores presentes y respeta la modalidad', async () => {
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction('productos', 'readwrite');
            tx.objectStore('productos').add({ id: '1', sku: 'A', nombre: 'Anterior', precioPublico: 12, stock: 7 });
            tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error);
        });
        registros = [
            { linea: 1, valores: ['sku', 'nombre', 'precio'] },
            { linea: 2, valores: ['A', '', '1.234,50'] },
            { linea: 3, valores: ['B', 'Nuevo', '8'] }
        ];
        const resultado = await servicio.importar(archivo, ',', columnas, new Set(), 'existentes');
        expect(resultado.length).toBe(1);
        expect(resultado[0].anterior?.precioPublico).toBe(12);
        expect(resultado[0].posterior.nombre).toBe('Anterior');
        expect(resultado[0].posterior.precioPublico).toBe(1234.5);
        expect(resultado[0].posterior.stock).toBe(7);
    });

    it('importa solo los nuevos y respeta las exclusiones', async () => {
        await new Promise<void>((resolve, reject) => {
            const tx = db.transaction('productos', 'readwrite');
            tx.objectStore('productos').add({ id: '1', sku: 'A', nombre: 'Existente' });
            tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error);
        });
        registros = [
            { linea: 1, valores: ['sku', 'nombre', 'precio'] },
            { linea: 2, valores: ['A', 'Cambio', '10'] },
            { linea: 3, valores: ['B', 'Nuevo', '20'] },
            { linea: 4, valores: ['C', 'Excluido', '30'] }
        ];
        const resultado = await servicio.importar(archivo, ',', columnas, new Set([4]), 'nuevos');
        expect(resultado.map(fila => fila.posterior.sku)).toEqual(['B']);
        expect(resultado[0].anterior).toBeNull();
    });

    it('omite la validación de valores en filas ajenas a la modalidad', async () => {
        const tx = db.transaction('productos', 'readwrite');
        tx.objectStore('productos').add({ id: '1', sku: 'A', nombre: 'Existente' });
        await new Promise<void>((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error); });
        registros = [
            { linea: 1, valores: ['sku', 'nombre', 'precio'] },
            { linea: 2, valores: ['A', 'Existente', 'inválido'] },
            { linea: 3, valores: ['B', 'Nuevo', '20'] }
        ];
        const resultado = await servicio.importar(archivo, ',', columnas, new Set(), 'nuevos');
        expect(resultado.map(fila => fila.posterior.sku)).toEqual(['B']);
    });

    it('no guarda ninguna fila cuando hay un número inválido', async () => {
        registros = [
            { linea: 1, valores: ['sku', 'nombre', 'precio'] },
            { linea: 2, valores: ['A', 'Uno', '10'] },
            { linea: 3, valores: ['B', 'Dos', '1,2,3'] }
        ];
        await expectAsync(servicio.importar(archivo, ',', columnas, new Set(), 'todos')).toBeRejected();
        const productos = await new Promise<unknown[]>((resolve, reject) => {
            const r = db.transaction('productos').objectStore('productos').getAll();
            r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
        });
        expect(productos).toEqual([]);
    });

    it('revierte escrituras ya solicitadas si otra fila nueva no tiene nombre', async () => {
        registros = [
            { linea: 1, valores: ['sku', 'nombre', 'precio'] },
            { linea: 2, valores: ['A', 'Uno', '10'] },
            { linea: 3, valores: ['B', '', '20'] }
        ];
        await expectAsync(servicio.importar(archivo, ',', columnas, new Set(), 'todos')).toBeRejected();
        const productos = await new Promise<unknown[]>((resolve, reject) => {
            const r = db.transaction('productos').objectStore('productos').getAll();
            r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
        });
        expect(productos).toEqual([]);
    });
});
