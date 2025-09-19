¡Excelente idea! 🎨  
Agregar **temas personalizados** (por ejemplo: “azul corporativo”, “verde ecológico”, “morado creativo”, etc.) a tu plantilla Angular, **además de los modos claro/oscuro**, es totalmente posible y muy potente.

---

## ✅ Objetivo:
> Tener **múltiples temas de color** (no solo claro/oscuro) que el usuario pueda seleccionar, y que funcionen **en combinación con el modo claro/oscuro**.

---

## 🧩 Arquitectura recomendada:

Tu sistema tendrá **dos dimensiones**:

1. **Modo**: `light` | `dark` → controla fondos, textos, sombras, etc.
2. **Tema de color**: `default` | `corporate` | `eco` | `vibrant` → controla colores primarios, secundarios, acentos.

---

## 🚀 PASO 1: Define tus temas en `styles.scss`

Vamos a usar **clases CSS** para aplicar los temas, combinadas con tus variables existentes.

### 🔧 Modifica tu `styles.scss`:

Reemplaza o añade después de tu bloque `:root`:

```scss
/* ===== TEMAS DE COLOR ===== */

/* Tema por defecto (azul) */
.theme-default {
    --daxaColor: #0f79f3;        /* Azul corporativo */
    --primaryColor: #796df6;     /* Morado */
    --successColor: #2ed47e;     /* Verde */
    --dangerColor: #e74c3c;      /* Rojo */
    --warningColor: #ffb264;     /* Amarillo */
    --infoColor: #00cae3;        /* Cian */
}

/* Tema Verde Ecológico */
.theme-eco {
    --daxaColor: #2ecc71;        /* Verde brillante */
    --primaryColor: #27ae60;     /* Verde oscuro */
    --successColor: #1abc9c;     /* Turquesa */
    --dangerColor: #e74c3c;      /* Rojo (mantenido) */
    --warningColor: #f39c12;     /* Naranja cálido */
    --infoColor: #3498db;        /* Azul claro */
}

/* Tema Morado Creativo */
.theme-purple {
    --daxaColor: #9b59b6;        /* Morado vibrante */
    --primaryColor: #8e44ad;     /* Morado oscuro */
    --successColor: #2ecc71;     /* Verde */
    --dangerColor: #e74c3c;      /* Rojo */
    --warningColor: #f39c12;     /* Naranja */
    --infoColor: #3498db;        /* Azul */
}

/* Tema Rojo Energético */
.theme-red {
    --daxaColor: #e74c3c;        /* Rojo impactante */
    --primaryColor: #c0392b;     /* Rojo oscuro */
    --successColor: #2ecc71;     /* Verde */
    --dangerColor: #e74c3c;      /* Mismo */
    --warningColor: #f39c12;     /* Naranja */
    --infoColor: #3498db;        /* Azul */
}
```

---

## 🌓 PASO 2: Mantén el modo claro/oscuro

Tu archivo `_dark.scss` ya maneja el modo oscuro. Solo asegúrate de que **no sobreescriba los colores temáticos**.

### ✅ En `_dark.scss`, reemplaza todos los colores específicos (como `var(--daxaColor)`) por **variables**, no por valores fijos.

Por ejemplo, en lugar de:

```scss
a:hover { color: #0f79f3; } /* ❌ Valor fijo */
```

Usa:

```scss
a:hover { color: var(--daxaColor); } /* ✅ Usa la variable del tema */
```

> ✅ Revisa todo `_dark.scss` y asegúrate de que **todos los colores dinámicos usen `var(--nombreColor)`**, no valores HEX fijos.  
> Esto hará que el modo oscuro **herede los colores del tema activo**.

---

## 🎭 PASO 3: Aplica los temas en tu componente raíz (AppComponent)

En tu `app.component.html` (o en el componente que envuelve toda la app), aplica las clases dinámicamente:

```html
<div [class]="currentTheme + ' ' + (isDarkMode ? 'dark-theme' : '')">
  <router-outlet></router-outlet>
</div>
```

---

## 🧠 PASO 4: Crea un servicio para gestionar temas

Crea un servicio `ThemeService`:

```ts
// theme.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private currentTheme = 'theme-default';
  private isDarkMode = false;

  // Cambia el tema de color
  setTheme(theme: string) {
    this.currentTheme = theme;
    this.applyTheme();
  }

  // Alterna o establece modo oscuro
  setDarkMode(isDark: boolean) {
    this.isDarkMode = isDark;
    this.applyTheme();
  }

  // Aplica las clases al body o al elemento raíz
  private applyTheme() {
    const root = document.body.parentElement; // o document.body, según tu estructura
    // Remueve temas anteriores
    root.className = root.className.replace(/theme-\S+/g, '').trim();
    // Aplica nuevo tema y modo
    root.classList.add(this.currentTheme);
    if (this.isDarkMode) {
      root.classList.add('dark-theme');
    } else {
      root.classList.remove('dark-theme');
    }
  }

  getCurrentTheme() {
    return this.currentTheme;
  }

  getIsDarkMode() {
    return this.isDarkMode;
  }
}
```

---

## 🎛️ PASO 5: Usa el servicio en un componente (ej: selector de temas)

```ts
// theme-selector.component.ts
import { Component } from '@angular/core';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-theme-selector',
  template: `
    <div>
      <h4>Selecciona un tema:</h4>
      <button (click)="setTheme('theme-default')">Azul</button>
      <button (click)="setTheme('theme-eco')">Verde</button>
      <button (click)="setTheme('theme-purple')">Morado</button>
      <button (click)="setTheme('theme-red')">Rojo</button>

      <h4>Modo:</h4>
      <button (click)="toggleDarkMode()">🌙/{{ isDark ? '☀️' : '🌙' }}</button>
    </div>
  `
})
export class ThemeSelectorComponent {
  isDark = false;

  constructor(private themeService: ThemeService) {
    this.isDark = this.themeService.getIsDarkMode();
  }

  setTheme(theme: string) {
    this.themeService.setTheme(theme);
  }

  toggleDarkMode() {
    this.isDark = !this.isDark;
    this.themeService.setDarkMode(this.isDark);
  }
}
```

---

## 💾 (Opcional) Guarda la preferencia del usuario

Puedes guardar el tema y modo en `localStorage` para que persista entre sesiones:

```ts
// En ThemeService
constructor() {
  const savedTheme = localStorage.getItem('appTheme') || 'theme-default';
  const savedDark = localStorage.getItem('appDarkMode') === 'true';
  this.currentTheme = savedTheme;
  this.isDarkMode = savedDark;
  this.applyTheme();
}

private applyTheme() {
  // ... (código anterior)
  localStorage.setItem('appTheme', this.currentTheme);
  localStorage.setItem('appDarkMode', this.isDarkMode.toString());
}
```

---

## 🖼️ Resultado visual:

| Modo + Tema        | Ejemplo de uso                     |
|--------------------|------------------------------------|
| `light + theme-eco` | Fondo blanco suave, botones verdes |
| `dark + theme-eco`  | Fondo oscuro, botones verdes brillantes |
| `light + theme-red` | Fondo blanco, acentos rojos        |
| `dark + theme-red`  | Fondo negro, acentos rojos intensos |

---

## ✅ Ventajas de este enfoque:

- **Escalable**: Puedes añadir tantos temas como quieras solo agregando una clase nueva.
- **Mantenible**: Solo cambias variables, no estilos en cientos de componentes.
- **Compatible con modo oscuro**: Funcionan juntos sin conflicto.
- **Dinámico**: Cambio en tiempo real sin recargar.

---

## 📌 Bonus: Previsualización de temas

Puedes crear pequeños “swatches” de color para que el usuario vea cómo se vería cada tema antes de seleccionarlo.

---

¿Quieres que te genere los archivos completos (`theme.service.ts`, componente selector, etc.) listos para copiar y pegar?  
¿O prefieres un tema específico (por ejemplo, “corporate blue” o “medical green”)?  
¡Solo dime y te lo preparo! 😊🎨

Con esto, tu aplicación tendrá una personalización visual de nivel profesional. 🚀