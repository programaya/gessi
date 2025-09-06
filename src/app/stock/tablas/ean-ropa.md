Buena pregunta 👍. Vamos a aclarar cómo cambia el **EAN (European Article Number)** cuando un producto **cambia de color o talla**, y cómo esto afecta al diseño del catálogo y la gestión de inventario.

---

## 🔢 ¿Qué es el EAN?

El **EAN-13** es un código de barras estándar internacional compuesto por **13 dígitos** que identifica **unívocamente** un producto. Se usa ampliamente en comercio minorista y online para la identificación única de productos.

---

## ❓ ¿Cuándo se debe cambiar el EAN?

Un **EAN debe ser único por variante de producto** cuando:

- El producto tiene **atributos diferenciadores** como:
  - **Color**
  - **Tamaño / Talla**
  - **Material**
  - **Modelo**
  - **Versión**

Esto significa que:

| Producto base                    | Atributo 1: Color | Atributo 2: Talla | ¿Mismo EAN? |
|----------------------------------|-------------------|--------------------|--------------|
| Camiseta "Algodón Premium"       | Negro             | M                  | ✅ Sí        |
| Camiseta "Algodón Premium"       | Negro             | L                  | ❌ No        |
| Camiseta "Algodón Premium"       | Blanco            | M                  | ❌ No        |

> Cada combinación de **color + talla** representa una **variante distinta**, por lo tanto, **debe tener su propio EAN único**.

---

## 🧠 Razones técnicas y logísticas

### 1. **Control de inventario preciso**
Si vendes camisetas negras tamaño M y blancas tamaño M, debes poder controlar por separado cuántas quedan de cada una.

### 2. **Gestión de ventas correcta**
Evita errores como que un cliente pida una camiseta blanca pero le envíes una negra.

### 3. **Cumplimiento con retailers y marketplaces**
Plataformas como Amazon, Mercadolibre, Walmart, etc., exigen un **EAN único por variante** para garantizar precisión en inventarios y devoluciones.

---

## 🛠️ Ejemplo de estructura de EAN por variante

Digamos que tienes una camiseta base:

```plaintext
Producto: Camiseta Algodón Premium
Código base: 123456789012
```

Entonces puedes generar EANs por variante así:

| Color   | Talla | Código Base + Variante | EAN Final (13 dígitos) |
|---------|-------|------------------------|------------------------|
| Negro   | M     | 123456789012 + 01      | 1234567890120          |
| Negro   | L     | 123456789012 + 02      | 1234567890121          |
| Blanco  | M     | 123456789012 + 03      | 1234567890122          |
| Blanco  | L     | 123456789012 + 04      | 1234567890123          |

> Nota: El último dígito del EAN-13 es un **dígito de control** calculado matemáticamente. Si generas manualmente los EANs, tendrás que calcularlo o usar un generador válido.

---

## ✅ Recomendaciones

### 📦 Si el producto no varía (ej: un libro)
- Puedes usar **el mismo EAN** para todas las unidades.

### 👕 Si el producto varía (ej: ropa, calzado, accesorios)
- Asigna **un EAN diferente por combinación de atributos relevantes**: color, talla, modelo, etc.

---

## 💻 Tip: Generar EAN automático en TypeScript (ejemplo básico)

Aquí te dejo una idea de cómo podrías generar EANs únicos para variantes:

```ts
function generarEANBase(): string {
  // Simulamos un número base de 12 dígitos
  return Math.floor(100000000000 + Math.random() * 900000000000).toString();
}

function calcularDigitoControl(ean12: string): number {
  const digits = ean12.split('').map(Number);
  const total = digits.reduce((sum, digit, i) => {
    return i % 2 === 0 ? sum + digit : sum + digit * 3;
  }, 0);
  const mod = total % 10;
  return mod === 0 ? 0 : 10 - mod;
}

function generarEANCompleto(variantCode: string): string {
  if (variantCode.length !== 12) throw new Error("El código base debe tener 12 dígitos");
  const digitoControl = calcularDigitoControl(variantCode);
  return variantCode + digitoControl;
}

// Uso ejemplo: una base más una variante (color + talla codificada)
const eanBase = generarEANBase(); // ej: '123456789012'
const eanNegroM = generarEANCompleto(eanBase); // EAN completo
const eanNegroL = generarEANCompleto(eanBase.slice(0, 11) + '1'); // variante talla L
const eanBlancoM = generarEANCompleto(eanBase.slice(0, 11) + '2'); // variante color blanco

console.log('EAN Negro M:', eanNegroM);
console.log('EAN Negro L:', eanNegroL);
console.log('EAN Blanco M:', eanBlancoM);
```

---

## 📝 Conclusión

- ✅ **Un mismo producto puede tener múltiples EANs si tiene variantes visuales o funcionales.**
- ✅ **Color y talla son variantes válidas que requieren EAN único.**
- ✅ Usa sistemas de **SKU + EAN** para organizar bien tu catálogo.
- ✅ Considera usar una lógica fija para generar EANs por variante si necesitas automatizarlo.

---

¿Quieres que te cree un sistema de generación automática de SKU + EAN basado en nombre, color y talla usando TypeScript? Te lo hago listo para integrar.