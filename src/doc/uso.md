¡Claro! Los nombres de clases como `.mb-25`, `.fs-20` o `.col-sm-6` siguen una **convención común en frameworks de CSS** (como Bootstrap) y son parte del sistema de utilidades de la plantilla. Cada parte del nombre tiene un significado específico.

Vamos a desglosarlos uno por uno:

---

### 🔹 1. **Clases de espaciado: `.mb-25`, `.pt-15`, `.ps-0`, etc.**

Estas clases controlan **márgenes (margin)** y **relleno (padding)**.

#### 📌 Estructura:
```
{propiedad}-{tamaño}
```

#### ✅ **Primera parte: Propiedad**
Indica **qué tipo de espaciado** es:

| Clase | Significado | Propiedad CSS |
|------|-------------|----------------|
| `m` | **Margin** (margen) | `margin` |
| `p` | **Padding** (relleno) | `padding` |

##### Dirección:
| Sufijo | Dirección | Propiedad CSS |
|-------|-----------|----------------|
| `-t` | Top (arriba) | `margin-top`, `padding-top` |
| `-b` | Bottom (abajo) | `margin-bottom`, `padding-bottom` |
| `-l` | Left (izquierda) | `margin-left`, `padding-left` |
| `-r` | Right (derecha) | `margin-right`, `padding-right` |
| `-s` | Start (inicio, depende de RTL) | `margin-inline-start`, `padding-inline-start` |
| `-e` | End (fin, depende de RTL) | `margin-inline-end`, `padding-inline-end` |
| `-x` | X-axis (izquierda y derecha) | `margin-left + margin-right` |
| `-y` | Y-axis (arriba y abajo) | `margin-top + margin-bottom` |
| (sin sufijo) | All (todos los lados) | `margin`, `padding` |

#### ✅ **Segunda parte: Tamaño**
Es el valor en **píxeles (px)**.

| Clase | Valor (px) | Uso común |
|------|------------|----------|
| `-0` | 0px | Sin espaciado |
| `-5` | 5px | Espaciado pequeño |
| `-10` | 10px | Espaciado mediano |
| `-12` | 12px | Espaciado intermedio |
| `-13` | 13px | Específico para ciertos componentes |
| `-15` | 15px | Espaciado común en tarjetas, formularios |
| `-20` | 20px | Espaciado entre secciones |
| `-25` | 25px | Espaciado grande (como entre tarjetas principales) |

#### 📌 Ejemplos:
```html
<div class="mb-25"> <!-- margin-bottom: 25px; -->
<div class="pt-15"> <!-- padding-top: 15px; -->
<div class="ps-0">  <!-- padding-left: 0; (LTR) o padding-right: 0; (RTL) -->
<div class="m-0">    <!-- margin: 0; -->
```

---

### 🔹 2. **Clases de tamaño de fuente: `.fs-25`, `.fs-20`, etc.**

Controlan el tamaño del texto.

#### 📌 Estructura:
```
.fs-{tamaño}
```

#### ✅ Valores comunes:
| Clase | `font-size` | Uso típico |
|------|-------------|-----------|
| `.fs-10` | `10px` | Texto muy pequeño (etiquetas, notas) |
| `.fs-18` | `18px` | Subtítulos, textos destacados |
| `.fs-20` | `20px` | Texto principal en encabezados secundarios |
| `.fs-25` | `25px` | Títulos pequeños o destacados |

> 💡 No hay una escala exhaustiva (como `.fs-1` a `.fs-6`), sino valores específicos usados en la plantilla.

---

### 🔹 3. **Clases de columna: `.col-sm-6`, `.col-md-4`, etc.**

Son parte del **sistema de cuadrícula (grid)**, basado en **12 columnas**.

#### 📌 Estructura:
```
.col-{breakpoint}-{número}
```

#### ✅ Partes:
- `col` → columna
- `{breakpoint}` → tamaño de pantalla (opcional)
- `{número}` → cuántas columnas ocupa (de 1 a 12)

#### Breakpoints (puntos de quiebre):
| Clase | Pantalla | Min-width |
|------|----------|-----------|
| `col-` | Extra pequeña (xs) | < 576px |
| `col-sm-` | Pequeña (sm) | ≥ 576px |
| `col-md-` | Mediana (md) | ≥ 768px |
| `col-lg-` | Grande (lg) | ≥ 992px |
| `col-xl-` | Extra grande (xl) | ≥ 1200px |
| `col-xxl-` | XXL | ≥ 1400px |
| `col-xxxl-` | XXXL | ≥ 1600px |

#### ✅ Ejemplos:
```html
<div class="col-12">     <!-- Ocupa 12/12 → 100% en móviles -->
<div class="col-sm-6">   <!-- Ocupa 6/12 → 50% en pantallas ≥ 576px -->
<div class="col-md-4">   <!-- Ocupa 4/12 → 33.3% en pantallas ≥ 768px -->
<div class="col-lg-3">   <!-- Ocupa 3/12 → 25% en pantallas ≥ 992px -->
```

#### 📌 Combinación común:
```html
<div class="row">
  <div class="col-12 col-md-8">Contenido principal</div>
  <div class="col-12 col-md-4">Sidebar</div>
</div>
```
- En móvil: ambas ocupan el 100%
- En tablet/desktop: 66.6% y 33.3%

---

### 🔹 4. **Otras clases similares**

#### ✅ `.w-130` → Ancho (width)
- `.w-130` → `width: 130px;`
- `.w-auto`, `.w-100` → `width: auto`, `width: 100%`

#### ✅ `.h-130` → Alto (height)
- `.h-130` → `height: 130px;`
- `.h-100`, `.h-auto`

#### ✅ `.rounded-pill` → Bordes redondeados estilo "cápsula"
- Radio alto, ideal para badges o botones redondeados.

#### ✅ `.bg-gradient` → Fondo con degradado
```css
background: linear-gradient(180deg, #5C4EDB 0%, #796DF6 100%);
```

---

### 🧠 Resumen Visual

| Clase | Significado | CSS equivalente |
|------|-------------|-----------------|
| `.mb-25` | Margen inferior 25px | `margin-bottom: 25px;` |
| `.pt-15` | Relleno superior 15px | `padding-top: 15px;` |
| `.ps-0` | Relleno izquierdo 0 | `padding-left: 0;` |
| `.fs-20` | Tamaño de fuente 20px | `font-size: 20px;` |
| `.col-sm-6` | Ocupa 6 de 12 columnas en sm+ | `flex: 0 0 50%;` |
| `.bg-primary` | Fondo con `--primaryColor` | `background-color: #796df6;` |
| `.text-daxa` | Color de texto `--daxaColor` | `color: #0f79f3;` |

---

### 💡 Consejos para usarlas

1. **Combina clases** para diseño rápido:
   ```html
   <div class="col-12 col-md-6 mb-20">
   ```

2. **Usa breakpoints** para diseño responsivo:
   - `col-12` en móvil
   - `col-md-6` en desktop

3. **Evita mezclar márgenes y padding** innecesarios.

4. **Usa `.row` y `.col-*`** dentro de contenedores flexibles.

---

¿Quieres que te genere una **tabla de referencia rápida** con todas estas clases para tenerla como guía? Puedo darte una versión en Markdown, PDF o HTML.
