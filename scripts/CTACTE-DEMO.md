# Clientes ficticios en Gessi-prueba

`Gessi-prueba` es una **base IndexedDB del navegador**, no una carpeta ni una ruta de Firestore.
La configuración `src/environments/environment.development.ts` selecciona esa base;
`db.config.ts` define su versión 5 y la tabla `clientes`. Cada cliente se guarda por `id`.

## Generar y cargar

Desde la carpeta raíz del proyecto:

```bash
node scripts/generar-ctacte-demo.mjs
npm start
```

1. Usar un perfil de navegador de pruebas sin sincronización con un negocio real.
2. Abrir primero `http://localhost:4200` para que Gessi inicialice `Gessi-prueba`.
3. Abrir **http://localhost:4200/gessi-demo/cargar.html** en ese mismo navegador y origen.
4. Marcar la casilla de perfil de pruebas y pulsar **Cargar clientes ficticios**.
   La página informa el resultado o el error. Generar archivos no significa haberlos cargado.
5. Abrir `/clientes/listado` o `/ctacte-cliente`; recargar la vista o pulsar Actualizar.
   En DevTools → Application → IndexedDB → Gessi-prueba → clientes también se pueden comprobar.

Si Angular ya estaba iniciado y no encuentra la página nueva, reiniciar `npm start`.
Si usás otro puerto u hostname, mantener el mismo origen de Gessi en todos los pasos:
`localhost` y `127.0.0.1` no comparten IndexedDB.

## Archivos temporales generados

- `public/gessi-demo/cargar.html`: página local con botón y resultado visible.
- `public/gessi-demo/clientes-demo.json`: datos Faker para descargar/inspeccionar.
- `public/gessi-demo/cargar.js`: alternativa para ejecutar como Snippet en DevTools de Gessi.

La carpeta generada está excluida de Git. No se necesita una carpeta llamada `Gessi-prueba`.
Los archivos en `public` se sirven como recursos estáticos y pueden entrar en un build;
esta página es una herramienta local temporal, no una funcionalidad de producción.

## Escenarios

Por defecto: 48 clientes, seis de cada escenario, identificados con `[DEMO n]`.

| n | Cuenta corriente | Saldo |
|---|---|---|
| 0 | Deshabilitada | Cero |
| 1 | Habilitada sin movimientos | Cero |
| 2 | Habilitada | Deuda |
| 3 | Habilitada, saldada con cobro | Cero |
| 4 | Habilitada | Crédito a favor |
| 5 | Bloqueada | Deuda |
| 6 | Habilitada, cliente inactivo | Deuda |
| 7 | Habilitada, límite excedido | Deuda |

No se generan clientes con cuenta deshabilitada y saldo distinto de cero: contradice
la regla del proyecto. Los clientes sin cuenta aparecen en el listado de Clientes;
la cartera de cuenta corriente filtra según sus criterios existentes.

La carga agrega filas con `add`, sin sobrescribir registros presentes. Una colisión de
ID, CUIT u origen revierte toda la transacción; volver a cargar la misma semilla se
rechaza, sin duplicar saldos. No crea bases, tablas ni versiones. No borra datos.
Los fixtures llevan `_pendingSync: false`; editarlos luego desde Gessi puede marcarlos
para sincronizar. Ese flag no aísla Firebase.

El histórico nuevo usa `ctacte_movimientos` y `ctacte_imputaciones`, conciliados en centavos
con `clientes.saldo`. No genera documentos fiscales ni filas legadas en `factura`/`ctacte`.
Las pantallas antiguas basadas en esas tablas no mostrarán ese histórico.

## Opciones y pruebas

```bash
node scripts/generar-ctacte-demo.mjs 80 123
node --test scripts/generar-ctacte-demo.test.mjs
```

Argumentos: cantidad (8–1000), semilla y ruta opcional al JS. JSON y HTML se crean junto
a ese JS. La URL indicada por la terminal corresponde al destino predeterminado en
`public/gessi-demo/`; un destino externo requiere servirlo bajo el mismo origen de Gessi.
La fecha base permanece fija en 02/11/2026. El `.test.mjs` solo verifica; no carga datos.
