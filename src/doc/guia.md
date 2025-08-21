¡Perfecto! A continuación, te presento:

1. ✅ **Una tabla de referencia rápida** con todas las clases SCSS más importantes de la plantilla.
2. 📚 **Una guía de plantillado en HTML**, explicando cómo estructurar tus vistas siguiendo los patrones de la plantilla.

---

## 📊 1. **Tabla de Referencia Rápida (SCSS Classes)**

### 🔹 **Espaciado (Margin & Padding)**
| Clase | Significado | Valor | Uso |
|------|-------------|-------|-----|
| `.m-0` | margin: 0 | 0px | Sin margen |
| `.mt-0`, `.mb-0`, `.ml-0`, `.mr-0` | margin-top/bottom/left/right: 0 | 0px | Margen específico en 0 |
| `.mt-5`, `.mb-5` | margin-top/bottom: 5px | 5px | Espaciado pequeño |
| `.mt-10`, `.mb-10` | margin-top/bottom: 10px | 10px | Espaciado medio |
| `.mt-15`, `.mb-15` | margin-top/bottom: 15px | 15px | Espaciado común |
| `.mt-20`, `.mb-20` | margin-top/bottom: 20px | 20px | Entre secciones |
| `.mb-25` | margin-bottom: 25px | 25px | Espaciado grande (entre tarjetas) |
| `.p-0`, `.pt-0`, `.pb-0`, `.ps-0`, `.pe-0` | padding: 0 o específico | 0px | Sin relleno |
| `.pt-15`, `.pb-15`, `.ps-15`, `.pe-15` | padding: 15px | 15px | Relleno estándar en tarjetas |

---

### 🔹 **Tipografía (Tamaño de Fuente)**
| Clase | Tamaño | Uso |
|------|--------|-----|
| `.fs-10` | 10px | Notas, subtítulos pequeños |
| `.fs-18` | 18px | Subtítulos |
| `.fs-20` | 20px | Texto destacado |
| `.fs-25` | 25px | Títulos pequeños |

---

### 🔹 **Peso de Fuente**
| Clase | Peso | Uso |
|------|------|-----|
| `.fw-light` | 300 | Texto fino |
| `.fw-normal` | 400 | Normal |
| `.fw-medium` | 500 | Intermedio |
| `.fw-semibold` | 600 | Seminegrita |
| `.fw-bold` | 700 | Negrita |

---

### 🔹 **Alineación de Texto**
| Clase | Alineación |
|------|-----------|
| `.text-left` | Izquierda |
| `.text-center` | Centro |
| `.text-right` | Derecha |

---

### 🔹 **Display (Visualización)**
| Clase | Display |
|------|--------|
| `.d-none` | `display: none` |
| `.d-block` | `display: block` |
| `.d-inline` | `display: inline` |
| `.d-inline-block` | `inline-block` |
| `.d-flex` | `flex` |
| `.d-inline-flex` | `inline-flex` |
| `.d-grid` | `grid` |
| `.d-table`, `.d-table-cell`, `.d-table-row` | Tabla |

---

### 🔹 **Flexbox (Diseño Flex)**
| Clase | Propiedad |
|------|----------|
| `.align-items-start` | Alinea al inicio |
| `.align-items-center` | Centra verticalmente |
| `.align-items-end` | Alinea al final |
| `.justify-content-start` | Justifica al inicio |
| `.justify-content-center` | Centra horizontalmente |
| `.justify-content-between` | Distribuye con espacio entre elementos |
| `.flex-column` | Dirección vertical |
| `.flex-grow-1` | Ocupa todo el espacio disponible |
| `.flex-wrap` | Permite saltos de línea |

---

### 🔹 **Grid (Sistema de Columnas)**
| Clase | Columnas | Pantalla mínima |
|------|----------|----------------|
| `.col-12` | 12/12 → 100% | xs |
| `.col-6` | 6/12 → 50% | xs |
| `.col-sm-6` | 50% | ≥576px |
| `.col-md-4` | 33.3% | ≥768px |
| `.col-lg-3` | 25% | ≥992px |
| `.col-xl-2` | 16.6% | ≥1200px |

> ✅ Usa `.row` para envolver columnas.

---

### 🔹 **Colores (Fondo y Texto)**
| Clase | Color |
|------|-------|
| `.bg-white`, `.bg-black` | Blanco / Negro |
| `.bg-daxa`, `.bg-primary`, `.bg-success`, `.bg-danger`, `.bg-warning`, `.bg-info` | Azul, violeta, verde, rojo, naranja, celeste |
| `.bg-gray` | Gris claro |
| `.bg-gradient` | Degradado azul-violeta |
| `.text-white`, `.text-black`, `.text-daxa`, `.text-primary`, etc. | Color de texto |

---

### 🔹 **Bordes y Forma**
| Clase | Efecto |
|------|--------|
| `.border-none` | Sin borde |
| `.border-radius` | Radio: 10px |
| `.border-top-radius`, `.border-bottom-radius` | Solo arriba/abajo |
| `.rounded-circle` | Circular |
| `.rounded-pill` | Cápsula (muy redondeado) |

---

### 🔹 **Otros**
| Clase | Uso |
|------|-----|
| `.transition` | Aplica transición de 0.5s |
| `.cursor-pointer` | Cursor en forma de mano |
| `.outline-0` | Elimina contorno (focus) |
| `.box-shadow` | Sombra suave |
| `.list-unstyled` | Elimina viñetas de lista |
| `.order-1` a `.order-12` | Orden en flex/grid |

---

## 🧱 2. **Guía de Plantillado en HTML**

Esta guía te muestra cómo estructurar tus páginas siguiendo los patrones de la plantilla, usando **Angular Material + SCSS utilidades**.

---

### 📐 **Estructura Base de una Página**

```html
<!-- 1. Breadcrumb (Migas de Pan) -->
<div class="breadcrumb-card mb-25 d-md-flex align-items-center justify-content-between">
  <h5>{{ tituloVentana }}</h5>
  <ol class="breadcrumb list-unstyled mt-0 mb-0 pl-0">
    <li class="breadcrumb-item"><a routerLink="/">Inicio</a></li>
    <li class="breadcrumb-item">Stock</li>
    <li class="breadcrumb-item"><a routerLink="/stock/productos">Productos</a></li>
    <li class="breadcrumb-item active">Edición</li>
  </ol>
</div>

<!-- 2. Tarjeta Principal -->
<mat-card class="daxa-card mb-25 border-radius bg-white border-none">
  <mat-card-content>
    <!-- Contenido de la página -->
  </mat-card-content>
</mat-card>
```

---

### 🧩 **Ejemplo: Formulario con 2 Columnas**

```html
<form [formGroup]="datoGroup">
  <div class="row">
    
    <!-- Columna izquierda: campos principales -->
    <div class="col-12 col-md-8">
      <h5 class="title mt-0">Producto</h5>
      <div class="row">
        <div class="col-sm-6">
          <div class="mb-25">
            <label class="main-label d-block lh-1 text-black">Nombre</label>
            <mat-form-field>
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="nombre">
            </mat-form-field>
          </div>
        </div>
        <div class="col-sm-6">
          <div class="mb-25">
            <label class="main-label d-block lh-1 text-black">Marca</label>
            <mat-form-field>
              <mat-label>Seleccionar</mat-label>
              <mat-select [(value)]="brandSelected">
                <mat-option value="daxa">Daxa</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </div>
      </div>
    </div>

    <!-- Columna derecha: sidebar (categorías, tags) -->
    <div class="col-12 col-md-4">
      <h5 class="title mt-0">Categoría y Etiquetas</h5>
      <div class="mb-25">
        <label class="main-label d-block lh-1 text-black">Categoría</label>
        <mat-form-field>
          <mat-label>Seleccionar</mat-label>
          <mat-select [(value)]="categorySelected">
            <mat-option value="electronicos">Electrónicos</mat-option>
          </mat-select>
        </mat-form-field>
      </div>
    </div>
  </div>

  <!-- Botones de acción -->
  <div class="d-flex gap-3 mt-3">
    <button mat-stroked-button class="daxa" [disabled]="datoGroup.invalid" (click)="salvaDato()">
      <span>SALVAR</span>
    </button>
    <button mat-stroked-button class="Warn" color="warn" (click)="borraDato()">
      <span>ELIMINAR</span>
    </button>
  </div>
</form>
```

---

### 🎨 **Patrones Comunes**

#### ✅ **Tarjeta con Header Personalizado**
```html
<mat-card class="daxa-card">
  <mat-card-header>
    <div class="mat-mdc-card-header-text">
      <h3 class="mat-mdc-card-title">Título</h3>
      <div class="mat-mdc-card-subtitle">
        <button mat-button class="card-header-link-btn">Enlace</button>
        <button mat-button class="card-header-menu-btn">Menú</button>
      </div>
    </div>
  </mat-card-header>
  <mat-card-content>...</mat-card-content>
</mat-card>
```

#### ✅ **Tabla con Acciones**
```html
<div class="table-responsive">
  <table mat-table [dataSource]="dataSource" class="mat-mdc-table">
    <!-- Columnas -->
    <ng-container matColumnDef="nombre">
      <th mat-header-cell *matHeaderCellDef>Nombre</th>
      <td mat-cell *matCellDef="let row">{{ row.nombre }}</td>
    </ng-container>
    <ng-container matColumnDef="acciones">
      <th mat-header-cell *matHeaderCellDef>Acciones</th>
      <td mat-cell *matCellDef="let row" class="action-info">
        <button mat-button><i class="ri-edit-line"></i></button>
        <button mat-button><i class="ri-delete-bin-line"></i></button>
      </td>
    </ng-container>
    <tr mat-header-row *matHeaderRowDef="['nombre', 'acciones']"></tr>
    <tr mat-row *matRowDef="let row; columns: ['nombre', 'acciones']"></tr>
  </table>
</div>
```

#### ✅ **Badge de Estado**
```html
<span class="badge text-bg-success">Activo</span>
<span class="badge text-outline-danger">Inactivo</span>
<span class="badge text-soft-warning">Pendiente</span>
```

---

### 🌗 **Activar Modos Especiales**

#### 🔆 Modo Oscuro
```html
<body class="dark-theme">
```

#### ↔️ Modo RTL (Derecha a Izquierda)
```html
<html class="rtl-enabled">
```

#### 🔲 Sin Bordes Redondeados
```html
<div class="card-border-radius">
  <mat-card>...</mat-card>
</div>
```

---

## 📥 ¿Quieres este manual en formato descargable?

Puedo generarte este contenido en:

- ✅ **Markdown (.md)** – ideal para GitHub o documentación
- ✅ **HTML** – para integrar en tu proyecto
- ✅ **PDF** – listo para imprimir o compartir

👉 Dime el formato y te lo envío listo para usar.

¡Listo! Con esta guía, podrás **crear páginas consistentes, bien estructuradas y alineadas con la plantilla**.