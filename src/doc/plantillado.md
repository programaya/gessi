¡Claro! Aquí tienes una **explicación sencilla y clara para principiantes** sobre cómo funciona el **plantillado en HTML/CSS** con esta plantilla, usando conceptos como **bordes, padding, flexbox, y más**, todo explicado como si nunca hubieras visto código antes.

---

## 🌱 **Guía de Plantillado para Novatos: Cómo Organizar una Página Web**

Imagina que estás armando una página web como si fuera una **caja de herramientas**. Cada herramienta (como un botón, un texto o un formulario) tiene un lugar, un tamaño y un estilo. Con las clases de esta plantilla, puedes organizar todo fácilmente.

Vamos a explicar los conceptos clave uno por uno, con ejemplos simples.

---

### 1. 🧱 **¿Qué es un "contenedor"?**

Un **contenedor** es como una **caja** donde pones cosas (textos, botones, imágenes, etc.).

```html
<div class="mat-mdc-card daxa-card">
  <!-- Aquí va el contenido -->
</div>
```

- `div` → es una caja vacía.
- `class="mat-mdc-card daxa-card"` → le dice al navegador: "Esta caja es una **tarjeta bonita con estilo personalizado**".

> ✅ Es como una hoja de papel donde dibujas tu diseño.

---

### 2. 🔲 **Padding: El espacio DENTRO de la caja**

El **padding** es el espacio **entre el borde de la caja y lo que hay adentro**.

```html
<div class="p-15">
  Este texto está a 15px del borde.
</div>
```

- `.p-15` → padding de 15px en todos los lados.
- `.pt-15` → solo arriba (top)
- `.pb-15` → solo abajo (bottom)
- `.ps-15` → izquierda (start)
- `.pe-15` → derecha (end)

> 🎯 Ejemplo: Si pones un `padding` en una tarjeta, el contenido no queda pegado al borde.

---

### 3. 🔲 **Margin: El espacio FUERA de la caja**

El **margin** es el espacio **alrededor de la caja**, para separarla de otras cajas.

```html
<div class="mb-25">
  Esta caja tiene 25px de espacio abajo.
</div>
```

- `.mb-25` → margin-bottom: 25px
- `.mt-20` → margin-top: 20px
- `.me-10` → margin-end (derecha) 10px

> 🎯 Úsalo para separar secciones: un título de un formulario, una tarjeta de otra.

---

### 4. 🔲 **Bordes y Esquinas (Borders & Radius)**

#### ✅ Bordes
```html
<div class="border-none">
  Sin borde
</div>
```

- `.border-none` → sin borde
- La plantilla usa bordes sutiles por defecto.

#### ✅ Esquinas redondeadas
```html
<div class="border-radius">
  Esquinas suaves
</div>
```

- `.border-radius` → esquinas redondeadas (10px)
- `.rounded-circle` → redondo (como un círculo)
- `.rounded-pill` → forma de píldora (muy redondeado)

> 🎯 Ideal para botones, badges o fotos de perfil.

---

### 5. 🧩 **Flexbox: Cómo alinear cosas (como una fila o columna)**

El **flexbox** es una forma de organizar elementos **en fila o en columna**, sin que se desordenen.

#### ✅ Hacer una fila
```html
<div class="d-flex">
  <div>Elemento 1</div>
  <div>Elemento 2</div>
</div>
```

- `.d-flex` → convierte la caja en una **fila horizontal**.

#### ✅ Centrar elementos
```html
<div class="d-flex justify-content-center align-items-center">
  <p>Estoy centrado</p>
</div>
```

- `justify-content-center` → centra horizontalmente
- `align-items-center` → centra verticalmente

> 🎯 Úsalo para centrar botones, encabezados, o cualquier cosa.

---

### 6. 📐 **Grid: Dividir el ancho en columnas (como una tabla)**

Quieres poner dos campos uno al lado del otro, como "Nombre" y "Apellido".

```html
<div class="row">
  <div class="col-6">
    <label>Nombre</label>
    <input type="text">
  </div>
  <div class="col-6">
    <label>Apellido</label>
    <input type="text">
  </div>
</div>
```

- `.row` → crea una fila
- `.col-6` → cada caja ocupa **6 de 12 columnas** → o sea, **la mitad** del ancho

> 🎯 Así puedes hacer formularios con campos al lado del otro.

#### ✅ En móviles, se apilan
En pantallas pequeñas, automáticamente se ponen uno debajo del otro.

---

### 7. 🎨 **Colores: Fondo y texto**

#### ✅ Fondo
```html
<div class="bg-white">Fondo blanco</div>
<div class="bg-daxa">Fondo azul (daxaColor)</div>
<div class="bg-success">Fondo verde</div>
```

#### ✅ Texto
```html
<p class="text-daxa">Texto azul</p>
<p class="text-success">Texto verde</p>
<p class="text-black">Texto negro</p>
```

> 🎯 Úsalo para destacar estados: éxito, error, advertencia.

---

### 8. 🔤 **Tamaño de texto y peso**

```html
<h5 class="title">Título pequeño</h5>
<p class="fs-20">Texto un poco más grande</p>
<p class="fw-bold">Texto en negrita</p>
<p class="fw-normal">Texto normal</p>
```

- `.fs-20` → font-size: 20px
- `.fw-bold` → negrita
- `.fw-normal` → normal

---

### 9. 🧰 **Ejemplo Completo: Una Tarjeta Simple**

```html
<!-- Tarjeta principal -->
<mat-card class="daxa-card border-radius bg-white mb-25">
  <mat-card-content>
    
    <!-- Título -->
    <h5>Información del Producto</h5>

    <!-- Formulario en dos columnas -->
    <div class="row">
      <div class="col-6">
        <div class="mb-25">
          <label>Nombre</label>
          <input class="w-100" type="text">
        </div>
      </div>
      <div class="col-6">
        <div class="mb-25">
          <label>Precio</label>
          <input class="w-100" type="text">
        </div>
      </div>
    </div>

    <!-- Botones alineados a la derecha -->
    <div class="d-flex justify-content-end gap-3">
      <button mat-button class="daxa">Guardar</button>
      <button mat-button class="Warn">Cancelar</button>
    </div>

  </mat-card-content>
</mat-card>
```

---

### 🧠 **Resumen: Herramientas que debes conocer**

| Herramienta | Clase | Para qué sirve |
|------------|-------|----------------|
| **Caja** | `<div>` | Contenedor básico |
| **Fila** | `.d-flex` | Pone elementos en fila |
| **Centrar** | `.justify-content-center` | Centra horizontalmente |
| **Columnas** | `.row` + `.col-6` | Divide el ancho |
| **Espacio dentro** | `.p-15`, `.pt-15` | Padding |
| **Espacio fuera** | `.mb-25`, `.mt-20` | Margin |
| **Fondo** | `.bg-daxa`, `.bg-white` | Color de fondo |
| **Texto** | `.text-daxa`, `.text-success` | Color del texto |
| **Tamaño** | `.fs-20`, `.fw-bold` | Tamaño y peso de fuente |
| **Esquinas** | `.border-radius`, `.rounded-circle` | Bordes redondeados |

---

### 💡 Consejos Finales

1. **Empieza con una tarjeta (`daxa-card`)** → es tu contenedor principal.
2. **Usa `.row` y `.col-*`** para formularios.
3. **Separa secciones con `.mb-25`**.
4. **Centra con `d-flex justify-content-center`**.
5. **Usa colores para destacar**: azul (acción), rojo (eliminar), verde (éxito).

---

### 📚 ¿Quieres practicar?

Puedo darte **ejercicios simples** para que practiques:
- Hacer un formulario de login
- Crear una tarjeta de perfil
- Diseñar un menú horizontal

👉 Dime si quieres ejercicios o ejemplos paso a paso.

---

Con esta guía, ya puedes empezar a **crear páginas bonitas y bien organizadas** sin ser experto en CSS. ¡La plantilla hace el trabajo pesado! Tú solo usas las clases como herramientas. 🛠️💙