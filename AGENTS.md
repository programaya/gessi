# AGENTS.md — Instrucciones permanentes del proyecto Gessi

> Alcance: todo el repositorio.
> Estas instrucciones se aplican a Codex y a cualquier agente que modifique este proyecto.
> Fuente de verdad del estado implementado: archivos reales del repositorio.
> Fuente de verdad de decisiones funcionales: GESSI_REGLAS_DESARROLLO.md.
> No interpretar decisiones pendientes como funcionalidades ya existentes.

## 1. Proyecto y prioridades

- Gessi es una aplicación Angular con Angular Material, plantilla Daxa, SCSS, IndexedDB y mecanismos de sincronización.
- Inspeccionar package.json, angular.json, rutas, servicios, componentes y modelos reales antes de asumir versiones o APIs.
- No migrar Angular ni dependencias por iniciativa propia.
- Preservar comportamiento, estilo visual, compatibilidad, rutas, selectores, nombres de campos y contratos existentes.
- No reescribir módulos completos cuando alcanza una modificación localizada.
- Antes de implementar, consultar GESSI_REGLAS_DESARROLLO.md y GESSI_CONTEXTO_MIGRACION.md si existe.
- Ante ambigüedades que afecten integridad de datos o reglas de negocio, detenerse y pedir una definición concreta.

## 2. GESSI-DEV-001 — Documentación y depuración obligatorias

- Todo archivo TS creado o modificado debe tener una descripción de su responsabilidad, y JSDoc en métodos no triviales, reglas de negocio y contratos públicos.
- Documentar el porqué de las validaciones, dependencias relevantes, efectos secundarios y restricciones.
- Mantener un registro de cambios de arquitectura y reglas en GESSI_REGLAS_DESARROLLO.md; añadir fecha, archivos afectados, decisiones y tareas pendientes.
- No duplicar historiales extensos en cada archivo.
- Solo durante pruebas o depuración puntual, agregar trazas temporales con prefijos consistentes y retirarlas al finalizar:
  - [GESSI][CLIENTES]
  - [GESSI][CTACTE]
  - [GESSI][STOCK]
- Usar console.debug para seguimiento, console.warn para validaciones y console.error para errores; evitar mensajes redundantes.
- No registrar claves, tokens, CUIT completos, datos personales, comprobantes completos ni otros datos sensibles.
- Preferir un logger centralizado configurable por entorno cuando exista.
- No dejar trazas verbosas innecesarias activas en producción.
- No silenciar errores ni ocultar fallos mediante valores por defecto que puedan corromper datos.

## 3. GESSI-DEV-002 — Convención de flags

- Los flags numéricos se declaran con desplazamientos 1 << n y comentario decimal.
- Ejemplo:

  export const FlagsCliente = {
    CtaCte:          1 << 0, // 1
    CtaCteBloqueada: 1 << 1, // 2
  } as const;

- Cada flag debe conservar su posición y nombre persistidos.
- No renumerar flags sin migración explícita y validada.
- Centralizar utilidades genéricas para consultar/activar/desactivar bits en src/app/common/flags/ (verificar ruta real).
- Mantener separados los flags de cada entidad y sus reglas de negocio.
- Preservar compatibilidad de importaciones existentes de Stock.
- No mover indiscriminadamente servicios específicos de Stock.
- Para cambiar un bit usar operaciones de máscara y preservar los demás bits del campo datos.
- No asignar un entero fijo si podría sobrescribir otros flags.

## 4. Arquitectura de formularios: patrón Stock

- Analizar el formulario de Stock antes de cambiar Clientes.
- Para formularios con pestañas, mantener componente padre + componentes hijos por pestaña + servicio compartido del formulario, siguiendo el patrón real de Stock.
- El padre coordina carga, guardado, validación general, navegación y estado.
- Los hijos presentan y validan su sección sin escrituras independientes a IndexedDB.
- En Clientes se requieren pestañas General y Cta. Cte.
- Conservar los campos y comportamientos existentes de General.
- Cta. Cte. administra habilitación/bloqueo, limiteCredito, diaCredito y presenta saldo solo lectura.
- Mantener archivos separados .ts, .html y .scss y el diseño Daxa/Angular Material.
- Si el proyecto utiliza componentes standalone o NgModules, respetar el patrón vigente y ajustar imports/declaraciones correctamente.

## 5. Modelo Clientes y cuenta corriente

- Cliente.activo: estado del cliente, independiente de la cuenta corriente.
- Cliente.datos: entero de flags; nuevos clientes con CtaCte y CtaCteBloqueada desactivados.
- Flags previstos, tras verificar compatibilidad con datos actuales:

  export const FlagsCliente = {
    CtaCte:          1 << 0, // 1
    CtaCteBloqueada: 1 << 1, // 2
  } as const;

- Cliente.saldo: saldo persistido, no calculado ad hoc para cada listado.
- Saldo positivo = deuda; cero = saldado; negativo = crédito a favor.
- Nuevo cliente: saldo cero.
- Registros antiguos sin campo saldo deben tratarse de manera compatible sin borrar saldos legítimos.
- Nunca editar saldo desde el formulario de Clientes.
- La edición de datos generales o de flags no debe sobrescribir saldos actualizados por otros procesos.
- Solo deshabilitar CtaCte si el saldo es exactamente cero.
- Si se deshabilita, limpiar también CtaCteBloqueada.
- Bloquear Cta. Cte. impide nuevas compras a crédito, pero no impide registrar pagos, notas de crédito ni consultar historial.
- Desbloquear no modifica saldo.
- Validar habilitación, bloqueo, cliente activo y límite antes de nuevas operaciones que incrementen deuda comercial.

## 6. Movimientos y comprobantes

- Factura a cuenta corriente: suma saldo.
- Nota de débito aplicable: suma saldo.
- Nota de crédito aplicable: resta saldo.
- Cobro/pago recibido: resta saldo.
- AJUSTE positivo: suma saldo.
- AJUSTE negativo: resta saldo.
- Facturas de contado y cambios de datos generales no afectan saldo.
- No anular directamente facturas fiscales emitidas.
- Las correcciones se documentan mediante las notas fiscales correspondientes.
- Preservar trazabilidad y verificar normativa fiscal aplicable al implementar.
- AJUSTE es administrativo: registrar fecha/hora, operario, motivo obligatorio, monto con signo, cliente, identificador, saldo anterior y posterior.
- AJUSTE no reemplaza notas fiscales.
- Manejar importes con precisión de centavos y evitar errores de coma flotante.
- Las actualizaciones de saldo deben ser centralizadas, atómicas cuando sea posible, idempotentes ante sincronización y resistentes a escrituras concurrentes.
- No aplicar dos veces un movimiento sincronizado.
- No modificar esquema de IndexedDB o protocolo de sincronización sin plan de migración, compatibilidad y pruebas.

## 7. Crédito y alertas

- limiteCredito: máximo saldo deudor para nuevas compras a crédito.
- No impedir pagos ni correcciones necesarias de deuda.
- diaCredito: plazo de referencia para avisar sobre deuda pendiente, tomando por defecto los días desde el último cobro.
- En un pago parcial, por defecto se reinicia el contador de días.
- El operario podrá elegir excepcionalmente conservar la antigüedad de la deuda.
- La forma de persistir esa decisión está pendiente de diseño.
- La alerta por mora es independiente del flag de bloqueo.
- No bloquear automáticamente por vencimiento sin decisión expresa.
- Si no hay cobros previos, la fecha de referencia requiere una regla específica antes de implementar alertas.
- No implementar alertas ficticias basadas en datos inexistentes.

## 8. Seguridad de cambios y pruebas

- Antes de editar: localizar referencias, interfaces, consumidores, rutas, estilos y dependencias de los archivos afectados.
- Antes de cambiar persistencia: analizar flujos de alta/edición, IndexedDB, sincronización y reconciliación de datos.
- Realizar cambios mínimos, comprobables y reversibles.
- No borrar archivos ni datos sin autorización.
- Ejecutar verificaciones disponibles (npm scripts, TypeScript/Angular build, pruebas) si el entorno lo permite.
- No afirmar que compila si no se verificó.
- Reportar errores y limitaciones reales.
- No declarar como implementadas funciones pendientes.
- Proponer o añadir pruebas para flags, saldo cero, bloqueo, límites, ajustes, sincronización idempotente y preservación de saldo al editar Clientes.
- Revisar diffs antes de terminar y enumerar archivos modificados.

## 9. Flujo de trabajo con el usuario

1. Leer estas instrucciones, las reglas y el código real involucrado.
2. Resumir el alcance y señalar incompatibilidades relevantes antes de cambios riesgosos.
3. Implementar respetando la arquitectura existente.
4. Documentar cambios y añadir logging útil durante depuración.
5. Verificar compilación/pruebas disponibles e informar resultados.
6. Entregar resumen por archivo, instrucciones de prueba y pendientes.
7. Actualizar GESSI_REGLAS_DESARROLLO.md al acordar nuevas reglas de negocio.

## 10. Restricciones y fuentes

- Nunca inventar campos, rutas, métodos o tablas sin comprobar su existencia.
- Si son nuevos, documentar su creación.
- No asumir que los archivos generados previamente en conversaciones de ChatGPT ya están instalados en el repositorio.
- El repositorio real prevalece sobre base.md si hay diferencias.
- base.md puede ser una instantánea histórica.
- Ante conflicto entre documentación y código, describirlo y pedir decisión si afecta datos o negocio.
- Trabajar preferentemente en español en documentación, explicaciones y mensajes orientados al usuario.
- Respetar identificadores existentes.

## 11. Diseño responsive obligatorio

- Todas las pantallas del proyecto deben ser responsive, incluidas las nuevas y las modificadas.
- Adaptar columnas y controles a móvil, tablet y escritorio, evitando desbordamientos horizontales y conservando legibilidad y acceso a las acciones.
- No interpretar esta norma como una auditoría ya realizada de todas las pantallas existentes.
