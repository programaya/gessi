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
