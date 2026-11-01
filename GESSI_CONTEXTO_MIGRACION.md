# GESSI — CONTEXTO DE MIGRACIÓN A CODEX

Fecha: 31/10/2026

## 1. Objetivo

Continuar en Codex para Visual Studio Code
el desarrollo del proyecto Gessi iniciado en ChatGPT.

Este documento resume las decisiones importantes
y el estado conocido del trabajo.

No sustituye la inspección del código fuente real.

## 2. Proyecto

Gessi es una aplicación Angular que utiliza:

- Plantilla Daxa.
- Angular Material.
- SCSS.
- IndexedDB.
- Servicios de sincronización.

Verificar versiones y arquitectura en el repositorio.

## 3. Trabajo realizado y acordado

Se analizaron los módulos:

- Clientes.
- Stock.
- Cuenta corriente.
- IndexedDB.
- Sincronización.

Se acordó:

1. Centralizar utilidades genéricas de flags.
2. Conservar los valores y nombres de flags de Stock.
3. Utilizar la notación 1 << n con comentario decimal.
4. Incorporar los flags CtaCte y CtaCteBloqueada.
5. Mantener Cliente.activo independiente de cuenta corriente.
6. Almacenar saldo en Clientes.
7. Impedir deshabilitar CtaCte con saldo distinto de cero.
8. Incorporar limiteCredito y diaCredito.
9. Organizar el formulario de Clientes como Stock.
10. Documentar código y agregar mensajes de depuración.

## 4. Arquitectura requerida para Clientes

El formulario debe tener:

- Componente padre clientes-form.
- Componente hijo General.
- Componente hijo Cta. Cte.
- Servicio compartido del formulario.

El patrón debe seguir la arquitectura real
del formulario de Stock.

El padre administra el estado general,
la carga y el guardado.

Los hijos administran sus secciones.

La pestaña General conserva toda su funcionalidad.

La pestaña Cta. Cte. permite editar:

- Habilitación de cuenta corriente.
- Bloqueo de cuenta corriente.
- Límite de crédito.
- Días de crédito.

El saldo se muestra como solo lectura.

## 5. Estado de implementación

En ChatGPT se generaron propuestas de código
para el formulario de Clientes.

Sin embargo, hubo problemas reiterados
para descargar los archivos.

NO asumir que esos cambios están instalados
en el proyecto.

Tampoco asumir que los archivos propuestos
fueron compilados o probados.

Inspeccionar el repositorio para determinar
qué existe realmente.

## 6. Primera tarea de Codex

IMPORTANTE: comenzar únicamente con análisis.

No modificar archivos todavía.

Analizar:

1. Arquitectura del formulario de Stock.
2. Componente padre de Stock.
3. Componentes hijos de Stock.
4. Servicio compartido de Stock.
5. Formulario actual de Clientes.
6. Modelo Cliente.
7. Flags existentes.
8. Servicios IndexedDB.
9. Sincronización.
10. Dependencias y posibles incompatibilidades.

Presentar:

- Estado actual del proyecto.
- Diferencias respecto de la arquitectura deseada.
- Archivos que deben modificarse.
- Riesgos de compatibilidad.
- Plan de implementación por etapas.

Esperar autorización antes de modificar código.

## 7. Documentos obligatorios

AGENTS.md:
Instrucciones permanentes de Codex.

GESSI_REGLAS_DESARROLLO.md:
Reglas de negocio y decisiones pendientes.

GESSI_CONTEXTO_MIGRACION.md:
Resumen del contexto anterior.

Código fuente:
Referencia principal de lo realmente implementado.

## 8. Forma de trabajo

- Conservar el diseño y arquitectura existentes.
- Evitar modificaciones innecesarias.
- Documentar el código.
- Agregar mensajes de consola útiles.
- Verificar dependencias antes de modificar.
- Ejecutar pruebas disponibles.
- Informar errores reales.
- Actualizar la documentación al finalizar.

## 9. Prioridad actual

Primera etapa:

Reorganizar el formulario de Clientes
siguiendo la arquitectura de Stock.

Segunda etapa:

Proteger el saldo almacenado frente
a modificaciones y sincronización.

Etapas posteriores:

Integrar movimientos, pagos, ajustes,
notas fiscales, límites, alertas y dashboard.

No implementar todo simultáneamente.