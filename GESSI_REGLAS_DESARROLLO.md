# GESSI — REGLAS DE DESARROLLO Y DECISIONES FUNCIONALES

Actualizado: 01/11/2026

## 29/11/2026 — Resultado real y selección de importación

- Archivos: `src/app/herramientas/importacion/productos/importacion-productos.service.ts`, su prueba, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.spec.ts` y este documento. Cada modalidad conserva su confirmación y guarda el lote elegido; la validación de los valores se limita a filas de esa modalidad. Se mantiene la comprobación de SKU necesaria para clasificarlas.
- El resultado presenta filas procesadas, productos nuevos, actualizados y no importados; estos últimos incluyen exclusiones y filas fuera de la modalidad. Los valores proceden de la transacción local y el detalle comparativo se conserva. La sincronización remota sigue el mecanismo existente. Pendiente verificación visual y funcional autenticada.

## 29/11/2026 — Rechazo de SKU duplicados al avanzar

- Archivos: `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.spec.ts` y este documento. Al pulsar Siguiente en Columnas se comprueba el CSV completo; si hay SKU repetidos se descarta el archivo, se vuelve al paso Archivo y se muestra un aviso modal. La comparación conserva el criterio previo: coincidencia exacta tras quitar espacios exteriores; los vacíos se revisan en la validación posterior.
- Un error de lectura impide avanzar y permite corregir el archivo. No se modifican las reglas del paso 3 ni se implementa la importación. Pendiente revisión visual autenticada.

## 28/11/2026 — SKU duplicados y tratamientos por tipo de alta

- Decisiones del usuario: comprobar SKU duplicados una vez asignada la columna en el paso 2, mostrar un modal y no permitir continuar si existen; preparar la presentación diferenciada para productos nuevos y existentes, con opciones aún pendientes. En importes y cantidades se considerará decimal el último separador; un valor numérico inválido debe detener toda la importación.
- Archivos: `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.scss` y este documento. Se comprueba el SKU del CSV completo al asignarlo, por coincidencia exacta tras quitar espacios exteriores; los vacíos no se consideran duplicados. Un error de lectura también impide avanzar. Los espacios de tratamientos son informativos, sin opciones funcionales.
- La interpretación numérica, validación completa, tratamientos, importación y sincronización siguen sin implementar. El criterio de separadores todavía requiere precisar la validación de formatos con separadores de miles y signos antes de escribir. Pendiente revisión visual y funcional autenticada.

## 28/11/2026 — Criterios adicionales para importar productos

- Decisiones del usuario: en productos existentes, un campo asignado cuyo valor CSV esté vacío conserva el valor actual. Los SKU repetidos dentro del archivo deben provocar un aviso modal y el rechazo del archivo; el usuario solicita detectarlos en el paso 1. Los archivos pueden utilizar coma o punto decimal.
- El usuario propone definir por separado en el paso 2 el tratamiento de cada campo para productos nuevos y existentes. Quedan pendientes las opciones concretas para cada campo y el comportamiento con filas numéricas inválidas.
- La identificación del SKU en el paso 1 requiere una decisión, pues la correspondencia de columnas se hace actualmente en el paso 2. También falta resolver los números ambiguos con un solo separador, como `1.234`. Ninguna de estas reglas se ha implementado ni habilita todavía la escritura.

## 28/11/2026 — Campos asignados al actualizar productos

- Decisión del usuario: al importar un producto existente se actualizan solo los campos con una columna del CSV asignada; los campos sin asignar conservan sus valores. La regla todavía no se aplica porque la importación no está implementada.
- Quedan por definir el tratamiento de valores vacíos en columnas asignadas, formato numérico, SKU repetidos, filas inválidas y efecto de importar stock y precio. Antes de escribir se requieren diseño y pruebas de concurrencia, sincronización y resultados.

## 28/11/2026 — Vista preliminar del resultado de importación

- Archivos: `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.scss` y este documento. Se incorpora el botón Procesar importación, un aviso destacado y una vista preliminar del paso 5 con cuatro paneles. Solo se cuenta como dato real la selección excluida en validación; el resto queda sin resultado porque no se procesan filas.
- No se habilita la modificación de la base: faltan decisiones sobre actualización de existentes, campos vacíos, precios, duplicados y errores, además de diseño y pruebas de escritura y sincronización. El aviso y la vista indican explícitamente que son preliminares y no se ha importado. Pendiente revisión visual autenticada.

## 28/11/2026 — Búsqueda en confirmación de productos

- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html`, `.spec.ts` y este documento. El paso 4 incorpora un buscador que filtra fila, SKU, nombre, precio y resultado antes de paginar; combina el indicador seleccionado e ignora mayúsculas y tildes. No modifica datos ni cambia los totales de los indicadores.
- Pendiente revisión visual autenticada en escritorio y móvil.

## 28/11/2026 — Acción de consulta en confirmación

- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.html` y este documento. Se retira el icono de consulta de la tabla del paso 3; permanece disponible en el paso 4. No cambia la selección ni se implementa edición o importación.

## 28/11/2026 — Confirmación de productos y tipo predeterminado

- Decisión del usuario: para altas sin tipo especificado, el tipo previsto es `producto`. El asistente actual no asigna tipo desde el CSV; esta decisión todavía no crea productos ni modifica existentes.
- Archivos: `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html` y este documento. Se habilita el paso Confirmación para productos con la misma tabla y consulta, sin la columna No importar y excluyendo las filas marcadas en Validación. Anterior conserva esas exclusiones al regresar; volver desde Columnas inicia una nueva selección.
- Ambos pasos vuelven a consultar el CSV y el catálogo al entrar. La confirmación es informativa y no garantiza que los datos no cambien antes de una futura importación. La escritura, la validación completa y el resultado permanecen pendientes. Revisar navegación y diseño en sesión autenticada y móvil.

## 28/11/2026 — Consulta de filas de productos

- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html`, `.scss`, `.spec.ts` y este documento. Se retiran los tres paneles inferiores de decisiones y se agrega una acción para consultar cada fila en un diálogo organizado por secciones.
- La consulta conserva el texto original del CSV y compara por separado los datos actuales cuando el SKU coincide. Es de solo lectura: no modifica filas ni productos, no determina valores predeterminados ni aplica reglas de importación. La edición, los flags y la comparación completa de opciones del formulario manual quedan pendientes de diseño; las reglas de importación siguen sin implementarse.
- Pendiente verificar visualmente el diálogo y la tabla en móvil y escritorio con sesión autenticada.

## 27/11/2026 — Productos existentes con filas para revisar

- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.spec.ts` y este documento. El panel Productos existentes cuenta y filtra también las filas con SKU coincidente que muestran Revisar por una cantidad incorrecta de columnas; conserva el estado de revisión en el listado.
- La coincidencia sigue siendo exacta por SKU y no se identifican como existentes las filas sin SKU. La validación completa y la importación siguen pendientes.

## 27/11/2026 — Elección de filas para importar

- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html` y este documento. El panel Para importar cuenta y filtra todas las filas salvo las marcadas por el operario en No importar; inicialmente ninguna está marcada. La casilla ocupa el lugar de Observación.
- La elección permanece solo durante esta vista y se pierde al salir del paso; la importación aún no existe y deberá respetar las exclusiones. Las filas con datos incompletos siguen identificadas como Revisar; seleccionar filas no equivale a validarlas.

## 27/11/2026 — Selección múltiple en validación de productos

- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html` y este documento. Cada fila dispone de una casilla independiente; la selección se conserva al ordenar, filtrar y paginar dentro de la vista.
- La selección es temporal y se pierde al salir del paso, que vuelve a analizar el archivo al entrar. Aún no ejecuta acciones ni define qué filas se importarán; esa conducta requiere definición posterior.

## 27/11/2026 — Retiro de selección de filas

- Por solicitud del usuario se revierte el último cambio de exclusión de filas y se recupera la vista anterior. La selección de filas queda pendiente de una nueva definición.

## 27/11/2026 — Indicadores por columna requerida

- Archivos: `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.scss` y este documento. Cuando un encabezado coincide con SKU o nombre, se muestra bajo ese encabezado el aviso rojo del campo requerido mientras no esté asignado; al asignarlo, el aviso desaparece y el título conserva su color.
- Los encabezados de otros proveedores pueden tener nombres diferentes: no se supone una correspondencia automáticamente ni se identifica una fila para el aviso hasta conocer su destino. Las condiciones para avanzar no cambian.

## 27/11/2026 — Orden y paginación de la validación de productos

- Archivos: `src/app/herramientas/importacion/productos/validacion/` y este documento. Las columnas se ordenan antes de paginar; los filtros reinician la página y el paginador permite elegir el tamaño. Se retira el aviso superior a pedido del usuario.
- El precio importado se ordena como texto natural, pues todavía no está definido cómo interpretar sus separadores decimales; no se altera el valor original. Pendiente revisión visual en escritorio y móvil.

## 27/11/2026 — Comparación informativa de SKU en CSV de productos

- Archivos: `src/app/herramientas/importacion/csv.service.ts`, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.html`, `src/app/herramientas/importacion/productos/validacion/` y este documento. El paso 3 lee las filas del archivo seleccionado y consulta el catálogo local; clasifica cada fila con SKU por coincidencia exacta, después de quitar espacios en los extremos del SKU importado. Las filas con SKU vacío o cantidad incorrecta de columnas quedan para revisar.
- Los paneles muestran y filtran filas, no productos únicos; los SKU repetidos se cuentan por fila, sin resolver duplicados. Una falla de lectura o de IndexedDB impide mostrar resultados. El análisis se repite al regresar al paso 3 y no escribe datos. Las reglas de importación y validación completa siguen pendientes; requiere revisión visual autenticada.

## 27/11/2026 — Correspondencia obligatoria de productos

- Archivos: `src/app/herramientas/importacion/productos/importar-productos.component.ts`, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.html` y este documento. Para avanzar desde el paso 2 se exige asignar SKU y nombre; ambos se señalan mientras faltan. Precio de venta deja de ser obligatorio en esta etapa.
- Esta decisión no define el valor de un precio omitido ni las reglas para crear o modificar productos; la validación de filas y la importación permanecen pendientes.

## 27/11/2026 — Vista propuesta para validación de productos

- Archivos: `src/app/herramientas/importacion/productos/validacion/`, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html` y este documento. Se presenta una maqueta responsive inspirada en la referencia, con resumen, detalle y áreas de decisión; el botón Anterior permite volver a la correspondencia.
- Los indicadores no muestran resultados inventados y los filtros están deshabilitados: el análisis de filas, las reglas de decisión y la importación siguen pendientes. La vista de clientes conserva su estado anterior. Pendiente revisión visual autenticada en escritorio y móvil.

## 27/11/2026 — Separación de herramientas e importaciones

- Archivos: `src/app/herramientas/herramientas.component.*`, `src/app/herramientas/importacion/` y este documento. Herramientas contiene Importación; esta coordina los componentes de productos y clientes, que utilizan un asistente CSV compartido y definen sus propios campos. `csv.service.ts` lee encabezados UTF-8 y respeta el separador elegido.
- Se mantiene la correspondencia existente y no se implementan procesamiento de filas ni escritura. Los campos obligatorios de clientes y las reglas de validación e importación siguen pendientes. Revisar visual y funcionalmente con sesión autenticada en escritorio y móvil.

## 27/11/2026 — Retiro de propuesta de validación

- Por solicitud del usuario se revierte la propuesta del paso 3 y el cambio que permitía avanzar asignando solo SKU; se recupera la condición anterior y queda pendiente redefinir la validación.

## 27/11/2026 — Campos y valores previstos para importar productos

- Archivos: `src/app/herramientas/herramientas.component.ts`, `.html`, `.scss` y este documento. La correspondencia exige asignar SKU, nombre y precio público para avanzar; los señala con un asterisco en el selector y muestra `* Código (SKU)` mientras falta asignarlo. Los campos obligatorios para clientes siguen pendientes de definición.
- Para futuras altas, cuando no se suministren, el usuario establece: estado activo, moneda pesos, cambio de precio con compra y gestión de stock habilitados, existencia negativa deshabilitada e IVA 21 %. Otros datos no especificados se plantean en cero; queda por precisar cuáles corresponde inicializar así sin afectar campos no numéricos o restricciones del modelo.
- Los valores predeterminados aplican a altas, no a modificaciones. Su aplicación, la representación y validación de los datos suministrados, y la importación permanecen pendientes; el modelo guarda estas opciones como flags y el IVA 21 % con código 5. No se escriben productos en esta etapa.

## 27/11/2026 — Estado visual del botón Siguiente

- Archivos: `src/app/herramientas/herramientas.component.html`, `.scss` y este documento. El botón Siguiente del asistente distingue su estado habilitado con fondo violeta y texto blanco, y el deshabilitado con tonos grises; las acciones se adaptan al ancho disponible.
- Se conserva la condición existente: se habilita después de leer las columnas. Pendiente revisión visual autenticada en escritorio y móvil.

## 26/11/2026 — Criterios planteados para importar productos

- El usuario plantea distinguir productos nuevos y existentes por código: el asistente deberá contemplar la incorporación cuando no exista y la modificación cuando exista.
- En modificaciones deben contemplarse opciones como conservar la existencia y actualizar el precio de compra recalculando el precio de venta. Quedan por definir el alcance, los valores iniciales de esas opciones y la fórmula aplicable; no implica que ya estén implementadas.
- El formulario actual calcula el precio público a partir de `costoTotal` y `margenPublico`; queda pendiente precisar cómo se obtiene el costo total desde el costo importado y qué margen corresponde usar, además de las reglas para clientes, campos vacíos, validación, concurrencia y sincronización.

## 26/11/2026 — Correspondencia de columnas CSV

- Archivos: `src/app/herramientas/herramientas.component.ts`, `.html`, `.scss` y este documento. El asistente usa el stepper de Angular Material con estilos Daxa; lee localmente el encabezado UTF-8 con separador elegido y permite vincular columnas a campos existentes de productos o clientes sin asignaciones duplicadas.
- La correspondencia permanece en memoria y no importa ni modifica datos. Validación, confirmación, resultado, reglas para coincidencias y campos vacíos, y escritura sincronizada quedan pendientes de definición. Requiere revisión visual autenticada en escritorio y móvil.

## 26/11/2026 — Primera etapa de importación CSV

- Archivos: `src/app/herramientas/herramientas.component.ts`, `.html`, `.scss` y este documento. Productos y Clientes abren el asistente con las cinco etapas de referencia y permiten seleccionar o arrastrar un único archivo `.csv`; la selección se mantiene solo en memoria y puede descartarse al volver.
- La extensión no valida el contenido. Columnas, validación, confirmación, resultado y plantilla están pendientes de definición; no se lee ni se importa el archivo, ni se modifican datos. Pendiente revisión visual y funcional autenticada en escritorio y móvil.

## 26/11/2026 — Opciones de importación

- Archivos: `src/app/herramientas/herramientas.component.html` y este documento. Por solicitud del usuario se retiran los paneles de Proveedores y Categorías; permanecen Productos y Clientes.
- La pantalla que abrirán sus botones está pendiente de los detalles del usuario. Las importaciones siguen deshabilitadas.

## 26/11/2026 — Ubicación de pestañas de Herramientas

- Archivos: `src/app/herramientas/herramientas.component.ts`, `.html`, `.scss` y este documento. La navegación se ubica en la franja del encabezado, con el estilo de Administración, y el contenido queda en una tarjeta independiente. Se conserva Importación como única sección y sus acciones pendientes.
- Pendiente revisión visual autenticada en escritorio y móvil.

## 26/11/2026 — Pestaña de importación en Herramientas

- Archivos: `src/app/herramientas/herramientas.component.ts`, `.html`, `.scss` y este documento. Se incorpora la primera pestaña, Importación, con paneles para productos, clientes, proveedores y categorías, adaptados a móvil.
- Los botones permanecen deshabilitados: todavía no existe un proceso de importación ni se han definido los contratos y validaciones necesarios para escribir datos. No se muestra un historial ficticio. Pendiente diseñar e implementar cada importación y verificar visualmente la pantalla autenticada.

## 26/11/2026 — Pantalla de Herramientas

- La entrada del menú se ubica entre Usuarios y Tema y abre `/herramientas`, con diseño Daxa inspirado en Administración y contenido inicial sin funciones de importación.
- El menú y la nueva ruta se restringen a administradores: el guard consulta `tipoAdmin` en el documento de usuario de la sesión y deniega el acceso si no puede comprobarlo. La autorización efectiva de datos depende también de las reglas del servidor.
- Archivos: `src/app/common/header/header.component.html`, `src/app/app.routes.ts`, `src/app/herramientas/` y este documento. Pendiente diseñar e implementar las herramientas y verificar visualmente la pantalla y el acceso con distintos usuarios.

## 26/11/2026 — Retiro de la vista previa de CSV

- Por decisión del usuario se retira el análisis de CSV del listado de productos y sus componentes; la nueva herramienta de importación queda pendiente de diseño e implementación.
- Archivos: `src/app/stock/productos-list/productos-list.component.ts` y `.html`, `src/app/common/header/header.component.html` y este documento; se eliminan los archivos de `src/app/stock/importar-csv/`.
- El menú del encabezado muestra «Herramientas» solo a administradores, antes de cerrar sesión, como opción aún sin acción ni ruta. La entrada histórica siguiente describe la versión retirada y no implica que continúe disponible.

## 25/11/2026 — Vista previa de CSV de artículos

- Decisión del usuario: los CSV pueden provenir de distintos proveedores o programas; SKU de Gessi es la clave principal de búsqueda, con código de barras como alternativa.
- Archivos: `src/app/stock/importar-csv/`, `src/app/stock/productos-list/productos-list.component.ts`, `.html` y este documento. Se incorpora un análisis local UTF-8 con mapeo de SKU, barras y nombre, búsqueda exacta y aviso de duplicados y conflictos. No crea ni modifica artículos.
- Pendientes: decidir identidad entre fuentes y cambios de SKU, tratamiento de campos vacíos, precios, impuestos, stock y proveedor; diseñar validaciones, confirmación, concurrencia, sincronización y recuperación antes de implementar escritura. La coincidencia por barras es una sugerencia para revisión.

## 25/11/2026 — Ordenamiento del listado de arqueos

- Archivos: `src/app/caja/listado/arqueos-list/arqueos-list.component.ts`, `.html`, `.scss` y este documento. Apertura, cierre, ventas y gastos se ordenan con Angular Material antes de paginar; el orden inicial sigue siendo apertura descendente. Los importes se comparan por los mismos totales mostrados y las fechas por su valor temporal.
- Se conserva la consulta de cajas cerradas y el desplazamiento responsive existente. Pendiente revisión visual autenticada en móvil y escritorio.

## 25/11/2026 — Corrección del predeploy de Functions

- Archivos: `functions/tsconfig.dev.json`, `functions/.eslintrc.js`, `functions/src/factura/arca/padron.service.ts`, `functions/src/factura/emiteFactura.ts`, `functions/src/imagenes/generaQRFactura.ts`, `functions/src/imagenes/getImageForPDF.ts`, `functions/src/mail/enviarMail.ts` y `functions/src/padron/consultaPadron.ts`.
- Se quitan líneas en blanco que incumplían ESLint y se incorpora el análisis de las pruebas JavaScript CommonJS al proyecto de desarrollo, permitiendo `require` solo en esas pruebas. No se modifican contratos ni lógica de las funciones.

## 25/11/2026 — Comprobantes de monotributistas

- Decisión del usuario: cuando el emisor es monotributista, las facturas y las notas de crédito y débito locales son clase C, cualquiera sea la condición del receptor. Fuente: https://www.arca.gob.ar/monotributo/ayuda/facturacion.asp.
- Archivos: `src/app/factura/emitir/procesar/comprobante-procesar.component.ts`, `clase-c.ts`, `clase-c.spec.ts`, `src/app/factura/emitir/forma/comprobante-forma.component.ts`, `src/app/factura/emitir/comprobante-emite.component.ts`, `src/app/factura/services/comprobante-estado.service.ts`, `src/app/factura/services/imprimir.service.ts`, `public/pdf/factura/facturaC.json`, `notacreditoC.json`, `notadebitoC.json` y este documento. Se usa código 11, 12 o 13, subtotal igual al total e IVA cero sin alícuotas en WSFE; el total comercial existente no cambia. La identidad fiscal y plantillas corresponden a clase C.
- Pendientes: homologar la emisión y verificar visual y fiscalmente las plantillas; el formato de ticket C usa por ahora hoja completa. Persisten las limitaciones documentadas de notas en caja, saldo, stock y recuperación de resultados inciertos. Verificar en ARCA cualquier solicitud previa incierta antes de reintentar.

## 22/11/2026 — Resultado y vista previa de notas fiscales

- Archivos: `src/app/factura/emitir/procesar/comprobante-procesar.component.ts`, `src/app/factura/services/imprimir.service.ts`, `public/pdf/factura/notacreditoA.json`, `notacreditoB.json`, `notadebitoA.json`, `notadebitoB.json` y este documento.
- Se espera la respuesta fiscal, el guardado y la apertura del PDF en orden; se elimina el aviso «Salir» y se evita que el cierre del indicador cierre el visor. Ante un fallo se distingue una autorización confirmada y se indica no volver a emitir; una nota autorizada permanece marcada en pantalla para impedir una nueva solicitud.
- Se crean plantillas A y B a partir de las facturas existentes, con nombre y código fiscal de la nota. La vista requiere comprobación visual y fiscal con un comprobante de homologación; no se realizó emisión de prueba. La recuperación ante respuesta fiscal incierta y los movimientos financieros de notas siguen pendientes.

## 22/11/2026 — Envío de notas a ARCA solicitado por el usuario

- Archivos: `src/app/factura/emitir/procesar/comprobante-procesar.component.ts` y `src/app/factura/emitir/comprobante-emite.component.html`. Tras seleccionar asociados, las notas C y D continúan hacia la solicitud fiscal, sin abrir el modal de pagos; se eliminan los avisos anteriores. La cancelación del selector sigue interrumpiendo la operación.
- El usuario solicita expresamente habilitar el envío. Los movimientos financieros de notas no están integrados: el flujo guarda pagos vacíos, no actualiza saldo ni registra la restitución o ingreso en efectivo. El ajuste de stock existente no es transaccional ni garantiza esperar sus escrituras; falta recuperación segura ante fallos e idempotencia. No se ha verificado la emisión en homologación ni desplegado Functions. Estas limitaciones siguen pendientes y requieren conciliación si se utiliza el circuito.

## 22/11/2026 — Migración de numeración de comprobantes

- Archivos: `src/app/DBase/Modelos/factura.model.ts`, `src/app/DBase/indexedDB/db.config.ts`, `src/app/DBase/indexedDB/db-migracion.ts`, `src/app/DBase/indexedDB/db-migracion.spec.ts` y este documento. En v6 el índice por número pasa a ser no único: se recrea durante la actualización sin modificar registros, y las bases nuevas usan la misma configuración.
- Permitir números repetidos no garantiza por sí solo la unicidad fiscal: falta validar tipo, punto de venta y número durante emisión y sincronización. La nota permanece bloqueada mientras faltan los efectos transaccionales y recuperación ante autorización incierta. No se han modificado datos reales ni comprobado sincronización entre dispositivos.
- Prueba automatizada preparada, no ejecutada: la compilación global de tests falla en los specs existentes de padrón y sonido. La migración requiere verificarse antes de usarse en bases con datos.

## 22/11/2026 — Consulta por número ante futuras numeraciones repetidas

- Archivo: `src/app/DBase/indexedDB/factura.service.ts`. La consulta por número devuelve el único resultado o informa un error si hay varios; no elige arbitrariamente entre tipos o puntos de venta. No tiene consumidores activos encontrados en el código.
- Esta protección prepara la migración, pero no cambia el índice ni el esquema y no habilita la emisión de notas. Siguen pendientes una búsqueda por identidad fiscal completa, migración y pruebas con bases existentes, efectos transaccionales y recuperación fiscal.

## 22/11/2026 — Distribución de notas por destino

- Archivos: `src/app/factura/emitir/procesar/procesos/imputacion-nota.ts` y `.spec.ts`, y este documento. Se incorpora un cálculo aislado en centavos: crédito a cuenta habilitada incluso bloqueada; débito hasta el límite disponible y excedente en efectivo; sin cuenta aplicable, efectivo. Saldo acreedor amplía disponibilidad y límite cero significa ilimitado.
- Este cálculo todavía no efectúa movimientos ni está conectado a la emisión. Permanecen pendientes transacción, concurrencia, recuperación, pruebas de integración y homologación; las notas siguen bloqueadas. El índice local único por número, compartido por tipos y puntos de venta, debe revisarse con una migración compatible antes de guardar notas con numeración fiscal independiente.

### Plan de migración y homologación — 22/11/2026

- El usuario confirma disponer de certificado y punto de venta de homologación configurados. El entorno de desarrollo usa el emulador local de Functions y la base `Gessi-prueba`; no se ha comprobado en esta sesión la configuración efectiva ni se ha emitido un comprobante.
- Antes de habilitar notas: crear y ensayar una migración que conserve los comprobantes existentes y permita números coincidentes entre tipos y puntos de venta, revisando el contrato de `getFacturaByNumero`. No modificar ni eliminar registros históricos. Probar actualización desde bases existentes y creación nueva antes de aplicar cualquier cambio de versión.
- El guardado de la nota y sus efectos locales debe ser transaccional e idempotente, con una recuperación que distinga emisión fiscal incierta de autorización confirmada y evite reemitir. Deben probarse fallos y concurrencia antes de homologar. Las salidas de caja por crédito y los ingresos por débito deben respetar la distribución documentada.
- El índice único actual por número, las escrituras de stock no esperadas y la ausencia de una consulta de recuperación fiscal impiden afirmar que el circuito es seguro. La emisión permanece bloqueada; no se ejecutaron cambios de esquema ni pruebas fiscales.

## 22/11/2026 — Preparación fiscal de comprobantes asociados

- Archivos: `functions/src/factura/arca/comprobantes-asociados.ts`, `functions/src/factura/arca/wsfe.service.ts` y este documento. El adaptador transforma referencias al contenedor `CbtesAsoc/CbteAsoc` de WSFEv1 y rechaza datos inválidos y referencias fiscales repetidas.
- `src/app/factura/emitir/procesar/comprobante-procesar.component.ts` incluye las referencias en el objeto fiscal preparado. Las notas siguen bloqueadas antes de ese paso mientras se implementan y comprueban los efectos de caja, saldo y stock, la recuperación y la autorización en homologación. No se desplegó la Cloud Function.

## 22/11/2026 — Integraciones de pago aplazadas

- Decisión del usuario: dejar Mercado Pago y Payway desactivados para incorporarlos más adelante. Se conservan sus archivos y dependencias sin modificar datos ni suscripciones.
- Archivos: `functions/src/index.ts`, `functions/tsconfig.json`, `functions/.eslintrc.js` y este documento. Se retiran las cuatro funciones de pago de las exportaciones y se excluyen sus carpetas de la compilación y el lint del backend mientras estén aplazadas.
- No se desplegó ni eliminó ninguna función remota: si existe una versión publicada, continúa activa hasta gestionarla expresamente. Antes de reactivar se requieren revisión de seguridad, idempotencia, contratos, pruebas y homologación por proveedor. Los pagos comerciales registrados en caja o cuenta corriente no dependen de estas exportaciones.

## 22/11/2026 — Revisión inicial de Cloud Functions

- Compilación: `functions/package.json` y `functions/package-lock.json` fijan `@types/node` 22.9.0 para el runtime Node 22 y TypeScript 4.9. La comprobación deja de fallar en `ffi.d.ts`; persisten errores propios de las integraciones de Mercado Pago y Payway, por lo que Functions aún no compila por completo.

- Archivos: `functions/src/mail/mailer.ts`, `functions/src/mail/enviarMail.ts`, `functions/src/imagenes/getImageForPDF.ts`, `functions/src/imagenes/generaQRFactura.ts`, `functions/src/imagenes/qr-arca.ts`, `src/app/common/service/bajaImagen/pdfImage.service.ts` y este documento.
- Se retira la credencial SMTP del código fuente y se requiere configurar `MAIL_USER` y `MAIL_PASSWORD` como secretos de la función. La rotación en el proveedor, la eliminación de secretos del historial y la configuración y despliegue en Firebase siguen pendientes.
- La descarga de imágenes para PDF requiere sesión verificada y restringe el objeto a la carpeta de imágenes de la cuenta indicada en el perfil. Las reglas locales de Firestore permiten modificar perfiles y cuentas a cualquier usuario autenticado: esta validación no garantiza aislamiento entre cuentas hasta corregir y verificar dichas reglas y el modelo de autorización.
- El QR usa la URL de ARCA con JSON en Base64, fecha civil y CAE numérico. Pendiente probar la función desplegada y escanear un comprobante de homologación.
- Pendientes: endurecer permisos de Firestore/Storage y demás endpoints, recuperación de emisión fiscal, compilación y pruebas separadas de las integraciones de pago. No se desplegaron cambios.

## 22/11/2026 — Emisión de notas de crédito y débito: reglas solicitadas

- Decisión del usuario, pendiente de implementación: al emitir cualquiera de las dos notas se selecciona obligatoriamente uno o varios comprobantes asociados en una ventana modal, en lugar de solicitar medios de pago. La selección debe conservarse en el arreglo previsto y transmitirse para la autorización fiscal.
- Para una cuenta corriente aplicable, las notas de débito incrementan la deuda hasta el límite disponible y el excedente se registra como efectivo; las notas de crédito tienen efecto inverso. Las condiciones de habilitación y bloqueo y el destino sin cuenta aplicable requieren aclaración antes de implementar.
- La emisión debe obtener credenciales, validar al menos un comprobante asociado, solicitar autorización y generar QR. Tras la autorización, el débito descuenta existencias como una factura y el crédito las restituye.
- Pendientes: definir elegibilidad de comprobantes y tratamiento de cuentas bloqueadas o deshabilitadas; verificar el contrato fiscal de asociaciones, concurrencia, idempotencia y recuperación posterior a la autorización. Estas reglas no están implementadas por esta anotación.

### Aclaraciones del usuario — 22/11/2026

- Una nota de débito para un cliente con cuenta corriente bloqueada o deshabilitada se imputa íntegramente a efectivo.
- Una nota de crédito se acredita en cuenta corriente aunque esté bloqueada; si no está habilitada, corresponde efectivo. Esta aclaración reemplaza la decisión anterior que exigía cuenta desbloqueada para acreditar una nota de crédito.
- Se pueden asociar facturas y notas anteriores del mismo cliente y letra fiscal. Queda pendiente definir cómo identificar al mismo cliente en comprobantes de consumidor final sin cliente registrado.
- Resta confirmar el signo del movimiento de efectivo en caja. La selección, los movimientos y la integración fiscal de estas reglas aún no están implementados.

### Selección obligatoria de asociados — 22/11/2026

- Aclaraciones del usuario: se permite asociar comprobantes sin cliente identificado; el efectivo de una nota de crédito sale de caja y el de una nota de débito ingresa, independientemente del pago original.
- Archivos: `src/app/factura/emitir/modal/asociados/`, `src/app/factura/emitir/procesar/comprobante-procesar.component.ts`, `src/app/factura/services/comprobante-estado.service.ts` y este documento. Ambas notas abren un modal con facturas y notas autorizadas de la misma letra y cliente; para cliente sin identificación se admiten comprobantes igualmente sin identificación. Exige al menos una selección y conserva las referencias en memoria.
- La emisión de ambas notas queda bloqueada tras la selección hasta implementar y validar transmisión fiscal y movimientos de cuenta corriente, caja y stock. No hay persistencia de la selección hasta que exista guardado del comprobante; no se han implementado aún los efectos solicitados.

### Ajustes del modal de asociados — 22/11/2026

- Archivos: `src/app/factura/emitir/modal/asociados/asociados.component.ts`, `.html`, `.scss`, `src/app/factura/emitir/procesar/comprobante-procesar.component.ts` y este documento. El modal no se cierra al pulsar fuera; ofrece búsqueda por número y encabezados ordenables, y muestra importes con `$`. La selección se conserva al filtrar u ordenar.
- No se modifica el bloqueo de emisión ni se implementan los efectos fiscales o financieros pendientes. Pendiente revisión visual autenticada en móvil y escritorio.

## 22/11/2026 — Acceso anterior a notas de crédito

- Decisión del usuario: dejar sin efecto la primera versión del selector y volver a abrir el formulario de emisión con tipo `C` desde el menú, como ocurre con las notas de débito.
- Archivos: `src/app/common/sidebar/sidebar.component.html`, `src/app/app.routes.ts` y este documento. Las direcciones del selector y de productos redirigen al formulario anterior; se conservan los archivos y datos existentes.
- El bloqueo de emisión fiscal permanece vigente: esta modificación restablece el acceso al formulario y no implementa ni valida las integraciones fiscales, de stock o financieras pendientes descritas a continuación.

## 21/11/2026 — Destino de la restitución por nota de crédito

- Decisión del usuario: la mercadería incluida en la nota de crédito vuelve a ingresar al stock.
- Si el cliente tiene cuenta corriente, el importe total de la nota se acredita en ella, independientemente de los medios de pago del comprobante original. El crédito reduce la deuda y puede generar saldo a favor; no se distribuye según los pagos originales.
- Si el cliente no tiene cuenta corriente, el importe total se restituye en efectivo mediante caja, independientemente de los medios de pago originales.
- Estas decisiones están pendientes de implementación. La emisión continúa bloqueada; resta definir el alcance de la devolución y verificar la integración fiscal, los movimientos y la recuperación ante fallos.

### Dos modalidades solicitadas — 21/11/2026

- Decisión del usuario: por comprobantes se devuelve el total de una o varias facturas sin editar sus conceptos; por productos se confecciona una nota editable con período asociado obligatorio. Ambas deben confirmar stock y destino financiero solo tras la autorización y prevenir duplicaciones.
- Aclaración posterior del usuario: para elegir cuenta corriente como destino de la nota debe estar habilitada y desbloqueada; en los demás casos corresponde efectivo. Esta decisión específica para notas de crédito prevalece sobre la regla anterior de permitir acreditar notas en cuentas bloqueadas. Los pagos y la consulta del historial siguen permitidos con bloqueo.
- Avance parcial en `src/app/factura/asociar/comprobante-asociar.component.ts` y `.html`: el buscador muestra únicamente códigos de factura conocidos y presenta punto de venta y estado. No valida todavía la elegibilidad fiscal ni las devoluciones anteriores; la continuación permanece deshabilitada.
- Pendiente implementar ambas modalidades, selección elegible y control de duplicados, integración de asociaciones o período con WSFEv1, confirmación, movimientos trazables e idempotentes y recuperación ante fallos posteriores a la autorización. El adaptador actual usa arreglos para `PeriodoAsoc` y `CbtesAsoc`; su forma SOAP debe verificarse antes de utilizarla. No hay emisión habilitada ni homologada.

### Confección por productos — 21/11/2026

- Archivos: `src/app/app.routes.ts`, `src/app/factura/asociar/comprobante-asociar.component.ts` y `.html`, `src/app/factura/emitir/comprobante-emite.component.ts`, `.html` y `.scss`, `src/app/factura/services/comprobante-estado.service.ts`, `src/app/DBase/Modelos/factura.model.ts` y este documento.
- Se agrega acceso al formulario existente y un período de fechas obligatorio, conservado en memoria durante la confección y compatible con comprobantes anteriores. La vista informa fechas vacías, invertidas y posteriores al día actual. No se guarda un borrador persistente.
- Continúa bloqueada toda emisión de notas de crédito. La interfaz todavía no transmite ni valida el período al emitir; faltan la confirmación, integración fiscal, movimientos financieros y de stock idempotentes y recuperación. No se considera terminada esta modalidad.

### Revisión de facturas seleccionadas — 21/11/2026

- Archivos: `src/app/factura/asociar/comprobante-asociar.component.ts`, `.html` y `.scss`; este documento. Se muestra el detalle original de cada factura y el total seleccionado sin controles de edición.
- Se impide seleccionar registros sin CAE, número, artículos o total válido, anulados, o con una referencia local en una nota de crédito autorizada. Una referencia previa puede ser parcial: se exige conciliación en vez de suponer que corresponde otra devolución total. Esto solo revisa referencias disponibles localmente y no garantiza que no existan notas históricas, por período o emitidas en otros dispositivos.
- La RG 4540, artículo 3, exige identificar individualmente la factura en determinados ajustes por diferencias de precio o cantidad; la modalidad por período necesita una validación del motivo antes de habilitar la emisión. Fuente: https://biblioteca.arca.gob.ar/search/query/norma.aspx?p=t%3ARAG%7Cn%3A4540%7Co%3A3%7Ca%3A2019%7Cf%3A31%2F07%2F2019.
- El servicio existente de stock inicia las escrituras mediante una suscripción interna, no espera el resultado ni asegura idempotencia. Las modalidades siguen bloqueadas hasta resolver los efectos y la conciliación fiscal/local.

## 19/11/2026 — Referencias de comprobantes asociados

- Decisión del usuario: permitir seleccionar varios comprobantes de todas las clases, pertenecientes a un solo cliente.
- Archivo: `src/app/DBase/Modelos/factura.model.ts`. Se agrega la referencia opcional `comprobantesAsociados`, compatible con registros anteriores; conserva identificador local y datos fiscales del documento asociado.
- Esta etapa solo define el contrato: no implementa selección, persistencia efectiva, emisión, migración de índices ni efectos en caja, stock o cuenta corriente. Quedan pendientes la validación fiscal, homologación y las definiciones sobre devolución y distribución del crédito.

### Primera vista del selector — 19/11/2026

- Archivos: `src/app/factura/asociar/comprobante-asociar.component.ts`, `.html`, `.scss` (nuevos), `src/app/app.routes.ts`, `src/app/common/sidebar/sidebar.component.html` y `src/app/factura/emitir/procesar/comprobante-procesar.component.ts`.
- El acceso Nota de Crédito abre un buscador local con filtros, orden y selección múltiple limitada al mismo cliente identificado. La selección permanece en memoria mientras se muestra la pantalla. La ruta anterior redirige al buscador y el procesamiento Angular rechaza notas de crédito; el botón de continuación está deshabilitado. Esto no modifica ni bloquea la Cloud Function para llamadas externas.
- Sin cambios de esquema, sincronización o datos. Se consultan todos los registros locales y el filtro de letra reconoce los códigos fiscales A, B, C y M de factura, débito y crédito. La opción permanece visible solo fuera de producción, como antes.
- Pendientes: revisión visual autenticada en móvil/escritorio; selección persistente, reglas fiscales, homologación y efectos en caja, stock y cuenta corriente. No se debe considerar habilitada la emisión de notas de crédito.

### Punto de venta automático del selector — 19/11/2026

- Decisión del usuario: el dispositivo utiliza un único punto de venta; el selector debe asumirlo y no ofrecer un filtro manual de punto de venta.
- Archivos: `src/app/factura/asociar/comprobante-asociar.component.ts` y `.html`; este documento. El selector observa el punto de venta de `DipsUsuarioService` antes de consultar y conserva solo los comprobantes correspondientes. Si cambia, limpia la selección y vuelve a cargar. Como no existe índice por punto de venta en la tabla, la restricción se aplica en memoria tras la lectura, sin alterar el esquema.
- El servicio compartido existente asigna punto de venta 1 si no encuentra sucursal activa; este comportamiento preexistente también afecta al selector y requiere revisión separada si no representa la configuración deseada. La emisión continúa bloqueada en la aplicación.

### Modalidades de búsqueda de comprobantes — 19/11/2026

- Ajuste solicitado: al buscar por comprobante se puede seleccionar uno sin cliente registrado, incluidos comprobantes a consumidor final. La selección múltiple por cliente sigue requiriendo identificador y letra fiscal comunes. Archivos: `src/app/factura/asociar/comprobante-asociar.component.ts` y `.html`. La emisión continúa pendiente.
- Decisión del usuario: buscar por comprobante permite una sola selección; buscar por cliente permite varias del mismo cliente y letra. En esta última modalidad no se muestra filtro de letra. El tipo se presenta como factura, nota de crédito o nota de débito, sin confundirlo con la letra.
- Archivos: `src/app/factura/asociar/comprobante-asociar.component.ts`, `.html` y este documento. Se retira la columna de punto de venta, que continúa aplicándose automáticamente. Al cambiar de modalidad se limpia la selección. En selección múltiple, códigos sin letra fiscal conocida quedan sin seleccionar para evitar mezclas no verificadas; se muestran como otros en la lista.
- La vista sigue siendo de revisión, sin emisión ni persistencia. Quedan pendientes la validación fiscal, la revisión visual y las definiciones de efectos comerciales.

### Colores del selector — 19/11/2026

- Archivo: `src/app/factura/asociar/comprobante-asociar.component.scss`. Se distinguen con fondos el área de filtros y el listado, con variantes para tema claro y oscuro y conservación del desplazamiento horizontal en móvil. Sin cambios de datos ni comportamiento. Pendiente revisión visual autenticada.
- Ajuste solicitado: filtros, encabezado y listado usan el celeste existente del tema (`--whiteColor`); se conservan las variantes oscuras. Pendiente revisión visual.
- Ajuste posterior: el primer fondo incluye el texto introductorio y los filtros; el segundo cubre únicamente las filas del listado y deja libre el encabezado de columnas. Se mantiene el comportamiento responsive y el tema oscuro.
- Ajuste de filtros: se compacta «Buscar por», se elimina el filtro de tipo y se alinea a la derecha la búsqueda por número o cliente; en móvil los controles ocupan el ancho disponible. Archivos `.ts`, `.html` y `.scss` del selector. Sin cambios en persistencia ni emisión.
- Se retira también el filtro de letra fiscal; la letra sigue visible en la tabla y se mantiene la validación de letra común en la selección múltiple por cliente.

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
# 29/11/2026 — Búsqueda en confirmación de productos

- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, su prueba y este documento. La búsqueda del paso 4 incluye los valores originales de todas las columnas del CSV, además de los datos visibles de la fila; conserva los filtros, el orden y la paginación. No modifica datos ni implementa la importación.

## 29/11/2026 — Retiro del buscador de confirmación

- A pedido del usuario se retira el buscador del paso 4 y su lógica, estilos y prueba específica. Se mantienen los filtros por indicador, el orden y la paginación. Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html`, `.scss`, `.spec.ts` y este documento.

## 29/11/2026 — Modalidad de importación de productos

- Se incorporan en el paso 4 paneles para seleccionar todos, solo nuevos o solo existentes; la selección permanece en memoria. Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html`, `.scss`, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html` y este documento.
- La selección todavía no ejecuta ni filtra una importación: siguen pendientes las reglas numéricas, de precio y stock, la escritura segura y el resultado real comparativo del paso 5. En existentes, los campos no asignados y las celdas vacías conservan el valor anterior según las decisiones registradas.

## 29/11/2026 — Procesamiento de importación de productos

- Decisiones del usuario: en existentes solo se reemplazan los campos asignados con datos, sin recalcular precio, costo ni stock; los vacíos conservan el valor anterior. El último punto o coma es decimal, incluso con tres cifras posteriores.
- Archivos: `src/app/herramientas/importacion/productos/importacion-productos.service.ts`, `.spec.ts`, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.scss`, `.spec.ts`, `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.html` y este documento.
- El asistente confirma la modalidad, valida el archivo completo incluido y guarda el lote en una transacción IndexedDB; una fila inválida cancela el lote. Se relee el catálogo en la transacción, se respetan las exclusiones, se rechazan SKU ausentes o duplicados y códigos de barras duplicados, y se marcan los productos para sincronizar. Los grupos previos al separador decimal deben contener tres dígitos. Las altas usan el modelo existente, tipo producto, gestión de stock y actualización de precio habilitadas, y sus valores predeterminados.
- El paso 5 compara los campos admitidos antes y después de la escritura local. La selección y el resultado permanecen en memoria; una recarga pierde el informe. La sincronización remota sigue el protocolo existente y sus conflictos no quedan resueltos por esta importación. Pendiente verificación funcional autenticada con datos de prueba y sincronización.

## 29/11/2026 — Confirmación desde los paneles de importación

- A pedido del usuario cada panel del paso 4 abre una confirmación específica para importar todos, solo nuevos o solo existentes; al aceptar se ejecuta esa modalidad. Se elimina el botón separado «Procesar importación». Los paneles se deshabilitan durante la carga, el procesamiento y después de completar la importación.
- Archivos: `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.ts`, `.html`, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.spec.ts` y este documento. Se conserva el resultado actual del paso 5 hasta recibir su nueva definición. Pendiente verificación visual y funcional autenticada.

## 29/11/2026 — Reversión del resumen de importación

- A pedido del usuario se revierte la última modificación de los cuatro paneles del paso 5, después de informar un problema en el paso 4. Se restaura el resultado comparativo y el contrato anterior del servicio. Archivos: `src/app/herramientas/importacion/productos/importacion-productos.service.ts`, `.spec.ts`, `src/app/herramientas/importacion/asistente-csv/asistente-csv.component.ts`, `.html`, `.spec.ts` y este documento. La causa del problema informado no se ha confirmado.

## 29/11/2026 — Comprobación del listado de confirmación

- El código existente mantiene en el paso 4 el listado de filas incluidas y la consulta mediante lápiz, con valores CSV y valores actuales. Se agrega una prueba de renderizado y apertura real del diálogo en `src/app/herramientas/importacion/productos/validacion/validacion-productos.component.spec.ts`. La prueba confirma que no se muestran las filas excluidas ni casillas de exclusión en confirmación.
- La prueba aislada pasa en Chrome Headless. Sigue pendiente identificar por qué el usuario no ve el comportamiento esperado en su pantalla; no se afirma que el problema esté resuelto sin reproducirlo.
