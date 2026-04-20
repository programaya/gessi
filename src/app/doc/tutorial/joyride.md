# 📘 Manual Sencillo de ngx-joyride
*Guía rápida para crear tours guiados en Angular*

---

## 🎯 ¿Qué es ngx-joyride?

Es una librería ligera para **Angular (versiones 2 a 11)** que te permite crear **tours interactivos** para guiar a tus usuarios por tu aplicación, mostrando explicaciones paso a paso sobre las funcionalidades clave.

✅ Sin dependencias pesadas (no usa Bootstrap ni jQuery)  
✅ Fácil de implementar  
✅ Totalmente personalizable

---

## 📦 Instalación

```bash
npm install ngx-joyride --save
```
_o con yarn:_
```bash
yarn add ngx-joyride
```

---

## ⚙️ Configuración Básica

### Paso 1: Importar el módulo
En tu `app.module.ts`:

```typescript
import { JoyrideModule } from 'ngx-joyride';

@NgModule({
  imports: [
    JoyrideModule.forRoot(), // ← Importante: forRoot() en el módulo principal
    // ... otros módulos
  ],
})
export class AppModule {}
```

> 💡 **Nota para módulos lazy-loaded**: Usa `JoyrideModule.forChild()` en los módulos que se cargan dinámicamente.

### Paso 2: Marcar los elementos en tu HTML
Agrega la directiva `joyrideStep` a los elementos que quieres destacar:

```html
<h1 joyrideStep="paso1" 
    title="Bienvenido" 
    text="Este es el título principal de tu aplicación">
    Mi Aplicación
</h1>

<button joyrideStep="paso2"
        title="Acción"
        text="Haz clic aquí para comenzar">
    Comenzar
</button>
```

### Paso 3: Iniciar el tour desde tu componente
Inyecta `JoyrideService` y llama a `startTour()`:

```typescript
import { JoyrideService } from 'ngx-joyride';

@Component({ ... })
export class MiComponente {
  constructor(private joyride: JoyrideService) {}

  iniciarTour() {
    this.joyride.startTour({
      steps: ['paso1', 'paso2'] // ← Orden de los pasos
    });
  }
}
```

### Paso 4: ¡Disfrutar! 🎉
Al ejecutar `startTour()`, el tour se mostrará automáticamente guiando al usuario.

---

## 🎨 Personalización

### Opciones principales en `startTour()`

| Opción | Tipo | Descripción | Ejemplo |
|--------|------|-------------|---------|
| `steps` | `string[]` | **Obligatorio**. Lista ordenada de pasos | `['paso1', 'paso2@/ruta']` |
| `startWith` | `string` | Paso por donde comenzar | `'paso2'` |
| `stepDefaultPosition` | `string` | Posición del tooltip | `'top'`, `'bottom'`, `'left'`, `'right'`, `'center'` |
| `themeColor` | `string` | Color del tour (hex) | `'#3b5560'` |
| `showCounter` | `boolean` | Mostrar contador de pasos | `true` |
| `showPrevButton` | `boolean` | Mostrar botón "Anterior" | `true` |
| `customTexts` | `object` | Textos personalizados de botones | `{ next: 'Siguiente', prev: 'Atrás', done: 'Finalizar' }` |
| `waitingTime` | `number` | Espera entre pasos (ms) | `500` |

**Ejemplo completo:**
```typescript
this.joyride.startTour({
  steps: ['paso1', 'paso2'],
  stepDefaultPosition: 'top',
  themeColor: '#2196F3',
  showPrevButton: true,
  customTexts: {
    next: 'Siguiente →',
    prev: '← Atrás',
    done: '¡Listo!'
  }
});
```

### Atributos en la directiva `joyrideStep`

```html
<div joyrideStep="miPaso"
     title="Título del paso"
     text="Descripción explicativa"
     stepPosition="right">
  Contenido del elemento
</div>
```

| Atributo | Requerido | Descripción |
|----------|-----------|-------------|
| `joyrideStep` | ✅ Sí | Nombre único del paso |
| `title` | ❌ No | Título del tooltip |
| `text` | ❌ No | Texto descriptivo |
| `stepPosition` | ❌ No | Posición: `'top'`, `'right'`, `'bottom'`, `'left'`, `'center'` |

---

## 🧩 Funcionalidades Avanzadas

### 🔹 Contenido HTML personalizado
Usa `stepContent` en lugar de `text` para incluir HTML complejo:

```html
<!-- Elemento objetivo -->
<div joyrideStep="paso1" [stepContent]="miContenido">
  Elemento a destacar
</div>

<!-- Plantilla con contenido personalizado -->
<ng-template #miContenido>
  <h4>¡Atención!</h4>
  <p>Puedes incluir <strong>HTML</strong>, imágenes, enlaces, etc.</p>
</ng-template>
```

### 🔹 Pasar datos dinámicos al contenido
Usa `stepContentParams` para inyectar variables:

```html
<div joyrideStep="paso1" 
     [stepContent]="saludo"
     [stepContentParams]="{ nombre: 'María' }">
  Elemento
</div>

<ng-template #saludo let-nombre="nombre">
  ¡Hola, {{ nombre }}! 👋
</ng-template>
```

### 🔹 Botones y contador personalizados
Puedes reemplazar los botones por tus propios componentes:

```html
<div joyrideStep="paso1"
     [nextTemplate]="btnSiguiente"
     [counterTemplate]="miContador">
  Contenido
</div>

<ng-template #btnSiguiente>
  <button mat-raised-button color="primary">Avanzar</button>
</ng-template>

<ng-template #miContador let-actual="step" let-total="total">
  Paso {{ actual }} de {{ total }}
</ng-template>
```

> ⚠️ **Importante**: Estas plantillas solo se definen en el **primer paso** del tour.

---

## 🔄 Navegación entre múltiples páginas

Si tus pasos están en diferentes rutas, usa el formato `nombrePaso@ruta`:

```typescript
this.joyride.startTour({
  steps: [
    'menu@/',                    // Paso en la ruta raíz
    'perfil@/usuario/detalles',  // Paso en otra ruta
    'ayuda@/soporte'             // Paso en módulo lazy-loaded
  ]
});
```

---

## 🎧 Escuchar eventos del tour

### Opción A: Eventos en la directiva
```html
<div joyrideStep="paso1" 
     (next)="onSiguiente()" 
     (done)="onFinalizar()">
  Contenido
</div>
```

```typescript
onSiguiente() {
  // Lógica cuando se presiona "Siguiente"
  console.log('Avanzando al siguiente paso...');
}

onFinalizar() {
  // Lógica al terminar el tour
  console.log('Tour completado ✅');
}
```

### Opción B: Suscribirse a `startTour()`
```typescript
this.joyride.startTour({ steps: ['paso1', 'paso2'] })
  .subscribe({
    next: (paso) => console.log('Paso actual:', paso),
    error: (err) => console.error('Error en el tour:', err),
    complete: () => console.log('Tour finalizado')
  });
```

> 💡 **Tip útil**: Usa los eventos `(next)` o `(prev)` si el siguiente elemento está oculto con `*ngIf`, para mostrarlo antes de que el tour intente ubicarlo.

---

## 🛠️ Métodos útiles del servicio

| Método | Descripción |
|--------|-------------|
| `startTour(options)` | Inicia el tour con las opciones configuradas |
| `closeTour()` | Cierra el tour programáticamente |

**Ejemplo para cerrar manualmente:**
```typescript
// Cerrar el tour desde cualquier parte del código
this.joyride.closeTour();
```

---

## 🐛 Depuración y logs

Activa los logs para ver información útil durante el desarrollo:

```typescript
this.joyride.startTour({
  steps: ['paso1', 'paso2'],
  logsEnabled: true  // ← Muestra mensajes en consola
});
```

---

## ✅ Checklist de implementación

- [ ] Instalar `ngx-joyride` con npm/yarn
- [ ] Importar `JoyrideModule.forRoot()` en `AppModule`
- [ ] Agregar `joyrideStep` a los elementos HTML objetivo
- [ ] Inyectar `JoyrideService` en el componente
- [ ] Llamar a `startTour()` con la lista de pasos en orden
- [ ] (Opcional) Personalizar textos, colores y plantillas
- [ ] (Opcional) Configurar eventos para lógica adicional

---

## 🔗 Recursos adicionales

- **Demo oficial**: [Ver tour de ejemplo](https://www.npmjs.com/package/ngx-joyride)  
- **Versión compatible**: Angular 2 - 11  
- **Licencia**: MIT  
- **Última versión**: 2.5.0

> ⚠️ **Nota importante**: Esta librería no ha sido actualizada recientemente (última publicación hace ~4 años). Para proyectos nuevos en Angular 12+, considera evaluar alternativas más modernas o verificar compatibilidad antes de implementar.

---

¿Necesitas ayuda para adaptar este tour a tu aplicación de facturación con Angular? Puedo ayudarte a integrar `ngx-joyride` con tus componentes existentes o sugerir alternativas compatibles con versiones más recientes de Angular. 😊