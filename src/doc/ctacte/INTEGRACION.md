# Integración de cuentas corrientes en Gessi Angular 19

## 1. Archivos nuevos
Copiar la carpeta `src/app` de este paquete dentro de `gessi/src/app`.

## 2. IndexedDB: `src/app/DBase/indexedDB/db.config.ts`
Agregar import:
```ts
import { ctactePagoEsquema } from '@dbTabla/ctacte-pago.model';
```
Cambiar `version: 4` por `version: 5` y agregar `ctactePagoEsquema` al arreglo `objectStoresMeta`.

## 3. Migraciones: `src/app/DBase/indexedDB/db-migracion.ts`
Agregar dentro del objeto devuelto por `Migracion()`:
```ts
5: (_db: IDBDatabase, _transaction: IDBTransaction) => {
  // El store ctacte_pagos es creado desde objectStoresMeta por ngx-indexed-db.
},
```
Verificar el comportamiento de ngx-indexed-db de la versión instalada en el proyecto, y hacer respaldo antes de migrar.

## 4. Sincronización: `src/app/DBase/sync/sync.coleccion.ts`
Agregar al arreglo:
```ts
{
  name: 'ctacte_pagos',
  options: { isGlobal: true, rol: 'admin' }
}
```
El nombre debe coincidir con la colección usada en las reglas de Firestore. Revisar las reglas antes de activar este store.

## 5. Rutas Angular
En el arreglo de rutas correspondiente:
```ts
{
  path: 'cuentas-corrientes',
  loadComponent: () => import('./cuenta-corriente/dashboard/ctacte-dashboard.component')
    .then(m => m.CtaCteDashboardComponent)
},
{
  path: 'cuentas-corrientes/:clienteId',
  loadComponent: () => import('./cuenta-corriente/cliente/ctacte-cliente.component')
    .then(m => m.CtaCteClienteComponent)
}
```
En `provideRouter(routes, withComponentInputBinding())` habilitar el binding de parámetros de ruta a inputs. Si ya está configurado, no repetirlo.

## 6. Integración con facturación (obligatoria)
Cuando se confirma una factura para un cliente habilitado para cuenta corriente, agregar a `factura.pagos` una línea con:
```ts
{ tipo: 'ctacte', descripcion: 'Cuenta corriente', monto: importeFinanciado }
```
`importeFinanciado` es el importe total o parcial que queda a crédito; no incluir allí lo abonado con efectivo u otros medios.
**Importante**: incorporar esta asignación en el flujo existente antes de `salvaFactura()` y evitar confirmar dos veces la misma factura. Las facturas anuladas o borradores no se consideran.

## 7. Flag de cliente
En `ctacte.service.ts`, `habilitado()` usa `condicionPago === 'credito'` como alternativa provisoria. Si el flag verdadero está dentro del bitmask `datos`, reemplazar esa función con la máscara real. No adivinar el valor del bit.

## 8. Limitaciones antes de producción
- No hay imputación de pagos a facturas específicas; la deuda vencida es estimada y se aplica el total cobrado contra lo más antiguo. Para vencimiento contable exacto hay que registrar imputaciones.
- Los pagos no se reflejan automáticamente en `caja`: definir si corresponden a una caja abierta y registrar el ingreso allí con operación atómica o reconciliable.
- El sistema actual de sincronización de Gessi tiene riesgos de concurrencia y eliminaciones identificados previamente. No activar sincronización de pagos sin resolverlos.
- No se incluyen notas de crédito, anticipos, intereses ni reversión de pagos; para ellos se necesita definir reglas de negocio.
- Validación de límite de crédito y permisos del usuario deben ejecutarse en el flujo de facturación y, para planes sincronizados, validarse también del lado del servidor.
- Es una implementación inicial para integrar y probar; no se ha compilado contra el proyecto original porque el adjunto es una exportación Markdown de los fuentes, no un workspace Angular instalable.
