# GESSI — REGLAS DE DESARROLLO Y DECISIONES FUNCIONALES

Actualizado: 01/11/2026

## 08/11/2026 — Dashboard de cuenta corriente de clientes

- Archivos: `src/app/ctacte-cliente/dashboard/ctacte-dashboard.component.ts`, `.html`, `.scss` (nuevos); `src/app/ctacte-cliente/ctacte-cliente.component.ts`, `.html`; este documento.
- El orden definitivo solicitado es Dashboard (0), Clientes (1), Movimientos (2) y Análisis (3). Dashboard se muestra al ingresar a `/ctacte-cliente`. Se actualizan los accesos a clientes, detalle y análisis para respetar estos índices.
- El hijo consulta el snapshot del servicio compartido: no agrega lecturas, escrituras, cambios de modelos, esquema ni sincronización. Se conserva la carga única al ingresar.
- Ocho tarjetas basadas en la referencia visual: deuda total, clientes con deuda, créditos a favor, vencidos, próximos a vencer, cuentas bloqueadas, excedidos y clientes con Cta. Cte. Los dos indicadores de vencimiento se presentan expresamente sin definir, conforme a las reglas pendientes de mora; no muestran cero ficticio.
- Bloqueadas y excedidas son conteos independientes del estado principal y del campo activo. Límite cero significa sin límite. Los saldos ausentes/no finitos se excluyen de los importes y se informa su cantidad.
- El gráfico circular compara magnitudes de deuda y crédito a favor, usando los totales existentes en centavos; no clasifica importes por vencimiento ni presenta deuda neta como deuda total. La evolución queda con explicación visible hasta disponer de apertura conciliada y registro continuo. No se agrega selector de período sin serie disponible.
- Se agregan estados de carga, error y cartera vacía; estilos con cuatro, dos o una columna según ancho, compatibles con las variables del tema Daxa.
- Prueba manual: ingresar al módulo, comprobar apertura en Dashboard, comparar totales con Análisis, usar Ver clientes, abrir un cliente y volver a Dashboard; revisar móvil, tablet y escritorio, además de cartera vacía y saldo desconocido.
- Verificación: `npm run build -- --configuration development` generó correctamente bundles y 27 rutas prerenderizadas; advertencias existentes de imports, Sass, HttpClient SSR y caso duplicado en impresión. `git diff --check` sin errores. Sin ejecución de Karma ni QA visual autenticado.
- Pendientes: QA visual en sesión autenticada; reglas de fecha base/aviso de mora e integración de la serie histórica conciliada. No se consideran implementadas por agregar el dashboard.

## 06/11/2026 — Carga de consulta al ingresar a Cta. Cte. de clientes

- Archivo modificado: `src/app/ctacte-cliente/ctacte-cliente.component.html`.
- Se retira el botón Actualizar. La consulta de clientes y movimientos de IndexedDB se mantiene únicamente al ingresar a la pantalla, mediante el `ngOnInit` existente del padre; cambiar pestañas o filtros no vuelve a leer la base.
- Para consultar cambios posteriores se debe salir de la pantalla y volver a ingresar. No cambia la persistencia ni la sincronización.
- Verificación: build Angular de desarrollo correcto (con advertencias existentes del proyecto) y `git diff --check` sin errores en los archivos afectados.
- Pendiente: comprobar visualmente en sesión autenticada la entrada, navegación entre pestañas y reingreso.

## 06/11/2026 — Apertura de Chrome en desarrollo

- Archivo: `package.json`, script `start`.
- `npm start` ejecuta `BROWSER=google-chrome ng serve --open` para abrir la aplicación al quedar disponible el servidor de desarrollo tras la compilación inicial.
- Se utiliza el soporte de apertura de Angular/Vite y el ejecutable `google-chrome`, comprobado en el entorno Linux actual; no se agregan dependencias. La asignación de variable utiliza sintaxis de shell POSIX (Linux/macOS); Windows requiere adaptación.
- Verificación: JSON válido, opción `--open` y variable `BROWSER` comprobadas en las dependencias instaladas. Pendiente comprobar la apertura gráfica desde la terminal del usuario; no se inició una instancia adicional del servidor.

## Propósito

Este documento conserva las reglas de negocio y las decisiones
de arquitectura acordadas para el proyecto Gessi.

IMPORTANTE:
Las reglas documentadas no necesariamente están implementadas.

Antes de modificar código, comprobar el estado real del proyecto.
No considerar implementada una funcionalidad solo porque figura aquí.

---

# 1. CONTEXTO TÉCNICO

Gessi es una aplicación Angular que utiliza:

- Angular Material.
- Plantilla Daxa.
- SCSS.
- IndexedDB.
- Servicios de sincronización.
- Formularios y servicios propios del proyecto.

La versión exacta de Angular y las dependencias deben
verificarse en package.json.

Se debe conservar la arquitectura existente y evitar
modificaciones innecesarias.

---

# 2. MODELO CLIENTES

## 2.1 Campo activo

El campo activo representa exclusivamente el estado del cliente.

activo = true:
Cliente activo.

activo = false:
Cliente inactivo.

No indica si la cuenta corriente está habilitada o bloqueada.

## 2.2 Campo datos

El campo datos es un entero utilizado para almacenar flags.

Los flags de cuenta corriente son:

export const FlagsCliente = {
    CtaCte:          1 << 0, // 1
    CtaCteBloqueada: 1 << 1, // 2
} as const;

Antes de utilizarlos en datos existentes, verificar que
esos bits no estén ocupados por funcionalidades anteriores.

## 2.3 Alta de clientes

Un cliente nuevo tendrá inicialmente:

activo = true
datos = 0
saldo = 0

Por defecto:

- Cuenta corriente deshabilitada.
- Cuenta corriente no bloqueada.
- Saldo cero.

La cuenta corriente solo se habilita expresamente
por decisión del operario.

## 2.4 Campo saldo

El saldo estará almacenado en la tabla Clientes.

Saldo positivo:
El cliente tiene deuda.

Saldo cero:
El cliente no tiene deuda ni crédito a favor.

Saldo negativo:
El cliente tiene crédito a favor.

El saldo no se modifica desde el formulario de Clientes.

Los cambios de saldo deben realizarse mediante movimientos
de cuenta corriente registrados y auditables.

Los clientes antiguos sin campo saldo deben tratarse
de manera compatible, sin sobrescribir saldos legítimos.

---

# 3. FLAGS DE CUENTA CORRIENTE

## 3.1 CtaCte

Indica que el cliente está habilitado para operar
con cuenta corriente.

Si está desactivado, no se permiten nuevas compras
a cuenta corriente.

## 3.2 CtaCteBloqueada

Indica que la cuenta corriente está bloqueada
para nuevas compras a crédito.

No elimina la deuda existente.

No impide:

- Recibir pagos.
- Emitir notas de crédito cuando corresponda.
- Consultar movimientos.
- Realizar correcciones administrativas autorizadas.

## 3.3 Deshabilitar cuenta corriente

REGLA OBLIGATORIA:

Solo se permite deshabilitar CtaCte cuando saldo = 0.

No se permite si:

saldo > 0
saldo < 0

Es decir, tampoco puede deshabilitarse cuando existe
un crédito a favor del cliente.

Si se deshabilita CtaCte, también debe desactivarse
CtaCteBloqueada.

## 3.4 Bloquear cuenta corriente

El operario puede bloquear una cuenta corriente
para impedir nuevas compras a crédito.

Bloquear o desbloquear no modifica el saldo.

La alerta por vencimiento y el bloqueo son independientes.

No se bloqueará automáticamente por mora
sin una decisión funcional expresa.

---

# 4. MOVIMIENTOS DE CUENTA CORRIENTE

## 4.1 Operaciones

FACTURA A CUENTA CORRIENTE:
Suma al saldo.

NOTA DE DÉBITO:
Suma al saldo cuando corresponde a cuenta corriente.

NOTA DE CRÉDITO:
Resta del saldo cuando corresponde a cuenta corriente.

PAGO / COBRO:
Resta del saldo.

AJUSTE POSITIVO:
Suma al saldo.

AJUSTE NEGATIVO:
Resta del saldo.

FACTURA DE CONTADO:
No modifica el saldo de cuenta corriente.

EDICIÓN DE DATOS GENERALES:
No modifica el saldo.

## 4.2 Comprobantes fiscales

No se debe implementar la anulación directa
de facturas fiscales ya emitidas.

Para corregir una factura emitida se utilizan
los comprobantes fiscales correspondientes.

Nota de crédito:
Reduce o revierte el importe de una factura.

Puede utilizarse para compensar totalmente una factura
cuando corresponde su reversión.

Nota de débito:
Incrementa el importe facturado cuando corresponde.

También puede utilizarse para contrarrestar una
nota de crédito cuando corresponda.

Conservar la relación y trazabilidad entre comprobantes.

Verificar la normativa fiscal aplicable antes
de implementar su emisión.

## 4.3 Movimiento AJUSTE

Se incorpora el movimiento administrativo AJUSTE.

Puede tener importe positivo o negativo.

Su finalidad es corregir diferencias de cuenta corriente,
incluidos residuos mínimos de redondeo.

Ejemplo:

Saldo anterior: -$0,01
Ajuste positivo: +$0,01
Saldo posterior: $0,00

Cada ajuste debe registrar:

- Identificador único.
- Cliente.
- Fecha y hora.
- Operario responsable.
- Motivo obligatorio.
- Importe con signo.
- Saldo anterior.
- Saldo posterior.

El ajuste debe quedar registrado en el historial.

No modifica ni elimina comprobantes fiscales originales.

No reemplaza notas de crédito o débito cuando
corresponda emitir un comprobante fiscal.

PENDIENTE:
Definir permisos específicos y controles de auditoría.

---

# 5. INTEGRIDAD DEL SALDO

El saldo se almacena en Clientes.

Su actualización debe centralizarse en un servicio
de cuenta corriente.

Requisitos:

- Registrar movimientos.
- Actualizar saldo de forma coherente.
- Utilizar precisión de centavos.
- Evitar errores de coma flotante.
- Evitar duplicar movimientos durante sincronización.
- Contemplar operaciones concurrentes.
- Preservar historial.
- Permitir conciliación entre saldo y movimientos.

IMPORTANTE:

La edición del formulario de Clientes no debe
sobrescribir un saldo actualizado por otro proceso.

No cambiar el esquema de IndexedDB ni la sincronización
sin analizar primero su funcionamiento real.

PENDIENTE:
Diseñar e implementar la estrategia transaccional
conforme a los servicios existentes.

---

# 6. LÍMITE DE CRÉDITO

## 6.1 Campo limiteCredito

Representa el máximo saldo deudor permitido.

Ejemplo:

Límite de crédito: $500.000
Deuda actual: $350.000
Crédito disponible: $150.000

Una nueva compra a cuenta corriente no debe
hacer que la deuda supere el límite.

## 6.2 Validaciones

Antes de autorizar una nueva compra a cuenta corriente:

- Verificar que el cliente esté activo.
- Verificar que CtaCte esté habilitada.
- Verificar que CtaCteBloqueada esté desactivada.
- Verificar que el saldo resultante no supere limiteCredito.

Las operaciones que reducen deuda deben poder
registrarse aunque el cliente haya excedido el límite.

PENDIENTE:

Definir el tratamiento de:

- Notas de débito correctivas.
- Operaciones concurrentes.

Decisión confirmada el 01/11/2026: limiteCredito = 0 significa sin límite.
Solo la porción financiada de un pago mixto incrementa la deuda.

---

# 7. DÍAS DE CRÉDITO

## 7.1 Campo diaCredito

Representa la cantidad de días utilizada
para controlar la deuda pendiente.

La política general acordada toma como referencia
el último cobro recibido.

Si existe deuda pendiente y se supera el plazo,
el sistema deberá alertar al operario.

## 7.2 Pago parcial

REGLA CONFIRMADA:

Por defecto, cualquier pago parcial reinicia
el contador de días desde el último cobro.

EXCEPCIÓN:

En el momento de registrar un cobro,
el operario podrá decidir mantener la antigüedad
de la deuda para ese caso particular.

La elección deberá quedar registrada.

Ejemplo:

Deuda: $100.000
Días de crédito: 30
Antigüedad actual: 25 días
Pago recibido: $1.000

Comportamiento predeterminado:
Reiniciar el contador de 30 días.

Comportamiento excepcional:
Conservar la antigüedad anterior.

PENDIENTE:

Diseñar cómo almacenar la fecha base
y la decisión del operario.

También debe resolverse el cálculo cuando:

- Existen varias facturas pendientes.
- Hay varios pagos parciales.
- El cliente nunca realizó un pago.

## 7.3 Alertas

Se proponen los siguientes estados:

- Sin deuda.
- Al día.
- Próximo a vencer.
- Vencido.
- Bloqueado.

Las alertas no deben modificar automáticamente
el flag CtaCteBloqueada.

PENDIENTE:

- Definir el umbral de aviso previo al vencimiento.
- Se propusieron cinco días, pero no está confirmado.
- Definir dónde se muestran las alertas.
- Implementar cálculo con datos reales.

---

# 8. FORMULARIO DE CLIENTES

## 8.1 Arquitectura

Debe reproducir el patrón existente de Stock:

- Componente padre.
- Componentes hijos por pestaña.
- Servicio compartido del formulario.

El componente padre coordina:

- Carga del cliente.
- Estado del formulario.
- Validaciones generales.
- Guardado.
- Navegación.
- Comunicación entre pestañas.

Los componentes hijos administran
su sección del formulario.

No deben realizar guardados independientes
que puedan provocar inconsistencias.

## 8.2 Pestaña General

Debe conservar los campos y funcionalidades
existentes en el formulario original de Clientes.

No eliminar:

- Validaciones existentes.
- Búsquedas.
- Integración con AFIP, si está presente.
- Eventos y comportamiento del formulario.
- Estilos originales sin necesidad.

## 8.3 Pestaña Cta. Cte.

Debe contener:

- Habilitación de cuenta corriente.
- Bloqueo de cuenta corriente.
- Límite de crédito.
- Días de crédito.
- Saldo actual, solo lectura.

Validar que no pueda deshabilitarse CtaCte
si el saldo es distinto de cero.

No permitir editar saldo desde esta pestaña.

Mantener el estilo Daxa/Angular Material.

## 8.4 Archivos

Mantener archivos separados:

- .ts
- .html
- .scss

Respetar los nombres, selectores, rutas
y dependencias reales del proyecto.

---

# 9. FLAGS COMPARTIDOS

La lógica genérica de flags debe ubicarse
en una carpeta común, por ejemplo:

src/app/common/flags/

Las operaciones genéricas incluyen:

- Consultar un flag.
- Activar un flag.
- Desactivar un flag.
- Alternar un flag.

Los flags específicos de Stock y Clientes
deben permanecer separados.

## 9.1 Notación obligatoria

GESSI-DEV-002:

Utilizar siempre:

1 << n

Acompañado por su valor decimal.

Ejemplo:

export const FlagsTipoProducto = {
    gestionaStock:   1 << 0,  // 1
    esServicio:      1 << 1,  // 2
    esFabricado:     1 << 2,  // 4
    esMateriaPrima:  1 << 3,  // 8
} as const;

Conservar todos los bits originales de Stock,
incluidos los no mostrados en este ejemplo.

No renumerar posiciones existentes.

Mantener compatibilidad con importaciones anteriores.

---

# 10. DASHBOARD Y LISTADOS

Funcionalidades propuestas:

- Listado de clientes con saldo.
- Búsqueda por datos básicos.
- Filtro por cuenta corriente.
- Filtro por saldo.
- Filtro por bloqueados.
- Filtro por vencidos.
- Filtro por próximos a vencer.
- Movimientos ordenados del más reciente al más antiguo.

Indicadores propuestos:

- Deuda total.
- Clientes con deuda.
- Crédito disponible.
- Clientes vencidos.
- Clientes próximos a vencer.
- Cuentas bloqueadas.
- Clientes excedidos del límite.
- Créditos a favor.

PENDIENTE:
Comprobar qué indicadores y filtros ya existen
en el código actual.

---

# 11. NORMAS PERMANENTES

## GESSI-DEV-001

Todo código creado o modificado debe documentarse.

Incluir:

- Propósito y responsabilidades.
- JSDoc para funciones relevantes.
- Parámetros y resultados.
- Reglas de negocio.
- Dependencias importantes.
- Advertencias de compatibilidad.
- Cambios significativos.

Solo durante pruebas o depuración puntual se permiten trazas temporales; retirarlas al finalizar:

- console.debug
- console.log
- console.warn
- console.error

Utilizar prefijos:

[GESSI][CLIENTES]
[GESSI][CTACTE]
[GESSI][STOCK]

No registrar datos sensibles.

Evitar trazas excesivas en producción.

## GESSI-DEV-002

Todos los flags deben utilizar:

1 << n

Indicar el valor decimal mediante comentarios.

No cambiar posiciones existentes sin migración.

---

# 12. FUNCIONALIDADES PENDIENTES

- Confirmar asignación definitiva de bits en Clientes.
- Completar y verificar la arquitectura padre/hijos.
- Proteger saldo durante edición de Clientes.
- Revisar IndexedDB y sincronización.
- Implementar servicio centralizado de movimientos.
- Integrar facturas a cuenta corriente.
- Integrar notas de crédito y débito.
- Integrar pagos.
- Implementar ajustes administrativos.
- Aplicar límite de crédito.
- Implementar control de diaCredito.
- Permitir elección del operario en pagos parciales.
- Implementar alertas.
- Completar dashboard y filtros.
- Probar sincronización y operaciones concurrentes.

Estas tareas deben revisarse contra el código real:
algunas podrían estar parcialmente implementadas.

---

# 13. MANTENIMIENTO DEL DOCUMENTO

Al finalizar cada etapa:

1. Registrar fecha.
2. Enumerar archivos modificados.
3. Describir funcionalidades implementadas.
4. Registrar decisiones nuevas.
5. Registrar pruebas realizadas.
6. Mantener pendientes actualizados.

No marcar una funcionalidad como implementada
sin verificarla en el repositorio.

Este documento debe acompañar la evolución de Gessi.
---

## Registro de implementación — 31/10/2026: formulario de Clientes

### Archivos afectados

- `src/app/clientes/clientes-form/clientes-form.component.ts` y `.html`: padre coordinador; conserva selector y ruta, agrega pestañas y guardado único.
- `src/app/clientes/clientes-form/clientes.form.service.ts`: nuevo estado por instancia, registro de formularios y composición de campos editables.
- `src/app/clientes/clientes-form/form-gral/clientes-form-gral.component.ts`, `.html`, `.scss`: nueva sección General extraída del formulario existente; control estable de etiquetas y restauración del tipo persona/empresa.
- `src/app/clientes/clientes-form/form-ctacte/clientes-form-ctacte.component.ts`, `.html`, `.scss`: nueva sección con flags, límite, `diasCredito` y saldo solo lectura.
- `src/app/DBase/indexedDB/clientes.service.ts`: nuevo `guardarFormulario`, con lectura/composición/escritura en una transacción local; confirma antes de notificar sincronización. Mantiene contratos anteriores para otros consumidores.
- `src/app/common/flags/flags-cliente.ts`: comentarios decimales y comprobación estricta de saldo cero, rechazando también saldos no finitos o ausentes.
- `src/app/clientes/clientes-form/clientes.form.service.spec.ts`: pruebas de validación de secciones, flags, saldo positivo/negativo, saldo concurrente y registros históricos.

### Alcance y compatibilidad

- Se conserva el campo persistido `diasCredito` (plural); corresponde a `diaCredito` mencionado en las reglas. No se renombra ni migra.
- Los hijos no guardan registros. El servicio compartido excluye saldo del parche editable y aplica máscaras sobre los flags del registro vigente.
- La actualización transaccional preserva el saldo local vigente; NO resuelve todavía conflictos remotos ni las escrituras completas realizadas por SyncService.
- Los clientes con saldo ausente/no finito o con `condicionPago = credito` sin flag CtaCte conservan los interruptores sin edición, hasta resolver compatibilidad y conciliación. Es una protección provisional, no una migración de reglas históricas.
- El formulario no cambia `condicionPago`, no recalcula saldos y no agrega alertas. Los flags se guardan como preferencias; la integración operativa con facturación/cobros continúa pendiente.
- La búsqueda CUIT/DNI conserva su conexión existente. No se activa el autocompletado fiscal que estaba desconectado.
- El índice único de CUIT rechaza duplicados dentro de la transacción; no se usa la antigua comprobación asíncrona que devolvía false anticipadamente.
- No se modificaron esquema, versión IndexedDB, dependencias, Stock ni protocolo de sincronización.

### Verificación y prueba manual

- TypeScript de aplicación: `tsc -p tsconfig.app.json --noEmit --incremental false`, correcto.
- Build de desarrollo: `npm run build -- --configuration development`, correcto; advertencias de imports, Sass y configuración SSR presentes en el proyecto.
- Karma/ChromeHeadless: no ejecutó pruebas; el sandbox rechazó abrir el puerto 9876 y no se autorizó ejecución fuera del sandbox.
- Comprobación TypeScript aislada del nuevo spec: correcta (no equivale a ejecutar sus pruebas).
- Comprobación general de specs: errores en specs existentes de padrón (`API_URL`, `DatosFisicas`) y sonido (`SonidoService`), ajenos a este cambio.
- Prueba manual pendiente: iniciar con `npm start`, abrir `/clientes/edita-cliente/nuevo`, completar persona y empresa, editar etiquetas, recorrer ambas pestañas y guardar. Reabrir y comprobar persistencia.
- Comprobar CUIT duplicado, activo independiente de flags, bloqueo/desbloqueo sin cambio de saldo, deshabilitación con saldo cero y rechazo con deuda/crédito a favor. Usar datos de prueba para revisar saldos; nunca editarlos desde este formulario.

### Pendientes

- Ejecutar las pruebas automatizadas y realizar QA visual/interactivo en sesión autenticada.
- Confirmar ocupación histórica de bits y política de conversión de `condicionPago`.
- Conciliar saldos persistidos/calculados y definir tratamiento de saldos ausentes.
- Revisar desfase `ctacte`/`ctacte_pagos`, concurrencia remota e idempotencia de movimientos.
- Integrar flags con facturación y cobros, decidir límite cero y demás reglas pendientes; no se consideran implementadas por agregar la pestaña.


## Ajuste visual — 31/10/2026: barra de acciones de Clientes

- Archivos: `src/app/clientes/clientes-form/clientes-form.component.html` y `.ts`.
- Se incorpora una tarjeta Angular Material con las clases Daxa existentes alrededor de las acciones, encima de las pestañas.
- SALVAR se alinea al extremo derecho mediante flex, con el espaciado interno de la tarjeta.
- Se importa MatCardModule en el padre standalone. No cambian reglas de negocio ni persistencia.
- Verificación: build de desarrollo Angular correcto; git diff --check sin errores. Comprobación visual en la sesión del usuario pendiente.


## Corrección — 31/10/2026: activación de Cta. Cte. en clientes históricos

- Archivos: `form-ctacte/clientes-form-ctacte.component.ts` y `.html`, y `clientes.form.service.spec.ts`, dentro de `src/app/clientes/clientes-form/`.
- Se retira la restricción provisional que impedía editar los interruptores por saldo ausente o por `condicionPago = credito` sin flag. Esta corrección reemplaza esa protección descrita en el registro anterior.
- Activar CtaCte es una acción explícita del operario, permitida para clientes anteriores sin modificar ni inicializar su saldo ni convertir automáticamente condicionPago.
- La deshabilitación sigue exigiendo saldo finito exactamente cero, tanto en memoria como sobre el registro vigente al guardar. Saldo desconocido no equivale a cero.
- El bloqueo se puede editar en cuentas habilitadas; no cambia saldo ni activo.
- Se informa saldo desconocido sin bloquear la activación y sin presentar un cero ficticio.
- Se añade regresión para activar un cliente histórico con crédito, bits ajenos y saldo ausente, verificando su conservación y el rechazo de deshabilitación. Se crea también `form-ctacte/clientes-form-ctacte.component.spec.ts` para comprobar los interruptores reales.
- La comprobación TypeScript aislada de ambos specs es correcta; no equivale a ejecutarlos.
- Verificación: build de desarrollo correcto y git diff --check sin errores. Pruebas Karma pendientes por la restricción ya documentada; no se vuelve a solicitar ejecución fuera del sandbox.


## Ajuste visual — 31/10/2026: distribución de Cta. Cte.

- Archivos: `src/app/clientes/clientes-form/form-ctacte/clientes-form-ctacte.component.ts`, `.html` y `.scss`.
- Interruptores en columna izquierda, habilitación arriba y bloqueo debajo; límite y días de crédito apilados en columna derecha. En pantallas pequeñas se usa una sola columna.
- Se retiran párrafos explicativos permanentes y se incorporan tooltips Material sobre los controles y el saldo; los errores de validación continúan visibles.
- SALDO aparece en un recuadro informativo con tipografía grande y color Daxa, sin control editable. Un saldo histórico desconocido se muestra como «No disponible», sin asignarle cero.
- No se modifican reglas de negocio, flags ni persistencia.
- Verificación: build Angular de desarrollo correcto y git diff --check sin errores; revisión visual en la sesión del usuario pendiente.


## Decisiones y cambios — 31/10/2026: migración gradual de saldo y presentación responsive

### Reglas confirmadas por el usuario

- Al abrir un cliente existente para editarlo, si no posee el campo saldo, se crea y persiste saldo = 0 automáticamente. Esto reemplaza el tratamiento anterior de «No disponible» para campos ausentes.
- La migración ocurre al abrir, aunque se abandone el formulario sin guardar otros cambios. No afecta saldos existentes, positivos, negativos ni cero.
- Límite y días de crédito son opcionales. Se muestran vacíos si no se ingresaron o su valor persistido es cero. Al vaciarlos se conserva el contrato numérico existente persistiendo cero; esto NO define crédito ilimitado ni implementa autorización de compras.
- Todas las pantallas del proyecto deben ser responsive. Esta obligación se incorpora también a AGENTS.md para trabajo futuro; no implica que se haya auditado toda la aplicación en esta etapa.

### Archivos y comportamiento

- `src/app/DBase/indexedDB/clientes.service.ts`: `abrirClienteParaEdicion` relee y migra dentro de una transacción readwrite, confirma antes de devolver el registro y prepara/notifica sincronización únicamente cuando agrega saldo. Es idempotente localmente. Un saldo presente inválido produce error, nunca se reemplaza silenciosamente por cero.
- `src/app/clientes/clientes-form/clientes-form.component.ts`: usa la apertura con migración antes de inicializar las secciones.
- `src/app/clientes/clientes-form/form-ctacte/clientes-form-ctacte.component.ts`, `.html`, `.scss`: controles opcionales y de hasta 280px, con ancho adaptable; saldo con enteros grandes y centavos pequeños en superíndice, formato argentino y monto completo accesible.
- `src/app/DBase/indexedDB/clientes-saldo.spec.ts`: pruebas de ausencia, conservación exacta, idempotencia y rechazo de valores inválidos.
- `src/app/clientes/clientes-form/form-ctacte/clientes-form-ctacte.component.spec.ts`: casos adicionales de controles vacíos y presentación del saldo negativo.
- No se cambia versión/esquema IndexedDB ni protocolo remoto. La protección local no resuelve las limitaciones previas de reconciliación entre dispositivos.

### Verificación

- Build Angular de desarrollo correcto; compilación TypeScript aislada de los specs correcta; git diff --check sin errores. Karma no ejecutado por la restricción previamente documentada.
- QA pendiente en móvil, tablet y escritorio. Probar abrir un cliente sin saldo, reabrir sin guardar y comprobar saldo cero persistido; verificar que clientes con saldo existente lo conserven.


## Ajuste visual — 31/10/2026: centavos del total en Factura

- Archivos: `src/app/factura/emitir/forma/comprobante-forma.component.html` y `.scss`.
- El total principal conserva el formato y redondeo existentes (`toFixed(2)`); sus centavos aparecen a mitad de tamaño y en superíndice, con monto completo accesible.
- Se conserva el color del tema y se permite ajustar el texto al ancho disponible. No cambian cálculo, importes, pagos ni emisión fiscal.
- Verificación: build de desarrollo correcto y git diff --check sin errores; revisión visual en sesión autenticada pendiente.


## Implementación — 01/11/2026: facturas, pagos mixtos y límites opcionales

### Decisiones confirmadas

- Se conserva el saldo existente; únicamente las nuevas facturas incrementan saldo. No se reconstruye ni se migra deuda histórica desde comprobantes.
- La selección inicial del modal es Cta. Cte. para clientes activos con flag habilitado y sin bloqueo; efectivo para los demás. Seleccionar no confirma ni agrega automáticamente una línea.
- En una factura mixta solo la parte Cta. Cte. aumenta saldo. Las compras totales se consultan desde las facturas existentes: debe total, haber pagado al emitir por otros medios; contado se compensa totalmente. No se duplican comprobantes ni se crean cobros ficticios persistidos.
- `limiteCredito = 0` significa sin límite y `diasCredito = 0` significa sin control de plazo. Esta decisión reemplaza las reservas anteriores sobre cero. No se implementa mora sin fecha base acordada.
- En Clientes cada tilde activa su campo y exige un valor positivo (días enteros). Sin tilde el campo queda desactivado y se guarda cero. Se conservan los nombres persistidos.

### Archivos afectados

- `src/app/DBase/indexedDB/factura-saldo.service.ts` (nuevo): validación comercial previa, conversión a centavos, guardado atómico local de factura/saldo y cobro/saldo. La inserción con ID único evita reaplicar una factura existente; falla sin cambiar el saldo. No hay cambio de esquema ni versión.
- `src/app/DBase/indexedDB/factura-saldo.service.spec.ts` (nuevo): autorización, límite cero, parte financiada, bloqueo, aliases y centavos.
- `src/app/factura/emitir/procesar/comprobante-procesar.component.ts`: entrega cliente al modal, valida antes de emitir e integra guardado atómico para facturas tipo F. Una factura ya autorizada se registra aunque cambie el límite después de la validación; no se pierde su deuda ni se propone emitirla nuevamente ante un fallo posterior.
- `src/app/factura/emitir/modal/pago/pago-modal.service.ts`: consulta cliente vigente, selecciona preferencia y elimina logs con pagos completos.
- `src/app/factura/emitir/modal/pago/pago.component.ts`, `.html`, `.scss`: selección inicial, cobertura completa, vuelto solo contra efectivo, redondeo de líneas a centavos, errores visibles y distribución móvil.
- `src/app/DBase/indexedDB/ctacte.service.ts`: flags en lugar de condicionPago, aliases de Cta. Cte., compras totales/pagos inmediatos, cobros atómicos y acumulado conciliado con saldo persistido. La diferencia histórica aparece expresamente como apertura informativa sin conciliar; no constituye un movimiento persistido ni un ajuste administrativo. Se retira el cálculo de mora aproximado por fecha de factura, contrario a la regla del último cobro.
- `src/app/ctacte/cliente/ctacte-cliente.component.html`: Total facturado y disponible «Sin límite» para cero.
- `src/app/clientes/clientes-form/form-ctacte/clientes-form-ctacte.component.ts`, `.html`, `.scss`, `.spec.ts`: tildes, campos condicionales y regresiones de validación.

### Verificación y pruebas manuales

- TypeScript aplicación e inspección de diff; build Angular de desarrollo correcto (advertencias existentes de Angular/Sass).
- Compilación TypeScript aislada de ambos specs correcta. Karma no ejecutó pruebas: EPERM al abrir puerto 9876; ejecución fuera del sandbox rechazada por el usuario.
- QA pendiente con datos de prueba: saldo inicial 50, factura 100 con 30 efectivo/70 Cta. Cte. debe terminar en saldo 120 y mostrar debe 100/haber 30. Otra factura 100 de contado debe conservar 120. Un cobro 20 debe terminar en 100.
- Verificar bloqueo, inactivo, límite 120 frente a deuda resultante 120/120,01, límite cero, cobertura insuficiente, vuelto sin efectivo y tildes vacías/cero/positivas. Revisar móvil, tablet y escritorio en sesión autenticada.

### Límites y pendientes reales

- Atomicidad e inserción única son locales. SyncService aún sincroniza clientes completos: no hay garantía de conciliación del saldo entre dispositivos concurrentes. No se aplica nuevamente una factura al descargarla, pero una escritura remota de cliente puede reemplazar saldo. Se requiere diseño específico del protocolo antes de afirmar integridad distribuida.
- Persiste el desfase existente entre tabla `ctacte` y colección de sincronización `ctacte_pagos`; no se cambia el protocolo ni se migran cobros históricos en esta etapa.
- El historial se deriva de facturas tipo F y cobros locales; no es un nuevo libro inmutable de movimientos. La apertura informativa requiere conciliación histórica si se pretende auditar saldos anteriores.
- No se integran notas de crédito/débito ni ajustes administrativos; no se implementan alertas ni fechas base de cobros. El campo vencido permanece sin cálculo hasta definir su regla con datos reales.
- La autorización fiscal y los procesos posteriores (QR, stock, caja) conservan el flujo existente: no existe transacción distribuida con ARCA ni recuperación automática de una factura autorizada cuyo guardado local falle. Nunca volver a emitir sin comprobar el comprobante autorizado.
- Falta ejecutar pruebas transaccionales en navegador (rollback, ID duplicado y escrituras locales concurrentes) y QA visual/autenticado. Las pruebas nuevas de reglas no sustituyen esas verificaciones.

## Base del histórico — 01/11/2026: estructura local, sin integración operativa

### Alcance de esta etapa

Se crean las tablas vacías del histórico. No se reconstruyen registros anteriores,
no se cambia Cliente.saldo ni se conectan nuevas escrituras a facturación/cobros.
El flujo existente continúa utilizando sus tablas actuales.

### Archivos afectados

- `src/app/DBase/Modelos/ctacte-historico.model.ts` (nuevo): contratos de movimientos de factura/cobro, estados de factura, imputaciones, índices y función de derivación del estado.
- `src/app/DBase/Modelos/ctacte-historico.model.spec.ts` (nuevo): estados válidos/inválidos y prueba nativa de upgrade aditivo conservando datos de prueba.
- `src/app/DBase/indexedDB/db.config.ts`: versión 5 y registro de ambos esquemas.
- `GESSI_REGLAS_DESARROLLO.md`: diseño, compatibilidad, verificación y pendientes de esta etapa.

### Estructura

`ctacte_movimientos`:
- `id`, `clienteId`, `fecha` (ISO con hora y zona), `operarioId`, `concepto`.
- `tipo`: factura o cobro. `origenId`: identificador del comprobante/cobro original, sin copiar el documento completo.
- `debeCentavos`, `haberCentavos`, `saldoAnteriorCentavos`, `saldoPosteriorCentavos`: enteros seguros, en la misma unidad monetaria que saldo de Clientes; no introduce conversión de divisas.
- Factura: `estado` (adeudada, pago_parcial, saldada), `pendienteCentavos`, `pagosInmediatos` con tipo de medio e importe en centavos.
- Cobro: `medio`, `referencia`. No tiene estado de deuda de factura.
- Metadatos existentes de SyncItem, reservados para una integración posterior.
- Índices por cliente, cliente/fecha, cliente/estado y origen único (tipo/origenId), además de metadatos de sincronización. El índice de estado incluye únicamente registros que posean ese campo.

`ctacte_imputaciones`:
- `id`, `clienteId`, `cobroMovimientoId`, `facturaMovimientoId`, `montoCentavos`, `fecha`, `operarioId` y SyncItem.
- Índices por cliente, cobro y factura; pareja cobro/factura única. Permite repartir un cobro o aplicar varios cobros a una factura.
- No se adopta aún una política automática de asignación. La propuesta de factura más antigua sigue pendiente de confirmación.

### Reglas del contrato para la próxima etapa

- Una factura de 800 con 300 pagados al emitir nace con debe 800, haber 300, pendiente 500 y estado pago_parcial. El cambio neto de saldo es 500.
- Pendiente igual al total: adeudada; pendiente entre cero y total: pago_parcial; pendiente cero: saldada. El estado es una proyección del pendiente, nunca una opción editable independiente.
- La función `estadoFacturaCtaCte` valida total positivo y pendiente dentro de rango en centavos enteros. No admite facturas de total cero ni importes inválidos.
- Un cobro reduce saldo una sola vez. Su imputación posterior solo reduce el pendiente de la factura, sin volver a reducir saldo del cliente.
- Saldo anterior/posterior representa la secuencia local al registrar el movimiento; no garantiza un orden global entre dispositivos.
- IndexedDB no aplica claves foráneas ni valida estos contratos TypeScript. El futuro servicio de escritura deberá comprobar mismo cliente, existencia de referencias, disponibilidad del cobro, pendiente, importes, estado y saldos, en una transacción. Los índices únicos son protección parcial, no sustituyen ese servicio.
- Los tipos de ajustes y notas fiscales, correcciones de imputaciones y sus estados siguen pendientes; no se implementan ni se asigna un estado fiscal de anulación.

### Plan de migración y compatibilidad

1. Subir DB_CONFIG de 4 a 5. ngx-indexed-db crea los stores ausentes y sus índices desde objectStoresMeta durante onupgradeneeded (comportamiento comprobado en la dependencia instalada).
2. No hace falta una rutina de transformación en db-migracion.ts: no hay registros nuevos que convertir. Se conserva intacta la migración anterior a v4 para instalaciones antiguas.
3. Instalación nueva: crea todas las tablas; actualización desde v4: añade únicamente las dos nuevas tablas vacías. No se borra, renombra, copia ni recorre información de clientes, factura, caja o ctacte.
4. Cerrar/recargar otras pestañas de Gessi si una conexión antigua bloquea el upgrade. No eliminar la base para actualizar.
5. No registrar aún estas tablas en SYNC_COLLECTIONS. No se modifica el protocolo ni el desfase legado ctacte/ctacte_pagos. Los metadatos preparan el contrato, pero no significan que exista sincronización del histórico.
6. Una base abierta en v5 no admite volver a un ejecutable que solicita v4: no se promete downgrade automático. Conservar versión 5 si se retira la integración en un despliegue posterior, manteniendo estas tablas.

### Verificación

- TypeScript de aplicación y compilación aislada del spec correctos. Build Angular de desarrollo correcto, con advertencias existentes de Angular/Sass. git diff --check correcto.
- Comprobación ejecutada en Node sobre el código transpilado: tres estados, cinco casos de importes inválidos e índices únicos correctos.
- Spec de migración nativa añadido para navegador: comprueba conservación de saldo/cobro de v4 y tablas nuevas vacías. Su ejecución y las pruebas de índices duplicados/rollback quedan pendientes; no se vuelve a pedir ejecución de Karma fuera del sandbox, anteriormente rechazada.
- Validación manual pendiente: abrir datos de prueba en la nueva versión; inspeccionar IndexedDB en DevTools, comprobar versión 5 y ambos stores vacíos, verificar que clientes, saldos y cobros anteriores se conservan. No emitir comprobantes para probar solo el esquema.


## Pantallas de Cta. Cte. de clientes — 01/11/2026

### Alcance y arquitectura

- Se interpreta la referencia visual según el flujo pedido 2 → 3 → 4: Clientes, Movimientos de un cliente y Análisis de cartera. No se crea el Dashboard general (pantalla 1) en esta etapa.
- Carpeta nueva `src/app/ctacte-cliente/`. Padre standalone con tres hijos de pestaña y servicio compartido provisto por instancia, siguiendo la separación padre/hijos/estado del patrón Stock.
- Se conservan el shell/sidebar reales y el tema Daxa/Angular Material. No se reproduce un segundo sidebar dentro del módulo.
- Nueva ruta autenticada `/ctacte-cliente`; acceso sidebar Cuenta Corriente → Clientes · gestión. Se preservan las rutas anteriores y las importaciones de `ctacte VIEJO` que ya estaban en el archivo al iniciar este trabajo.
- Selección del cliente, filtros de cartera y pestañas permanecen en memoria mientras el padre siga abierto. La selección no se persiste en URL ni al recargar la aplicación.

### Archivos de esta etapa

- `src/app/ctacte-cliente/ctacte-cliente.component.ts`, `.html`, `.scss`: padre, cabecera, progreso/error, actualización y pestañas.
- `src/app/ctacte-cliente/ctacte-cliente.service.ts`: carga de clientes e histórico local, filtros, selección, estados comerciales e indicadores actuales. Sin escrituras, migraciones ni normalización de saldos.
- `src/app/ctacte-cliente/_ctacte-cliente.shared.scss`: estilos homogéneos de tarjetas, filtros, tablas, indicadores y estados; breakpoints móvil/tablet/escritorio y scroll contenido en tablas.
- `src/app/ctacte-cliente/ctacte-cliente.export.ts`: exportación CSV local con escape de campos y neutralización de fórmulas en textos.
- `src/app/ctacte-cliente/clientes/ctacte-clientes.component.ts`, `.html`, `.scss`: cartera con búsqueda por campos existentes, filtros por estado/saldo, paginación, exportación filtrada y acceso al detalle.
- `src/app/ctacte-cliente/movimientos/ctacte-movimientos.component.ts`, `.html`, `.scss`: ficha del cliente, subpestañas Movimientos/Resumen/Gráficos, filtros por texto/tipo/fechas, exportación y detalle de cada movimiento.
- `src/app/ctacte-cliente/analisis/ctacte-analisis.component.ts`, `.html`, `.scss`: deuda/créditos actuales, distribución por estado, ranking de cinco mayores deudores y cantidades mensuales del histórico. Selección de 3/6/12 meses solo para actividad, no para saldo actual.
- `src/app/app.routes.ts`: ruta nueva y descripción de responsabilidad; conserva las modificaciones previas del usuario.
- `src/app/common/sidebar/sidebar.component.html`: entrada nueva, conservando el módulo anterior.
- `GESSI_REGLAS_DESARROLLO.md`: registro de alcance, decisiones de presentación y pendientes.

### Reglas de consulta y límites

- La cartera usa el flag CtaCte. También permite consultar cuentas de clientes inactivos o bloqueados.
- Estado comercial principal con precedencia de presentación: cliente inactivo, cuenta bloqueada, saldo desconocido, excede límite, crédito a favor, con deuda o sin saldo. No representa una nueva autorización comercial; los flags y el saldo no se modifican. La mora sigue pendiente y no se muestra Al día/Vencido ficticio.
- Saldo desconocido se muestra Sin informar y se excluye de totales monetarios; se informa cuántas cuentas no integran los totales.
- Antigüedad muestra Sin referencia. Distribución por antigüedad y evolución de deuda/gráfico individual tienen espacios explicativos hasta disponer de fechas base y registro continuo conciliado.
- Histórico se lee exclusivamente de `ctacte_movimientos`. No se reconstruye desde facturas ni cobros legados; no se insertan filas de ejemplo. Si la tabla está vacía, se informa explícitamente.
- Se presentan los tipos ya soportados por el modelo nuevo: factura y cobro. No se inventan registros de ajustes o notas fiscales.
- Estado de factura Adeudada/Pago parcial/Saldada es distinto del estado comercial del cliente. El detalle muestra pendiente y medios inmediatos disponibles en el registro.
- Acciones Pago y Ajuste se muestran desactivadas con explicación: integrar nuevas escrituras queda fuera de esta etapa visual. No se usa el cobro legado para simular un registro en el histórico nuevo.
- CSV de cartera y de movimientos sí funciona sobre sus filtros visibles. No se generan archivos automáticamente al cargar ni se transmiten datos.

### Prueba manual propuesta

1. Entrar desde Cuenta Corriente → Clientes · gestión y comprobar el mismo shell Daxa y las tres pestañas.
2. Buscar cliente, combinar filtros y recorrer páginas. Abrirlo con su nombre o el ojo.
3. Comprobar la ficha del cliente y el saldo persistido; alternar Movimientos/Resumen/Gráficos y volver a la cartera conservando filtros.
4. Si hay movimientos nuevos registrados, probar texto, tipo y fechas, rango invertido, detalle de factura/cobro y CSV. Si no los hay, verificar el estado vacío sin deuda ficticia.
5. Abrir Análisis y cambiar el período; verificar que deuda actual no cambie por el período y que el ranking abra el cliente seleccionado.
6. Revisar móvil, tablet, escritorio y tema oscuro; las tablas deben desplazarse dentro de su contenedor sin ensanchar la página.

### Verificación y pendientes

- TypeScript de aplicación correcto; build Angular de desarrollo correcto, con advertencias existentes de Angular/Sass; git diff --check correcto. No se ejecutaron pruebas Karma ni QA visual autenticado en esta etapa de pantallas.
- La herramienta de navegador no dispone de host de acceso ni sesión accesible: QA visual/interactivo autenticado pendiente. No se modificó autenticación para revisar las pantallas.
- Pendiente acordar ajustes visuales con el usuario, activar Pago/Ajuste mediante servicios transaccionales del histórico, definir antigüedad y series conciliadas. No se considera implementada sincronización nueva por crear estas pantallas.


## Fixtures de Cta. Cte. — 02/11/2026

- Archivos nuevos: `scripts/generar-ctacte-demo.mjs`, `scripts/generar-ctacte-demo.test.mjs` y `scripts/CTACTE-DEMO.md`.
- Generador Node con Faker existente, semilla reproducible y cargador manual de DevTools. Por defecto 48 clientes, 66 movimientos e imputaciones explícitas en el histórico nuevo. No modifica componentes, esquema, dependencias ni sincronización.
- Escenarios: sin cuenta (saldo cero), habilitada vacía, deuda, saldada, crédito a favor, bloqueada, inactiva y excedida. Los fixtures de saldo e histórico se insertan juntos, conciliados en centavos; no se modifica saldo desde formularios ni se registran documentos fiscales.
- Carga limitada a localhost y base existente `Gessi-prueba`. Comprueba tablas comerciales vacías y usa una transacción con add; errores o repetición abortan sin sobrescribir. No hay carga automática ni borrado.
- Metadatos con `_pendingSync: false`; se requiere perfil aislado sin sincronización real, ya que posteriores ediciones pueden marcar registros para subir. No constituye aislamiento de seguridad de Firebase.
- Verificación: generador ejecutado (archivo `/tmp/gessi-ctacte-demo.js`), pruebas Node correctas para reproducibilidad, conciliación, referencias, estados e inválidos; diff sin errores de whitespace. No cambió código Angular.
- Pendiente: ejecutar carga IndexedDB en navegador y QA de las pantallas con estos fixtures. No se afirma probada la transacción nativa por las pruebas puras del generador. Instrucciones en `scripts/CTACTE-DEMO.md`.


## 04/11/2026 — Retiro de trazas de consola

- Decisión del usuario: las llamadas a consola se utilizan únicamente durante pruebas y se retiran al finalizar.
- Archivos afectados: aplicación en `src/`, servidor `server.ts`, backend `functions/src/`, scripts de demostración, copias JavaScript existentes y `AGENTS.md`. El listado detallado se conserva en `CAMBIOS_CONSOLA.md`.
- Se retiran trazas sin cambiar contratos, validaciones, persistencia ni sincronización. Se mantienen los avisos de interfaz y los lanzamientos de errores existentes. Los ejemplos históricos en documentación Markdown no son código ejecutable.
- Verificación del backend: el compilador instalado rechaza sintaxis de `functions/node_modules/@types/node/ffi.d.ts`; queda pendiente resolver esa compatibilidad en otra tarea, sin actualizar dependencias en esta limpieza.

## 04/11/2026 — Prueba visual temporal

- Solicitud: comparar una apariencia alternativa a Daxa, incluidos los colores.
- Archivos: `src/_visual-preview.scss` (nuevo), `src/styles.scss`, `src/app/app.component.ts` y `.html`.
- Vista experimental en verde petróleo, fondos claros, tarjetas redondeadas y tablas suaves; se respeta la estructura responsive y se contempla modo oscuro.
- Activa por defecto exclusivamente en desarrollo mediante `isDevMode()`. Botón «Ver Daxa» / «Ver diseño de prueba» para comparar sin recargar. Estado solo en memoria: no sobrescribe la paleta ni preferencias guardadas. Producción mantiene Daxa.
- Reversión completa: retirar el import de `visual-preview`, la clase vinculada, el botón y las dos propiedades de comparación. No requiere cambios en datos, dependencias, sincronización ni rutas.
- Pendiente: revisión visual del usuario en sus pantallas y dispositivos; no constituye una sustitución completa de la plantilla Daxa.
- Verificación: build Angular de desarrollo correcto; `git diff --check` correcto. Persisten advertencias Angular/Sass. QA visual en navegador autenticado pendiente.

### 04/11/2026 — Ampliación de la prueba al diseño de página

- Se amplía el alcance por pedido del usuario: nueva composición del shell mediante grilla, encabezado superior completo, menú flotante y área de trabajo con accesos horizontales a rutas existentes.
- Listados con clase existente `products-list-card`: herramientas en columna lateral en escritorio y datos en panel principal. En tablet/móvil se conserva el apilado y menú desplegable existente. No se reordenan campos, registros ni operaciones de negocio.
- Archivos de esta ampliación: `src/app/app.component.ts` (imports de navegación), `src/app/app.component.html` (encabezado y área de trabajo) y `src/_visual-preview.scss` (distribución responsive).
- Sigue siendo una prueba en desarrollo, reversible con «Ver Daxa», sin modificar preferencias persistidas. Queda pendiente QA visual autenticado, variantes RTL/menú derecho y revisión del usuario; no se declara un rediseño individual completo de todos los módulos.
- Verificación de la ampliación: build Angular de desarrollo correcto, con advertencias existentes; diff sin errores de whitespace. El host de acceso al navegador está indisponible, por lo que no se verificó visualmente esta distribución.

## 04/11/2026 — Restauración de Daxa

- A pedido del usuario, se retira por completo la prueba visual y de distribución. Las secciones anteriores documentan una prueba histórica ya retirada.
- `src/app/app.component.html` y `src/styles.scss` vuelven a su contenido original; `src/app/app.component.ts` pierde únicamente los imports y propiedades de la prueba. Se retira `src/_visual-preview.scss`.
- Se conservan la limpieza de consola y los demás cambios previos. No se modifican preferencias guardadas, datos ni rutas.

## 04/11/2026 — Carga visible de clientes ficticios

- Se comprueba que `environment.development.ts` usa la base IndexedDB `Gessi-prueba`, versión 5 en `db.config.ts`, con tabla `clientes` y clave `id`. El nombre de la base no es una carpeta ni una ruta remota.
- Se corrige la experiencia del generador: antes solo generaba un snippet en `/tmp`, y el segundo `.mjs` era exclusivamente una prueba. Ahora genera `public/gessi-demo/cargar.html`, `clientes-demo.json` y `cargar.js`, y explica las rutas por stdout, sin reintroducir llamadas a consola.
- La página temporal se abre bajo el mismo origen de Gessi y permite cargar mediante un botón con resultado/errores visibles. No hay carga al generar ni al abrir la página.
- La carga agrega clientes e histórico ficticio mediante `add` en una transacción, conservando registros existentes; ya no exige tablas comerciales vacías. Colisiones revierten el lote completo. No modifica esquema, versión, datos existentes, Firebase ni documentos fiscales. Una segunda carga de la misma semilla se rechaza.
- Se mantienen ocho escenarios: sin CtaCte con saldo cero, habilitada vacía, deuda, saldada, crédito a favor, bloqueada, inactiva y excedida. No se crea una cuenta deshabilitada con deuda, por incompatibilidad con las reglas vigentes.
- Archivos: `scripts/generar-ctacte-demo.mjs`, `scripts/generar-ctacte-demo.test.mjs`, `scripts/CTACTE-DEMO.md`, `.gitignore`; archivos temporales generados en `public/gessi-demo/`, excluidos de Git.
- Verificación: ejecución del generador y pruebas Node correctas (conciliación, escenarios, archivos/JS generado y contrato simulado de carga/abort). Diff sin errores de whitespace. Pendiente carga nativa y QA en el perfil local del usuario; no se afirma haber escrito su IndexedDB desde Node. No requiere compilar Angular porque no se cambió su código.
- Los fixtures usan `_pendingSync: false`, que no constituye aislamiento de Firebase. La página requiere confirmar perfil de pruebas sin sincronización real; las ediciones posteriores siguen las reglas de sincronización existentes. Los recursos estáticos generados son temporales y no una función del producto.


## 06/11/2026 — Presentación de la cartera de cuenta corriente

- Archivos: `src/app/ctacte-cliente/clientes/ctacte-clientes.component.html` y `.scss`.
- Se elimina la columna visible Identificador; se conserva el ID en búsqueda, selección y exportación, sin cambios en datos ni contratos.
- La tabla de cartera usa fuente de 16 px, incluidos encabezados, estados y antigüedad. El encabezado replica los fondos del listado de Clientes: `#e7effd` en claro y `#2f353d` en oscuro.
- Se conserva el desplazamiento horizontal dentro del contenedor en pantallas pequeñas y se reduce el ancho mínimo al retirar una columna.
- Verificación: build Angular de desarrollo correcto, con advertencias existentes; `git diff --check` sin errores en los archivos afectados. Confirmada en código la búsqueda por `c.id`.
- Pendiente: revisión visual en sesión autenticada, en móvil y escritorio, y búsqueda por identificador.

## 06/11/2026 — Retiro del prototipo de comida rápida

- A pedido del usuario, se retira la prueba de comida rápida: componente `.ts/.html/.scss`, ruta y acceso en Ventas del sidebar.
- Se restaura el contenido previo de `src/app/app.routes.ts` y `src/app/common/sidebar/sidebar.component.html`. Se conserva el resto de los cambios del proyecto.
- La prueba solo trabajaba en memoria; no requiere migraciones ni cambios en datos. La funcionalidad queda fuera del alcance actual.
- Verificación: rutas y sidebar sin diferencias respecto de Git y sin referencias al componente retirado en `src/`; revisión de whitespace correcta. No se ejecuta una nueva compilación para esta reversión localizada.

## 06/11/2026 — Ordenamiento de listados de Cta. Cte.

- Regla acordada: todos los listados deben ofrecer ordenamiento con Angular Material (`matSort` / `mat-sort-header`) en sus columnas de datos. Se excluyen acciones y columnas sin información real. Esta etapa cubre las tres tablas de `ctacte-cliente`; no constituye una auditoría completada del resto del proyecto.
- Archivos modificados: `src/app/ctacte-cliente/clientes/ctacte-clientes.component.ts` y `.html` (cartera: cliente, límite, saldo y estado; ordenamiento antes de paginar, regreso a primera página y CSV con el orden seleccionado); `movimientos/ctacte-movimientos.component.ts` y `.html` (fecha, referencia, tipo, concepto, debe, haber, saldo y estado; fecha descendente inicial); `analisis/ctacte-analisis.component.ts` y `.html` (puesto, cliente, saldo y porcentaje del Top 5).
- Archivo nuevo: `src/app/ctacte-cliente/ctacte-cliente.sort.ts`, función de consulta que ordena copias, compara textos en español y valores numéricos sin modificar arreglos compartidos. Valores ausentes al final en ambas direcciones. Límite cero se compara como sin límite, sin modificar el valor persistido.
- El Top 5 se selecciona por mayor deuda antes de ordenar su presentación; la posición original del ranking acompaña al cliente. Se conserva el scroll responsive existente y los filtros. Sin cambios en persistencia, saldos o sincronización.
- Comprobaciones directas sobre la función real: ascendente, descendente, cancelación, preservación del arreglo original, límite infinito y texto con acentos correctos. Pendiente verificación visual autenticada de flechas, teclado, filtros y paginación en móvil/escritorio, y revisión progresiva de otros listados.
- Verificación final: build Angular de desarrollo correcto, con advertencias preexistentes de Angular/Sass y caso duplicado fuera del módulo. `git diff --check` sin errores.

## 08/11/2026 — Orden de pestañas de Cta. Cte.

- Archivos: `ctacte-cliente.component.ts`, `.html`, `ctacte-cliente.service.ts`, `dashboard/ctacte-dashboard.component.html` y `movimientos/ctacte-movimientos.component.html`, dentro de `src/app/ctacte-cliente/`; este documento.
- Orden: Dashboard → Clientes → Movimientos → Análisis. Se ajustan apertura inicial, selección de cliente y botones de regreso/análisis; no cambia la carga ni la persistencia.
- Prueba manual: ingresar a Dashboard, pulsar Ver clientes, abrir un cliente, volver a Clientes y usar Ver análisis de cartera desde Gráficos.
- Verificación: build Angular de desarrollo correcto, con advertencias existentes; `git diff --check` sin errores. Pendiente prueba visual autenticada.

## 08/11/2026 — Acciones del listado en la cabecera superior

- Archivos: `src/app/ctacte-cliente/ctacte-cliente.component.ts`, `.html`, `.scss`; `src/app/ctacte-cliente/clientes/ctacte-clientes.component.ts`, `.html`; este documento.
- Pago, Ajuste y Exportar se trasladan a la derecha del panel superior «Cuenta corriente de clientes», visibles en la pestaña Clientes; se agrega Imprimir. En móvil las acciones se distribuyen en varias filas.
- El padre delega Exportar/Imprimir al hijo mediante `viewChild`, conservando filtros y orden. Pago/Ajuste siguen deshabilitados con sus explicaciones existentes, sin incorporar escrituras.
- Imprimir abre una vista local para el diálogo del navegador con todos los resultados filtrados, sin paginación ni shell, columnas Cliente/Límite/Saldo/Estado y fecha de emisión. Los textos se insertan mediante `textContent`; no se interpretan datos como HTML. Sin cambios en modelos, persistencia ni sincronización.
- Prueba manual pendiente: abrir Clientes, verificar posición y ajuste móvil, filtrar/ordenar, exportar y abrir impresión; comparar filas e importes, comprobar saldo desconocido y límite cero.
- Verificación: `npm run build -- --configuration development` correcto, con advertencias existentes del proyecto; `git diff --check` sin errores. No se realizó QA visual autenticado ni impresión física.

## 08/11/2026 — Acciones con iconos y filtros compactos en Cta. Cte.

- Archivos: `src/app/ctacte-cliente/ctacte-cliente.component.html`, `.scss`; `src/app/ctacte-cliente/clientes/ctacte-clientes.component.scss`; este documento.
- Exportar e Imprimir pasan a botones de solo icono, con tooltip y nombre accesible; mantienen acciones y condiciones de habilitación.
- Los filtros del listado se alinean a la derecha. Buscar tiene ancho de 300 px y no ocupa el espacio sobrante; en móvil los controles conservan ancho completo y varias filas.
- No se modifican reglas, persistencia ni contratos. Prueba manual pendiente: revisar alineación en escritorio, controles en móvil y accesibilidad de ambos iconos.
- Verificación: build Angular de desarrollo correcto con advertencias existentes y `git diff --check` sin errores. QA visual autenticado pendiente.

## 08/11/2026 — Alineación de encabezados numéricos de Cta. Cte.

- Archivos: `src/app/ctacte-cliente/_ctacte-cliente.shared.scss`, `clientes/ctacte-clientes.component.html`, `movimientos/ctacte-movimientos.component.html` y `analisis/ctacte-analisis.component.html`; este documento.
- Se sustituye el atributo inoperante `sortHeaderPosition` por el input real `arrowPosition` de MatSortHeader, verificado en Angular Material instalado.
- Se alinea a la derecha el contenedor flex interno de los encabezados numéricos, manteniendo la flecha antes del texto. Saldo, límite, debe, haber y porcentaje coinciden con el borde derecho de sus valores; los textos conservan alineación izquierda.
- Estilos limitados al host de los componentes del módulo; sin cambios de datos ni ordenamiento. Se mantiene el desplazamiento responsive de tablas.
- Prueba visual pendiente: comparar encabezados y valores en Clientes, Movimientos y ranking de Análisis, con orden ascendente/descendente, móvil y escritorio.
- Verificación: build Angular de desarrollo correcto, con advertencias existentes; `git diff --check` sin errores. Sin QA visual autenticado.

## 08/11/2026 — Icono de Cta. Cte. en el sidebar

- Archivo: `src/app/common/sidebar/sidebar.component.html`.
- La opción Cta. Cte. utiliza el símbolo Material `account_balance_wallet` para representar la cuenta con saldo, en lugar del carrito de compras. Se conservan clases, rutas y comportamiento responsive.
- Verificación: cambio localizado del nombre del icono y `git diff --check` sin errores. Sin nueva compilación por tratarse de texto de una ligadura de icono; comprobación visual pendiente.
