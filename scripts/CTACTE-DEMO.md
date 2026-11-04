# Datos de prueba de cuenta corriente

Generar con la dependencia Faker ya instalada, sin añadir paquetes:

```bash
node scripts/generar-ctacte-demo.mjs
node --test scripts/generar-ctacte-demo.test.mjs
```

Produce `/tmp/gessi-ctacte-demo.js`: 48 clientes y sus movimientos e imputaciones.
Opcionales: `node scripts/generar-ctacte-demo.mjs 80 123 /tmp/otra-demo.js`
(cantidad, semilla, destino). La misma semilla reproduce importes y nombres;
fecha base fija 02/11/2026 para facilitar comparación de pruebas.

## Cargar

1. Usar un perfil de navegador exclusivo de pruebas, sin conexión de sincronización
   a un negocio real. Los fixtures llevan `_pendingSync: false`, pero editar luego
   un cliente mediante la aplicación puede marcarlo para subir. No usar una sesión
   conectada a producción.
2. Iniciar `npm start`, abrir `http://localhost:4200` y dejar inicializar IndexedDB.
   La configuración de desarrollo usa `Gessi-prueba`; el cargador no abre `Gessi`.
3. Ejecutar el contenido del archivo generado en la consola DevTools de esa pestaña.
   También puede guardarse como Snippet en Sources. El cargador exige las cinco
   tablas comerciales vacías; si hay registros, aborta sin sobrescribirlos.
   Para repetir, usar otro perfil de pruebas vacío; no borrar datos reales.
4. Entrar en `/ctacte-cliente` y pulsar actualizar. Revisar Clientes, Movimientos,
   detalle de factura/cobro, filtros, exportación y Análisis (3/6/12 meses).
   Los clientes sin CtaCte aparecen en el listado general de Clientes, no en cartera.

Escenarios identificados por el prefijo `[DEMO n]`: 0 sin cuenta, 1 cuenta vacía,
2 deuda y factura adeudada, 3 saldada, 4 crédito a favor por cobro parcialmente
imputado, 5 bloqueada con deuda, 6 inactiva con deuda, 7 límite excedido.
Los demás casos incluyen pagos inmediatos y cobros imputados explícitamente.

No se generan documentos fiscales, filas en `factura` ni cobros legados en `ctacte`.
El histórico nuevo y Clientes concilian entre sí; las pantallas antiguas que
reconstruyen desde las tablas legadas no son el objetivo de estos fixtures.
No implementa reglas de mora, ajustes, sincronización o imputación automática.
La carga completa es atómica; una segunda ejecución se rechaza por base no vacía.
