/** Genera fixtures reproducibles y un cargador manual para IndexedDB de desarrollo.
 * No conecta a Firebase, no emite comprobantes y no modifica bases desde Node.
 */
import { fakerES as faker } from '@faker-js/faker';
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

/** Cubre escenarios comerciales con importes enteros en centavos e imputaciones
 * explícitas. La asignación usada aquí es un fixture, no una política comercial.
 */
export function generarDemo(cantidad = 48, semilla = 20261102, fechaBase = '2026-11-02T12:00:00.000Z') {
    if (!Number.isInteger(cantidad) || cantidad < 8 || cantidad > 1000 || !Number.isSafeInteger(semilla) || !Number.isFinite(Date.parse(fechaBase))) {
        throw new Error('Usar entre 8 y 1000 clientes, semilla entera y fecha ISO válida.');
    }
    faker.seed(semilla);
    const tablas = { clientes: [], ctacte_movimientos: [], ctacte_imputaciones: [] };
    const fecha = dias => new Date(Date.parse(fechaBase) - dias * 86400000).toISOString();
    const meta = { createdAt: fechaBase, updatedAt: fechaBase, _localVersion: 1,
        _deviceId: 'demo-local', _branchId: 'demo-local', _pendingSync: false };
    const ctaCte = 1 << 0; // 1
    const bloqueada = 1 << 1; // 2
    for (let i = 0; i < cantidad; i++) {
        const escenario = i % 8;
        const id = `demo-ctacte-${semilla}-${i}`;
        const nombres = faker.person.firstName();
        const apellido = faker.person.lastName();
        const total = faker.number.int({ min: 10000, max: 5000000 });
        const inmediato = Math.floor(total / 4);
        const financiado = total - inmediato;
        // 0 sin cuenta; 1 cuenta vacía; 2 deuda; 3 saldada; 4 favor;
        // 5 bloqueada; 6 inactiva; 7 excedida (límite reducido posteriormente).
        const cobro = escenario === 3 ? financiado : escenario === 4 ? financiado + 12345
            : escenario >= 5 ? Math.floor(financiado / 3) : 0;
        const saldo = escenario < 2 ? 0 : financiado - cobro;
        tablas.clientes.push({ ...meta, id, nombres, apellido, empresa: '',
            nombre: `[DEMO ${escenario}] ${nombres} ${apellido}`, iva: 'CF',
            cuit: `DEMO-${semilla}-${i}`, email: `demo-${i}@example.invalid`,
            domicilio: 'Domicilio ficticio', ciudad: 'Mendoza', provincia: 'Mendoza',
            codPostal: '5500', pais: 'Argentina', tel: '', noIngBruto: '',
            datos: escenario === 0 ? 0 : ctaCte | (escenario === 5 ? bloqueada : 0),
            categoria: 'Consumidor Final', etiquetas: ['DEMO-CTACTE'],
            fechaCreacion: fecha(180), fechaModificacion: fechaBase, usuario: 'demo-local',
            nota: 'Datos sintéticos. No usar para emisión fiscal ni sincronizar.',
            limiteCredito: escenario === 7 ? Math.floor(saldo / 2) / 100 : 0,
            diasCredito: 30, condicionPago: escenario === 0 ? 'contado' : 'credito',
            descuento: 0, saldo: saldo / 100, activo: escenario !== 6 });
        if (escenario < 2) continue;
        const facturaId = `${id}-factura`;
        const aplicado = Math.min(cobro, financiado);
        const pendiente = financiado - aplicado;
        const fechaFactura = fecha(faker.number.int({ min: 30, max: 170 }));
        tablas.ctacte_movimientos.push({ ...meta, id: facturaId, clienteId: id,
            fecha: fechaFactura, operarioId: 'demo-local', concepto: 'Factura simulada (sin validez fiscal)',
            origenId: `${id}-origen-factura`, tipo: 'factura', debeCentavos: total,
            haberCentavos: inmediato, saldoAnteriorCentavos: 0, saldoPosteriorCentavos: financiado,
            estado: pendiente === 0 ? 'saldada' : 'pago_parcial', pendienteCentavos: pendiente,
            pagosInmediatos: [{ tipo: 'efectivo', montoCentavos: inmediato }] });
        // El escenario deuda usa una factura totalmente financiada y aún adeudada,
        // manteniendo el mismo importe financiado y saldo final del fixture.
        if (escenario === 2) {
            const f = tablas.ctacte_movimientos.at(-1);
            f.debeCentavos = financiado;
            f.haberCentavos = 0;
            f.pagosInmediatos = [];
            f.estado = 'adeudada';
        }
        if (!cobro) continue;
        const cobroId = `${id}-cobro`;
        tablas.ctacte_movimientos.push({ ...meta, id: cobroId, clienteId: id,
            fecha: fecha(5), operarioId: 'demo-local', concepto: 'Cobro simulado',
            origenId: `${id}-origen-cobro`, tipo: 'cobro', debeCentavos: 0,
            haberCentavos: cobro, saldoAnteriorCentavos: financiado, saldoPosteriorCentavos: saldo,
            medio: 'transferencia', referencia: 'DEMO' });
        tablas.ctacte_imputaciones.push({ ...meta, id: `${id}-imputacion`, clienteId: id,
            cobroMovimientoId: cobroId, facturaMovimientoId: facturaId,
            montoCentavos: aplicado, fecha: fecha(5), operarioId: 'demo-local' });
    }
    return tablas;
}

/** Se serializa al archivo para ejecutar en DevTools: solo localhost y base de
 * desarrollo existente. Una única transacción comprueba vacío e inserta con add;
 * cualquier colisión/error revierte todo. No crea ni actualiza esquemas.
 */
export async function cargarDemo(tablas) {
    if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) throw new Error('Solo localhost.');
    const apertura = indexedDB.open('Gessi-prueba');
    apertura.onupgradeneeded = () => apertura.transaction.abort();
    const db = await new Promise((resolve, reject) => {
        apertura.onsuccess = () => resolve(apertura.result);
        apertura.onerror = () => reject(new Error('Abrir primero Gessi en desarrollo para crear la base v5.'));
    });
    try {
        const nombres = ['clientes', 'factura', 'ctacte', 'ctacte_movimientos', 'ctacte_imputaciones'];
        await new Promise((resolve, reject) => {
            const tx = db.transaction(nombres, 'readwrite');
            tx.oncomplete = resolve;
            tx.onabort = () => reject(new Error('Carga revertida: base no vacía, colisión o error de escritura.'));
            let restantes = nombres.length;
            for (const nombre of nombres) {
                const cuenta = tx.objectStore(nombre).count();
                cuenta.onsuccess = () => {
                    if (cuenta.result !== 0) { tx.abort(); return; }
                    if (--restantes !== 0) return;
                    for (const [tabla, filas] of Object.entries(tablas)) {
                        for (const fila of filas) tx.objectStore(tabla).add(fila);
                    }
                };
            }
        });
        console.debug('[GESSI][CTACTE] Fixtures locales cargados', Object.fromEntries(
            Object.entries(tablas).map(([tabla, filas]) => [tabla, filas.length])));
    } finally { db.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const tablas = generarDemo(Number(process.argv[2] ?? 48), Number(process.argv[3] ?? 20261102));
    const destino = process.argv[4] ?? '/tmp/gessi-ctacte-demo.js';
    await writeFile(destino, `/* Datos ficticios: ejecutar solo en un perfil de pruebas sin sincronización. */\n(${cargarDemo.toString()})(${JSON.stringify(tablas, null, 2)}).catch(() => console.error('[GESSI][CTACTE] Carga rechazada o revertida; revisar base de pruebas vacía y versión 5.'));\n`);
    console.info(`Generado ${destino}: ${tablas.clientes.length} clientes, ${tablas.ctacte_movimientos.length} movimientos.`);
}
