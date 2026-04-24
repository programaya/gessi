# 🔄 Alternativas a ngx-joyride compatibles con Angular 14-18+

Aquí tienes las mejores opciones **activamente mantenidas** para crear tours guiados en Angular moderno:

---

## 🥇 1. **angular-shepherd** ⭐ Recomendada

| Característica | Detalle |
|---------------|---------|
| **Última versión** | `22.0.0` (febrero 2026) [[37]] |
| **Compatibilidad** | Angular 8+ (probada en 17/18) [[35]] |
| **Mantenimiento** | ✅ Activo (actualizada hace 4 días) [[42]] |
| **Licencia** | AGPL-3.0 / Comercial [[43]] |
| **Bundle size** | ~15KB gzipped [[1]] |

### ✅ Ventajas
- Framework-agnostic: funciona con Angular, React, Vue [[38]]
- Accesibilidad completa (navegación por teclado, focus management) [[1]]
- Posicionamiento inteligente con Floating UI [[1]]
- Wrapper oficial para Angular con soporte para componentes standalone [[1]]

### ⚠️ Consideraciones
- Curva de aprendizaje moderada para personalizaciones avanzadas
- Requiere configuración adicional para analytics

### 📦 Instalación
```bash
npm install angular-shepherd shepherd.js --save
```

### 🔧 Configuración básica
```typescript
// app.config.ts (Angular 14+ standalone)
import { provideShepherd } from 'angular-shepherd';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimationsAsync(),
    provideShepherd() // ← Proveedor del tour
  ]
};
```

```typescript
// En tu componente
import { ShepherdService } from 'angular-shepherd';

constructor(private shepherd: ShepherdService) {}

iniciarTour() {
  this.shepherd.start({
    useModalOverlay: true,
    steps: [
      {
        attachTo: { element: '.mi-boton', on: 'bottom' },
        title: 'Bienvenido',
        text: 'Este es tu primer paso'
      }
    ]
  });
}
```

---

## 🥈 2. **@abbasmgz/ngx-web-tour** ⭐ Ligera y moderna

| Característica | Detalle |
|---------------|---------|
| **Última versión** | `1.0.9` (diciembre 2025) [[46]] |
| **Compatibilidad** | Angular 14+ |
| **Mantenimiento** | ✅ Activo (actualizada hace 4 meses) [[46]] |
| **Licencia** | MIT (gratuita para uso comercial) [[1]] |
| **Bundle size** | ~8KB |

### ✅ Ventajas
- Cero dependencias externas más allá de Angular [[1]]
- Diseñada específicamente para Angular moderno [[47]]
- Documentación clara con ejemplos funcionales [[1]]
- Soporte para contenido HTML personalizado

### ⚠️ Consideraciones
- Comunidad más pequeña (~450 stars en GitHub) [[1]]
- Menos integraciones de terceros disponibles

### 📦 Instalación
```bash
npm install @abbasmgz/ngx-web-tour --save
```

---

## 🥉 3. **Driver.js** + integración manual ⭐ Ultra-ligera

| Característica | Detalle |
|---------------|---------|
| **Última versión** | `1.3.2` (noviembre 2025) [[59]] |
| **Compatibilidad** | Framework-agnostic (funciona con cualquier Angular) [[56]] |
| **Mantenimiento** | ✅ Muy activo [[56]] |
| **Licencia** | MIT |
| **Bundle size** | ~7KB gzipped [[1]] |

### ✅ Ventajas
- Extremadamente ligera y rápida [[1]]
- Motor de overlays y highlighting excelente [[1]]
- TypeScript nativo con buen soporte de tipos [[1]]
- Sin dependencias externas [[59]]

### ⚠️ Consideraciones
- Requiere integración manual con Angular (no hay wrapper oficial)
- Tours multipágina necesitan lógica de routing personalizada [[1]]

### 📦 Instalación
```bash
npm install driver.js --save
```

### 🔧 Ejemplo de uso en Angular
```typescript
import Driver from 'driver.js';
import 'driver.js/dist/driver.min.css';

iniciarTour() {
  const driver = new Driver({
    opacity: 0.75,
    padding: 10,
    allowClose: true,
    doneBtnText: 'Finalizar',
    nextBtnText: 'Siguiente',
    prevBtnText: 'Atrás'
  });

  driver.defineSteps([
    {
      element: '.mi-elemento',
      popover: {
        title: 'Título',
        description: 'Descripción del paso',
        position: 'right'
      }
    }
  ]);

  driver.start();
}
```

---

## 🏅 4. **Intro.js** (con wrapper manual) ⭐ Probada y estable

| Característica | Detalle |
|---------------|---------|
| **Última versión** | `4.3.0` (julio 2025) [[70]] |
| **Compatibilidad** | Framework-agnostic |
| **Mantenimiento** | ✅ Estable (comunidad masiva) [[1]] |
| **Licencia** | GPL / Comercial (requiere licencia para uso comercial) [[1]] |
| **Bundle size** | ~10KB gzipped [[1]] |

### ✅ Ventajas
- Comunidad enorme (~23K stars) y documentación extensa [[1]]
- Soporte de localización para 30+ idiomas [[1]]
- Tours en SPA y multi-página [[1]]
- Muy estable y probada en producción

### ⚠️ Consideraciones
- **Licencia comercial requerida** para uso en productos comerciales [[1]]
- Los selectores pueden romperse con cambios de UI [[1]]
- No hay wrapper oficial moderno para Angular (requiere integración manual)

### 📦 Instalación
```bash
npm install intro.js @types/intro.js --save
```

---

## 📊 Comparativa rápida

| Librería | Angular 17/18 | Mantenimiento | Bundle | Licencia | Dificultad |
|----------|--------------|---------------|--------|----------|-----------|
| **angular-shepherd** | ✅ Sí | ✅ Muy activo | ~15KB | AGPL/Comercial | Media |
| **@abbasmgz/ngx-web-tour** | ✅ Sí | ✅ Activo | ~8KB | MIT | Baja |
| **Driver.js** | ✅ Sí* | ✅ Muy activo | ~7KB | MIT | Media-Alta* |
| **Intro.js** | ✅ Sí* | ✅ Estable | ~10KB | GPL/Comercial | Media* |
| **ngx-joyride** | ❌ No [[9]] | ❌ Inactivo | ~12KB | MIT | Baja |

\* Requiere integración manual sin wrapper oficial

---

## 🎯 Mi recomendación según tu caso

### Para tu aplicación de facturación en Angular con Firebase:

1. **Si buscas rapidez y simplicidad**: 
   → **@abbasmgz/ngx-web-tour** (MIT, ligera, Angular-native)

2. **Si necesitas máxima flexibilidad y accesibilidad**: 
   → **angular-shepherd** (más robusta, enterprise-ready)

3. **Si priorizas el tamaño del bundle**: 
   → **Driver.js** (7KB, pero requiere más código de integración)

4. **Si ya tienes licencia comercial o es proyecto open-source**: 
   → **Intro.js** (máxima estabilidad y documentación)

---

## 🔧 Tip para migrar desde ngx-joyride

Si ya usabas `ngx-joyride`, la transición más suave sería:

```typescript
// Estructura similar que puedes mantener
const steps = [
  { id: 'paso1', selector: '.btn-nuevo', title: 'Nuevo', text: 'Crear factura' },
  { id: 'paso2', selector: '.tabla-items', title: 'Items', text: 'Lista de productos' }
];

// En angular-shepherd se mapea fácilmente:
steps.map(step => ({
  attachTo: { element: step.selector, on: 'bottom' },
  id: step.id,
  title: step.title,
  text: step.text
}));
```

---

> 💡 **Nota importante**: Antes de implementar, verifica siempre la compatibilidad con tu versión exacta de Angular ejecutando `ng version` y revisando el `package.json` de la librería elegida en npm.

¿Te gustaría que te ayude a implementar alguna de estas opciones en tu proyecto de facturación? Puedo generarte el código específico para integrar el tour con tus componentes de PDF y formularios. 😊