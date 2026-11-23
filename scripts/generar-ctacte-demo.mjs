/** Genera fixtures reproducibles y un cargador manual para IndexedDB de desarrollo.
 * No conecta a Firebase, no emite comprobantes y no modifica bases desde Node.
 */
import { fakerES as faker } from '@faker-js/faker';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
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

/** Se ejecuta en el navegador del origen local de Gessi, nunca desde Node.
 * Agrega fixtures en una única transacción sin sobrescribir registros existentes.
 * Las claves únicas rechazan una segunda carga de la misma semilla y revierten todo.
 * No crea bases/tablas, no cambia versión y no accede a Firestore.
 */
export async function cargarDemo(tablas) {
    if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) throw new Error('Abrir desde el localhost donde se ejecuta Gessi.');
    const nombres = ['clientes', 'ctacte_movimientos', 'ctacte_imputaciones'];
    if (!tablas || nombres.some(nombre => !Array.isArray(tablas[nombre]))) throw new Error('Archivo de datos inválido.');
    const apertura = indexedDB.open('Gessi-prueba');
    apertura.onupgradeneeded = () => apertura.transaction.abort();
    const db = await new Promise((resolve, reject) => {
        apertura.onsuccess = () => resolve(apertura.result);
        apertura.onerror = () => reject(new Error('Abrir primero Gessi en desarrollo para inicializar Gessi-prueba. No se creó ni modificó la base.'));
        apertura.onblocked = () => reject(new Error('Cerrar otras pestañas que estén actualizando la base y volver a intentar.'));
    });
    try {
        if (db.version !== 5 || nombres.some(nombre => !db.objectStoreNames.contains(nombre))) {
            throw new Error('Se necesita Gessi-prueba versión 5 con clientes, ctacte_movimientos y ctacte_imputaciones. Abrir primero la aplicación actualizada.');
        }
        await new Promise((resolve, reject) => {
            const tx = db.transaction(nombres, 'readwrite');
            tx.oncomplete = resolve;
            tx.onabort = () => reject(new Error(tx.error?.name === 'ConstraintError'
                ? 'Carga cancelada: esta demo ya existe o hay una clave repetida. No se sobrescribió ningún registro.'
                : 'Carga revertida por un error de escritura. No se guardaron datos parciales.'));
            for (const nombre of nombres) {
                for (const fila of tablas[nombre]) tx.objectStore(nombre).add(fila);
            }
        });
        return Object.fromEntries(nombres.map(nombre => [nombre, tablas[nombre].length]));
    } finally { db.close(); }
}

/** Genera archivos temporales servidos por Angular y una página de carga explícita.
 * Devuelve las rutas para que la terminal confirme qué se creó. No carga IndexedDB.
 */
export async function generarArchivos(cantidad = 48, semilla = 20261102, destino = 'public/gessi-demo/cargar.js') {
    const tablas = generarDemo(cantidad, semilla);
    const archivo = resolve(destino);
    const carpeta = dirname(archivo);
    await mkdir(carpeta, { recursive: true });
    const json = resolve(carpeta, 'clientes-demo.json');
    const pagina = resolve(carpeta, 'cargar.html');
    // El JS sigue siendo utilizable como snippet, y su promesa devuelve el resumen.
    await writeFile(archivo, `/* Fixtures locales de Gessi-prueba. */\n(${cargarDemo.toString()})(${JSON.stringify(tablas, null, 2)});\n`);
    await writeFile(json, JSON.stringify(tablas, null, 2));
    await writeFile(pagina, `<!doctype html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Clientes de prueba · Gessi</title>
<style>body{font:16px system-ui;background:#f1f5f9;color:#172a3b;margin:0;padding:24px}main{max-width:760px;margin:30px auto;background:white;padding:clamp(18px,4vw,36px);border-radius:16px}button,a{font:inherit}button{padding:12px 18px;background:#0f79f3;color:white;border:0;border-radius:8px;cursor:pointer}button:disabled{opacity:.6}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f1f5f9;padding:16px}li{margin:10px 0}nav{display:flex;gap:20px;flex-wrap:wrap;margin-top:24px}</style>
<main><h1>Clientes de prueba</h1><p>Destino: <strong>IndexedDB → Gessi-prueba → clientes</strong>, con su histórico e imputaciones.</p>
<p>Se agregarán <strong>${cantidad} clientes ficticios</strong> (semilla ${semilla}). No se borran ni sobrescriben registros. Repetir la misma carga se rechaza.</p>
<ul><li>Sin cuenta corriente, saldo cero.</li><li>Con cuenta corriente vacía o saldada.</li><li>Con deuda o crédito a favor.</li><li>Bloqueados, inactivos y con límite excedido.</li></ul>
<p>Usar en el mismo origen de Gessi (por ejemplo localhost:4200), en un perfil de pruebas sin sincronización con un negocio real. Primero abrir Gessi para inicializar su base. Los datos llevan _pendingSync: false; editarlos luego puede activar la sincronización existente.</p>
<label><input type="checkbox" id="aislado"> Estoy en el perfil de pruebas sin sincronización real.</label><p><button id="cargar" disabled>Cargar clientes ficticios</button></p>
<pre id="estado" role="status" aria-live="polite">Datos generados. Todavía no se cargaron en IndexedDB.</pre>
<nav><a href="/clientes/listado">Ver clientes</a><a href="/ctacte-cliente">Ver cuentas corrientes</a><a href="clientes-demo.json" download>Descargar JSON</a></nav></main>
<script type="module">
const cargarDemo = ${cargarDemo.toString()};
const boton = document.getElementById('cargar');
const acuerdo = document.getElementById('aislado');
const estado = document.getElementById('estado');
acuerdo.addEventListener('change', () => { boton.disabled = !acuerdo.checked; });
boton.addEventListener('click', async () => {
    boton.disabled = true;
    estado.textContent = 'Cargando en Gessi-prueba…';
    try {
        const respuesta = await fetch('./clientes-demo.json');
        if (!respuesta.ok) throw new Error('No se encontró clientes-demo.json. Volver a ejecutar el generador.');
        const datos = await respuesta.json();
        const resumen = await cargarDemo(datos);
        estado.textContent = 'Carga completada en Gessi-prueba.\\n' + JSON.stringify(resumen, null, 2) + '\\nAbrir Clientes o actualizar la pantalla de cuenta corriente.';
    } catch (error) {
        estado.textContent = 'No se completó la carga: ' + error.message;
    } finally { boton.disabled = !acuerdo.checked; }
});
</script></html>`);
    return { archivo, json, pagina };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const rutas = await generarArchivos(Number(process.argv[2] ?? 48), Number(process.argv[3] ?? 20261102), process.argv[4]);
    process.stdout.write(`Archivos generados (todavía no cargados en IndexedDB):\n${Object.values(rutas).join('\n')}\n\nCon Gessi en desarrollo, abrir http://localhost:4200/gessi-demo/cargar.html y pulsar «Cargar clientes ficticios».\nEl archivo .test.mjs verifica los datos; no los carga.\n`);
}
