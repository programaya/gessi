# Gessi — Reglas de desarrollo y decisiones funcionales

**Actualizado:** 30/10/2026  
**Propósito:** documento acumulativo para adjuntar en futuros chats junto con `base.md` (código fuente vigente).  
**Importante:** este documento registra acuerdos y pendientes; **no implica que las funcionalidades estén implementadas**. Antes de cambiar código, contrastar siempre con la versión actual de `base.md`.

## 1. Contexto técnico y forma de trabajo

- Proyecto Gessi: aplicación Angular con plantilla Daxa, Angular Material, SCSS e IndexedDB.
- Conservar la arquitectura, servicios, modelos, rutas, estilo visual y convenciones existentes.
- Entregar modificaciones en archivos separados `.ts`, `.html` y `.scss`, preferentemente agrupados en ZIP, indicando rutas.
- Al depurar, incorporar trazas de consola útiles sin exponer información sensible.
- `base.md` es la referencia del código vigente; este documento es la referencia de **decisiones** y **pendientes**. En caso de conflicto, consultar antes de sobrescribir reglas de negocio.

## 2. Modelo Clientes

### 2.1 Campos y significados acordados

| Campo | Significado / regla |
|---|---|
| `activo` | Indica exclusivamente si el cliente está activo. **No** indica si su cuenta corriente está habilitada. |
| `datos` | Número entero que representa múltiples flags mediante operaciones de bits. |
| `saldo` | Saldo **almacenado** de cuenta corriente. Positivo = deuda; cero = sin saldo; negativo = crédito a favor. |
| `limiteCredito` | Límite máximo de deuda permitido para nuevas operaciones a cuenta corriente. |
| `diaCredito` | Cantidad de días de referencia para alertar sobre créditos pendientes, bajo la política de último cobro explicada abajo. |

**Alta de cliente:** `activo = true`, `datos = 0` (ambos flags de cuenta corriente apagados), `saldo = 0`, salvo que el diseño vigente exija otro valor para `activo`. El operario habilita expresamente cuenta corriente en casos especiales.

**Compatibilidad:** los clientes preexistentes que no tengan `saldo` deben interpretarse inicialmente con saldo cero; no sobrescribir saldos legítimos. Revisar constructores, interfaces, formularios, consultas, persistencia y sincronización. La edición de datos generales no debe sobrescribir `saldo` inadvertidamente.

### 2.2 Flags de Clientes

- `CtaCte`: cliente habilitado para comprar a cuenta corriente.
- `CtaCteBloqueada`: impide **nuevas compras a cuenta corriente** sin eliminar deuda ni impedir pagos o notas de crédito.
- Ambos flags comienzan en falso para un cliente nuevo.
- Valores tentativos de bits: `CtaCte = 1`, `CtaCteBloqueada = 2`. **Verificar primero si los bits ya tienen usos existentes; no migrar datos sin comprobarlo.**
- `activo` permanece independiente de ambos flags.
- Solo se puede deshabilitar `CtaCte` cuando `saldo` es **exactamente cero**, tanto si hay deuda positiva como si hay crédito negativo se impide la deshabilitación.
- Si se deshabilita `CtaCte`, limpiar también `CtaCteBloqueada`.
- Bloquear una cuenta corriente no cambia su saldo; desbloquearla tampoco.
- Una cuenta bloqueada puede recibir pagos y notas de crédito y seguir consultándose.
- La alerta de morosidad y el bloqueo son conceptos distintos: una alerta **no** activa automáticamente `CtaCteBloqueada` salvo futura decisión expresa.

## 3. Utilidades compartidas para flags

**Refactorización acordada, pendiente de implementación:** trasladar el manejo genérico de bits actualmente asociado a Stock a una ubicación compartida, por ejemplo `src/app/common/flags/`.

- Crear utilidades genéricas para consultar, activar, desactivar y alternar bits.
- Mantener constantes específicas por entidad (Clientes, Stock) y lógica de negocio particular fuera de las utilidades genéricas.
- **Preservar los valores numéricos existentes de los flags de Stock**, las importaciones y la compatibilidad con registros guardados.
- Revisar el código vigente antes de decidir exactamente qué clases/servicios mover: no trasladar reglas específicas de Stock a un módulo genérico.

## 4. Cuenta corriente: saldo y movimientos

### 4.1 Regla contable acordada

| Movimiento | Efecto en `Cliente.saldo` |
|---|---|
| Factura emitida a cuenta corriente | **Suma** deuda |
| Nota de débito aplicable a cuenta corriente | **Suma** deuda |
| Nota de crédito aplicable a cuenta corriente | **Resta** deuda |
| Pago/cobro recibido | **Resta** deuda |
| AJUSTE positivo | **Suma** deuda |
| AJUSTE negativo | **Resta** deuda |
| Factura de contado | No modifica cuenta corriente |
| Modificación de datos generales del cliente | No modifica cuenta corriente |

Los importes deben tratarse con precisión de centavos para evitar errores de coma flotante. Los ajustes pueden corregir residuos mínimos de redondeo y permitir dejar el saldo exactamente en cero.

### 4.2 Comprobantes fiscales

- **No implementar anulación directa de facturas fiscales ya emitidas.**
- Para corregir una factura emitida se utiliza el comprobante fiscal que corresponda: nota de crédito para reducir o revertir el importe (incluida la reversión total), nota de débito para aumentarlo.
- Una nota de débito puede contrarrestar una nota de crédito cuando corresponda.
- Conservar trazabilidad entre comprobantes originales y comprobantes de ajuste.
- Notas de débito: uso poco frecuente; notas de crédito: esporádicas. Esto **no** elimina su necesidad funcional.
- Validar las condiciones fiscales concretas cuando se implemente la emisión de comprobantes; este documento expresa la política funcional de Gessi, no sustituye la normativa aplicable.

### 4.3 Movimiento AJUSTE

- Nuevo tipo de movimiento administrativo, **positivo o negativo**, que modifica el saldo y queda registrado en la cuenta corriente.
- Registrar al menos: cliente, fecha/hora, importe con signo, motivo obligatorio, operario, saldo anterior y posterior, identificador único.
- Ejemplo: saldo `-$0,01` → ajuste positivo `+$0,01` → saldo `$0,00`.
- No modificar ni eliminar comprobantes fiscales originales; el ajuste administrativo no reemplaza una nota fiscal cuando esta corresponda.
- **Pendiente:** definir permisos, auditoría y controles de ajuste según roles existentes.

### 4.4 Integridad y sincronización

- Actualizar `Cliente.saldo` mediante un **servicio centralizado de cuenta corriente**, no desde formularios aislados.
- Registrar el movimiento y actualizar saldo de forma coherente; considerar transacciones IndexedDB y sincronización entre dispositivos.
- Evitar contabilizar dos veces una misma operación al sincronizar o reintentar; usar identificadores únicos/idempotencia.
- Mantener historial trazable; contemplar reconciliación de saldo almacenado frente a movimientos.
- **Pendiente:** diseñar la estrategia concreta según los servicios y flujos reales del código actual.

## 5. Límite de crédito

- `limiteCredito` fija el máximo saldo deudor permitido.
- Antes de **nuevas operaciones comerciales a cuenta corriente** validar: cliente activo, `CtaCte` habilitada, `CtaCteBloqueada` desactivada y que el saldo resultante no exceda `limiteCredito`.
- Ejemplo: límite $500.000, deuda $350.000 → crédito disponible $150.000.
- Pagos, notas de crédito y ajustes correctivos deben poder registrarse aunque el saldo actual exceda el límite.
- **Pendiente:** precisar cómo se aplica el límite a notas de débito correctivas, pagos mixtos, operaciones concurrentes y valor `limiteCredito = 0` (no asumir que equivale a ilimitado).

## 6. `diaCredito`, cobros parciales y alertas

- `diaCredito` expresa días desde el **último cobro**, según política operativa de Gessi, para alertar al operario si permanece deuda pendiente.
- **Decisión confirmada para pagos parciales:** por defecto, **opción A**: el pago parcial reinicia el contador de días desde el último cobro.
- **Excepción elegible por el operario en el momento del cobro:** puede optar por **mantener la antigüedad de la deuda** para ese caso puntual (opción B). La elección debe quedar registrada junto al movimiento y reflejarse en el cálculo de alertas.
- La excepción no significa bloquear automáticamente la cuenta ni modificar los comprobantes.
- Alertas propuestas: al día, próximo a vencer, vencido; mostrar deuda y fecha base de cálculo.
- **Pendiente de diseño:** fuente persistente de fecha base y lógica exacta de la opción B, especialmente si hay varias facturas pendientes, pagos parciales previos o ningún pago histórico. No implementar un cálculo ficticio a partir de la última factura sin acordarlo.
- **Pendiente de confirmación:** cuántos días antes del vencimiento se alerta; se propuso 5 días, **no fue aprobado como regla definitiva**.

## 7. Dashboard y listados de cuenta corriente (propuestas, no necesariamente implementadas)

- Listado de clientes con saldo y búsqueda por datos básicos.
- Filtros: todos, con cuenta corriente, con saldo; futuros filtros: vencidos, bloqueados, próximos a vencer.
- Selección de cliente para visualizar movimientos, inicialmente ordenados del más reciente al más antiguo.
- Indicadores propuestos: deuda total, clientes con deuda, crédito disponible, vencidos, próximos a vencer, bloqueados, excedidos de límite y saldos a favor.
- Distinguir los indicadores aprobados de las sugerencias visuales; confirmar alcance al implementar cada pantalla.

## 8. Secuencia sugerida de implementación

1. Auditar el código vigente de Clientes, Stock, IndexedDB y sincronización en `base.md`.
2. Corregir el soporte del campo `saldo` en modelo, creación, lectura y edición, sin afectar registros existentes.
3. Refactorizar utilidades de flags a `common/flags/` conservando compatibilidad con Stock.
4. Incorporar `CtaCte` y `CtaCteBloqueada` y sus validaciones en el formulario de Clientes.
5. Crear/ajustar servicio central de movimientos y actualización del saldo.
6. Integrar facturación, pagos, notas de crédito/débito y ajustes cuando existan sus respectivos módulos.
7. Incorporar límite de crédito, control temporal de `diaCredito`, elección por pago parcial y alertas.
8. Completar dashboards, filtros y auditoría; probar concurrencia y sincronización.

La secuencia es orientativa: **no modificar módulos aún no discutidos o no disponibles sin revisar sus dependencias**.

## 9. Decisiones aún abiertas

- Asignación definitiva de bits tras verificar datos actuales de `Cliente.datos`.
- Política exacta para límite de crédito igual a cero y notas de débito.
- Cómo almacenar y calcular la antigüedad conservada cuando el operario elige la excepción B.
- Umbral de alerta previa a vencimiento y canales de aviso.
- Permisos para ajustes y trazabilidad de autorizaciones.
- Reglas de conciliación/sincronización y tratamiento de operaciones duplicadas.
- Confirmar si se permiten saldos negativos por pagos en exceso y cómo se imputan a operaciones futuras (sin alterar la regla de deshabilitar solo con saldo cero).

## 10. Instrucciones para el próximo chat

Adjuntar **ambos** archivos: `base.md` (exportación actualizada del código) y `GESSI_REGLAS_DESARROLLO.md` (este documento, también actualizado).

Indicar al asistente:

> Continuemos el proyecto Gessi. Usá `base.md` como fuente del código actual y `GESSI_REGLAS_DESARROLLO.md` como registro de decisiones y pendientes. Antes de modificar componentes, verificá su implementación real y no des por implementado lo que el documento marca como pendiente. Conservá la arquitectura existente y entregá cambios en archivos `.ts`, `.html`, `.scss`, preferentemente en ZIP. Si durante el trabajo acordamos reglas nuevas, actualizá también el documento de reglas.

**Mantenimiento:** al terminar cada sesión relevante, actualizar la fecha, agregar nuevas decisiones y marcar qué se implementó realmente. No eliminar pendientes por el solo hecho de haberlos conversado.

## Norma permanente GESSI-DEV-001 (30/10/2026)
Todo archivo creado o modificado deberá documentar propósito, responsabilidades, reglas de negocio, funciones no triviales, parámetros, dependencias y advertencias de compatibilidad. Mantener un registro de cambios relevante en la documentación del proyecto. Durante desarrollo incorporar trazas `console.debug/log/warn/error` con prefijos `[GESSI][MODULO]`, sin datos personales ni credenciales. Preparar la desactivación de logs detallados en producción. Los cambios se entregarán con rutas y notas de pruebas.

**Pago parcial y `diasCredito`:** por defecto reinicia el contador desde el último cobro; el operario podrá elegir puntualmente conservar la antigüedad anterior. Esta funcionalidad queda pendiente de desarrollo.

**Estado de esta entrega:** se preparó el modelo de Clientes y la infraestructura compartida de flags, pero NO se integraron todavía formularios, saldo transaccional, sincronización ni alertas.
