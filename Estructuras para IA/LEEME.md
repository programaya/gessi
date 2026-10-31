# GESSI — Entrega parcial: modelo Clientes y flags

## Archivos incluidos
- `DBase/Modelos/clientes.model.ts`: inicializa `saldo` y documenta su protección.
- `common/flags/flags.utils.ts`: operaciones binarias reutilizables.
- `common/flags/flags-cliente.ts`: máscaras y validación de deshabilitación.
- `common/flags/flags-producto.ts`: máscaras de Stock conservadas.
- `stock/share/tipo/tipo-stock.modelo.ts`: fachada compatible con imports actuales de Stock.

## Alcance y precauciones
- **No se alteró la persistencia, sincronización, formularios ni servicios de cuenta corriente**: requieren revisión separada antes de usarse en producción.
- `saldo` se inicializa a cero si falta; no recalcula deuda histórica.
- Los bits 1 y 2 de Cliente son propuestas: comprobar que los registros existentes no los usan antes de desplegar.
- `diasCredito` es el nombre REAL del modelo (no `diaCredito`).
- La política de pagos parciales y alertas sigue pendiente de implementación.
- No se movió `TipoService` porque contiene reglas específicas de Stock; se movieron solo las máscaras y se creó utilidad genérica.
- `TipoProductoUtils` conserva su API para evitar romper importaciones existentes.

## Pruebas recomendadas
1. Compilar Angular y verificar imports.
2. Crear cliente y comprobar `datos=0`, `saldo=0`, `activo=true`.
3. Abrir cliente existente sin `saldo` y verificar valor 0.
4. Verificar que las máscaras de Stock mantienen exactamente los mismos valores.
5. Probar bloqueo/desbloqueo y rechazo de deshabilitación con saldo no cero.
6. Auditar formularios de Clientes antes de integrar, para que no reescriban `saldo`.
