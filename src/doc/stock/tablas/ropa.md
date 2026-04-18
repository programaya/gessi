¡Excelente pregunta! Si queremos **incluir variantes de productos** como **color, talla o modelo**, y cada una tiene su propio **EAN único**, entonces la tabla de productos debe estar estructurada para soportar esa variabilidad.

---

## 🧩 Solución: Dividir en dos tablas

Para manejar productos con múltiples variantes (como color y talla), lo ideal es usar un **modelo relacional entre dos tablas**:

1. **`productos`**: Describe el producto base.
2. **`variantes_producto`**: Describe las variantes individuales (cada una con su propio EAN).

---

## 📋 Tabla 1: `productos` – Producto Base

Esta tabla describe el producto general, sin entrar en detalles de color o talla.

| Campo                     | Tipo         | Descripción                                      |
|--------------------------|--------------|--------------------------------------------------|
| `id_producto`            | int          | ID único del producto base                       |
| `nombre`                 | string       | Nombre del producto                              |
| `descripcion_corta`      | string       | Breve descripción                                |
| `descripcion_larga`      | string       | Descripción detallada                            |
| `categoria`              | string       | Categoría del producto                           |
| `subcategoria`           | string       | Subcategoría                                     |
| `marca`                  | string       | Marca del producto                               |
| `imagen_principal`       | string       | URL o ruta de imagen principal                   |
| `estado`                 | string       | Estado (activo, inactivo, etc.)                  |

---

## 🧱 Tabla 2: `variantes_producto` – Variantes por producto

Aquí se almacena cada combinación única de atributos (color, talla, etc.), junto con su EAN específico.

| Campo                     | Tipo         | Descripción                                      |
|--------------------------|--------------|--------------------------------------------------|
| `id_variante`            | int          | ID único de la variante                          |
| `id_producto`            | int          | Relación con la tabla `productos`                |
| `sku`                    | string       | Código único interno para esta variante          |
| `ean`                    | string       | Código EAN-13 único para esta variante           |
| `color`                  | string       | Color del producto                               |
| `talla`                  | string       | Tamaño o talla                                   |
| `precio_costo`           | number       | Precio de costo                                  |
| `precio_venta`           | number       | Precio final de venta                            |
| `stock`                  | int          | Unidades disponibles                             |
| `stock_minimo`           | int          | Umbral mínimo de stock                           |
| `estado`                 | string       | Estado de la variante                            |

---

## 🔗 Relación entre tablas

```ts
type Producto = {
  id_producto: number;
  nombre: string;
  descripcion_corta: string;
  descripcion_larga: string;
  categoria: string;
  subcategoria: string;
  marca: string;
  imagen_principal: string;
  estado: string;
};

type VarianteProducto = {
  id_variante: number;
  id_producto: number; // Clave foránea a `productos`
  sku: string;
  ean: string;
  color: string;
  talla: string;
  precio_costo: number;
  precio_venta: number;
  stock: number;
  stock_minimo: number;
  estado: string;
};
```

---

## 📊 Ejemplo de datos

### ✅ Tabla: `productos`

| id_producto | nombre             | descripcion_corta               | categoria | marca     | imagen_principal               |
|-------------|--------------------|----------------------------------|-----------|-----------|--------------------------------|
| 101         | Camiseta Premium   | Camiseta de algodón orgánico    | Ropa      | EcoWear   | img/camiseta_premium.jpg       |

---

### ✅ Tabla: `variantes_producto`

| id_variante | id_producto | sku         | ean             | color   | talla | precio_venta | stock | estado  |
|-------------|-------------|-------------|------------------|---------|-------|---------------|--------|---------|
| 1           | 101         | CAM-PRE-BL-M| 8412345678905   | Blanco  | M     | 29.99         | 50     | Activo  |
| 2           | 101         | CAM-PRE-BL-L| 8412345678906   | Blanco  | L     | 29.99         | 45     | Activo  |
| 3           | 101         | CAM-PRE-NE-M| 8412345678907   | Negro   | M     | 29.99         | 60     | Activo  |
| 4           | 101         | CAM-PRE-NE-L| 8412345678908   | Negro   | L     | 29.99         | 55     | Agotado |

---

## ✅ Ventajas de este modelo

- **Organización limpia y escalable**
- **Cada variante tiene su propio EAN y SKU**
- **Fácil de integrar con sistemas de inventario o tiendas online**
- **Posibilidad de tener diferentes precios, costos y stocks por variante**

---

## 🛠️ Opcional: Generador de SKU y EAN automático

Si quieres que te cree un sistema en **TypeScript** que genere automáticamente:

- **SKU basado en nombre + color + talla**
- **EAN válido por variante (con dígito de control)**

Te lo puedo generar completo listo para usar. ¿Quieres que lo haga?