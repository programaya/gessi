¡Sí! En **Angular**, existen varias **librerías** que te permiten crear una **guía interactiva para nuevos usuarios**, comúnmente llamada:

### 🎯 **"Tour Guiado", "Onboarding Experience" o "Feature Highlight"**

Estas herramientas te ayudan a mostrarle al usuario, por primera vez, cómo usar tu aplicación: destacando botones, secciones, menús, etc., con mensajes explicativos superpuestos en la pantalla.

---

## ✅ Librerías populares para Angular

Aquí tienes algunas de las más usadas:

---

### 1. **Intro.js (intro.js)**
- **Web**: [https://introjs.com](https://introjs.com)
- **Características**:
  - Muy popular y fácil de usar
  - Permite resaltar elementos del DOM
  - Soporta navegación paso a paso
  - Se puede personalizar el estilo
- **Instalación**:
```bash
npm install intro.js --save
```
- **Uso básico**:
  Agrega la directiva `intro` y `intro-title` a los elementos HTML:
```html
<div intro-js intro-title="Bienvenido a tu perfil" id="perfil-section">
  Aquí está tu información personal.
</div>
```
  Y desde TypeScript:
```ts
import introJs from 'intro.js';

introJs().start();
```

---

### 2. **Shepherd.js (con soporte para Angular)**
- **Web**: [https://shepherd.dev](https://shepherd.dev)
- **Características**:
  - Más avanzado que Intro.js
  - Muy flexible y configurable
  - Permite añadir botones, pasos condicionales, eventos, etc.
- **Para Angular** puedes usar un wrapper como **[angular-shepherd](https://www.npmjs.com/package/angular-shepherd)**

- **Instalación**:
```bash
npm install shepherd.js angular-shepherd --save
```

- **Ejemplo simple**:
```ts
import { ShepherdService } from 'angular-shepherd';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  constructor(private shepherdService: ShepherdService) {}

  ngOnInit() {
    this.shepherdService.modal = true;
    this.shepherdService.addSteps([
      {
        id: 'introduccion',
        text: 'Este es el área principal de tu dashboard.',
        attachTo: { element: '#dashboard', on: 'bottom' },
        buttons: [
          {
            text: 'Siguiente',
            action: this.shepherdService.next
          }
        ]
      },
      {
        id: 'menu',
        text: 'Desde aquí puedes navegar por toda la app.',
        attachTo: { element: '#nav-menu', on: 'right' },
        buttons: [
          {
            text: 'Anterior',
            action: this.shepherdService.back
          },
          {
            text: 'Finalizar',
            action: this.shepherdService.cancel
          }
        ]
      }
    ]);
    this.shepherdService.start();
  }
}
```

---

### 3. **ngx-intro (versión específica para Angular de Intro.js)**
- **Web**: [https://www.npmjs.com/package/ngx-intro](https://www.npmjs.com/package/ngx-intro)
- **Características**:
  - Especializado para Angular
  - Fácil integración con módulos
- **Instalación**:
```bash
npm install ngx-intro --save
```

---

### 4. **Clarity Design (por VMware)**
- **Web**: [https://clarity.design](https://clarity.design)
- **Características**:
  - No solo ofrece guías, sino también componentes UI completos
  - Tiene soporte para "Guided Tour"
  - Ideal si estás usando Clarity como framework UI

---

## 💡 Consejos adicionales

- Puedes guardar en **localStorage** o en la base de datos si el usuario ya vio el tour, para no mostrárselo cada vez.
- Combínalo con **Angular Animations** para efectos visuales suaves.
- Usa estas librerías tanto en web como en aplicaciones móviles híbridas (como Ionic + Angular).

---

## 🧪 Ejemplo visual

Imagina que tienes esta estructura en tu página:

```html
<div id="dashboard">
  <h2>Tu Dashboard</h2>
  <p>Información clave de tu cuenta.</p>
</div>

<nav id="nav-menu">
  <ul>
    <li>Inicio</li>
    <li>Perfil</li>
    <li>Ajustes</li>
  </ul>
</nav>
```

Y con cualquiera de las librerías anteriores, aparecerán **mensajes animados encima** de esos bloques, explicando qué son y cómo usarlos.

---

## 📦 ¿Cuál elegir?

| Librería | ¿Fácil de usar? | ¿Personalizable? | ¿Soporte en Angular? |
|---------|------------------|------------------|------------------------|
| **Intro.js** | ✅ Sí | ✅ Bastante | ✅ Sí (directamente o con ngx-intro) |
| **Shepherd.js** | 🟡 Un poco más complejo | ✅ Mucho | ✅ Sí (con angular-shepherd) |
| **ngx-intro** | ✅ Muy fácil | ⚠️ Menos que Shepherd | ✅ Sí |
| **Clarity** | 🟡 Intermedio | ✅ Sí | ✅ Sí |

---

¿Quieres que te ayude a instalar y configurar alguna de estas librerías paso a paso en tu proyecto Angular? ¡Puedo guiarte con código completo! 😊