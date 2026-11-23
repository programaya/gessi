/** Verifica conciliación, imputaciones y reproducibilidad de los fixtures. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generarDemo } from './generar-ctacte-demo.mjs';

test('reproducible, cubre estados y concilia cada saldo sin duplicar cobros', () => {
    const datos = generarDemo();
    assert.deepEqual(datos, generarDemo());
    assert.equal(new Set(datos.clientes.map(c => c.cuit)).size, 48);
    assert.deepEqual(new Set(datos.ctacte_movimientos.filter(m => m.tipo === 'factura').map(m => m.estado)),
        new Set(['adeudada', 'pago_parcial', 'saldada']));
    for (const c of datos.clientes) {
        const movimientos = datos.ctacte_movimientos.filter(m => m.clienteId === c.id);
        let saldo = 0;
        for (const m of movimientos) {
            assert.equal(m.saldoAnteriorCentavos, saldo);
            saldo += m.debeCentavos - m.haberCentavos;
            assert.equal(m.saldoPosteriorCentavos, saldo);
            assert.equal(m._pendingSync, false);
            if (m.tipo === 'factura') {
                const imputado = datos.ctacte_imputaciones.filter(i => i.facturaMovimientoId === m.id)
                    .reduce((s, i) => s + i.montoCentavos, 0);
                assert.equal(m.pendienteCentavos, m.debeCentavos - m.haberCentavos - imputado);
                for (const i of datos.ctacte_imputaciones.filter(i => i.facturaMovimientoId === m.id)) {
                    const cobro = movimientos.find(p => p.id === i.cobroMovimientoId);
                    assert.ok(cobro && cobro.tipo === 'cobro' && i.montoCentavos <= cobro.haberCentavos);
                }
            }
        }
        assert.equal(Math.round(c.saldo * 100), saldo);
        if (!(c.datos & 1)) assert.equal(saldo, 0);
    }
});

test('rechaza tamaños, semillas y fechas inválidas', () => {
    for (const cantidad of [0, 7, 1001, NaN, 8.5]) assert.throws(() => generarDemo(cantidad));
    assert.throws(() => generarDemo(8, NaN));
    assert.throws(() => generarDemo(8, 1, 'invalida'));
});

test('los ocho escenarios cubren cuenta deshabilitada, saldo cero, deuda y crédito', () => {
    const { clientes } = generarDemo(8);
    assert.equal(clientes[0].datos & 1, 0);
    assert.equal(clientes[0].saldo, 0);
    assert.ok(clientes.slice(1).every(c => c.datos & 1));
    assert.equal(clientes[1].saldo, 0);
    assert.equal(clientes[3].saldo, 0);
    assert.ok(clientes[2].saldo > 0);
    assert.ok(clientes[4].saldo < 0);
    assert.ok(clientes[5].datos & 2);
    assert.equal(clientes[6].activo, false);
    assert.ok(clientes[7].saldo > clientes[7].limiteCredito);
});

test('genera JSON y página con carga explícita y JavaScript válido', async () => {
    const { generarArchivos } = await import('./generar-ctacte-demo.mjs');
    const { mkdtemp, readFile } = await import('node:fs/promises');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const { Script } = await import('node:vm');
    const carpeta = await mkdtemp(join(tmpdir(), 'gessi-demo-test-'));
    const rutas = await generarArchivos(8, 123, join(carpeta, 'cargar.js'));
    const json = JSON.parse(await readFile(rutas.json, 'utf8'));
    assert.deepEqual(json, generarDemo(8, 123));
    const html = await readFile(rutas.pagina, 'utf8');
    assert.match(html, /Todavía no se cargaron/);
    assert.match(html, /Gessi-prueba/);
    assert.match(html, /boton.addEventListener\('click'/);
    assert.doesNotThrow(() => new Script(html.match(/<script type="module">([\s\S]*?)<\/script>/)[1]));
    const js = await readFile(rutas.archivo, 'utf8');
    assert.doesNotThrow(() => new Script(js));
});

/** Simula el contrato de IndexedDB para comprobar destino y propagación de fallos;
 * no sustituye la prueba de la transacción nativa en el navegador.
 */
test('el cargador usa Gessi-prueba, agrega sin put y comunica commit/abort', async () => {
    const { cargarDemo } = await import('./generar-ctacte-demo.mjs');
    const { runInNewContext } = await import('node:vm');
    for (const falla of [false, true]) {
        const insertadas = [];
        let cerrada = false;
        const db = {
            version: 5,
            objectStoreNames: { contains: () => true },
            close: () => { cerrada = true; },
            transaction: (nombres, modo) => {
                assert.equal(modo, 'readwrite');
                assert.deepEqual(Array.from(nombres), ['clientes', 'ctacte_movimientos', 'ctacte_imputaciones']);
                const tx = {
                    error: falla ? { name: 'ConstraintError' } : null,
                    objectStore: nombre => ({ add: fila => insertadas.push([nombre, fila.id]) }),
                };
                queueMicrotask(() => falla ? tx.onabort() : tx.oncomplete());
                return tx;
            },
        };
        const ejecutar = runInNewContext(`(${cargarDemo.toString()})`, {
            location: { hostname: 'localhost' },
            indexedDB: { open: nombre => {
                assert.equal(nombre, 'Gessi-prueba');
                const request = { result: db };
                queueMicrotask(() => request.onsuccess());
                return request;
            } },
        });
        if (falla) await assert.rejects(ejecutar(generarDemo(8)), /No se sobrescribió/);
        else {
            const resumen = await ejecutar(generarDemo(8));
            assert.equal(resumen.clientes, 8);
            assert.equal(insertadas.filter(([tabla]) => tabla === 'clientes').length, 8);
        }
        assert.equal(cerrada, true);
    }
    const remoto = runInNewContext(`(${cargarDemo.toString()})`, { location: { hostname: 'gessi.example' } });
    await assert.rejects(remoto(generarDemo(8)), /localhost/);
});
