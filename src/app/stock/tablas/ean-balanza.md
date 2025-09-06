¡Buena pregunta! 🧾 Cuando hablamos del **EAN en balanzas**, especialmente las usadas en **supermercados, fruterías o carnicerías**, el código de barras que imprimen no es un EAN convencional como los de productos fijos (como libros o electrónica). Se usa una **estructura especial** para codificar información variable como **peso, cantidad o precio**.

---

## 🧮 Tipos de códigos de barras usados en balanzas

### 1. **EAN-13**
Es el código estándar internacional de 13 dígitos. Pero cuando se trata de **productos variables por peso**, se usan variantes específicas:

---

## ✅ 2. **EAN-13 con prefijo de artículo variable**

Este tipo de EAN se usa para **productos pesables** como frutas, vegetales, carne, etc.

### 🔢 Estructura general de un EAN-13 para producto pesable:

| Parte         | Dígitos | Descripción                                     |
|---------------|---------|--------------------------------------------------|
| **Prefijo**   | 2–4     | Identifica si es un producto pesable (ej: 20–29)|
| **Número interno** | 5    | Código del producto dentro del establecimiento   |
| **Peso o Precio** | 5     | Información variable (peso o cantidad)           |
| **Dígito control** | 1    | Calculado matemáticamente                        |

---

### 📌 Ejemplo práctico de EAN para producto pesable

Supongamos este EAN de 13 dígitos:

```
2 12345678905
```

Desglosado:

| Componente       | Valor     | Significado                            |
|------------------|-----------|----------------------------------------|
| Prefijo          | `2`       | Producto pesable                       |
| Código interno   | `12345`   | ID del producto en la tienda           |
| Peso o cantidad  | `67890`   | En este caso, podría ser 6.789 kg      |
| Dígito de control| `5`       | Calculado a partir de los anteriores   |

> ⚠️ Nota: El valor del peso o cantidad puede estar codificado en gramos, kilogramos, unidades, o incluso en céntimos dependiendo del sistema.

---

## 🧪 Otras estructuras comunes

### 1. **PLU (Price Look Up)**

No es un código de barras EAN, sino un código alfanumérico usado para identificar frutas y verduras.

Ejemplo:
```
4011 - Plátano
```

Se usa mucho en sistemas sin pesaje automático de código de barras.

---

### 2. **GS1 DataBar**

Un sistema más avanzado que permite codificar mucha más información en menos espacio, incluyendo fechas, lotes, número de serie, peso, etc.

---

## 💬 ¿Cómo se imprime desde una balanza?

Las balanzas electrónicas comerciales vienen programadas para:

1. Asignar un **prefijo configurable** (por ejemplo, 21 o 22).
2. Tener un **catálogo interno de productos** (con su nombre, precio por kg, etc.).
3. Al pesar un producto, generan automáticamente el EAN completo:
   - Basándose en el **código del producto**
   - Y el **peso obtenido**

Luego lo imprimen como etiqueta adhesiva con:

- Nombre del producto
- Peso
- Precio total
- Código de barras (EAN-13 ajustado)

---

## 🛠️ Ejemplo de cómo se genera internamente un EAN desde una balanza

```ts
function generarEANPesable(prefijo: string, codigoProducto: string, pesoGramos: number): string {
  // Validar longitudes
  if (prefijo.length !== 2) throw new Error("Prefijo debe tener 2 dígitos");
  if (codigoProducto.length !== 5) throw new Error("Código producto debe tener 5 dígitos");

  // Convertir peso a 5 dígitos (gramos)
  const pesoStr = pesoGramos.toString().padStart(5, '0').slice(0, 5);

  // Concatenar base (12 dígitos)
  const base = prefijo + codigoProducto + pesoStr;

  // Calcular dígito de control
  const digitoControl = calcularDigitoControl(base);

  return base + digitoControl;
}

function calcularDigitoControl(ean12: string): number {
  const digits = ean12.split('').map(Number);
  const total = digits.reduce((sum, digit, i) => {
    return i % 2 === 0 ? sum + digit : sum + digit * 3;
  }, 0);
  const mod = total % 10;
  return mod === 0 ? 0 : 10 - mod;
}

// Ejemplo de uso
const eanEtiqueta = generarEANPesable('21', '12345', 678); // 678 gramos
console.log('EAN generado:', eanEtiqueta);
```

---

## 📝 Resumen clave

| Característica                  | Detalle                                           |
|-------------------------------|----------------------------------------------------|
| **Tipo de código**             | EAN-13                                             |
| **Prefijo típico**             | 20 a 29                                            |
| **Usado en**                   | Balanzas de autoservicio, carnicerías, fruterías  |
| **Codifica**                   | Producto, peso o cantidad                          |
| **Único por**                  | Combinación de producto + peso                     |
| **Generado automáticamente**   | Sí, por la balanza                                 |

---

¿Quieres que te cree un sistema completo en TypeScript para generar estos códigos EAN de balanza dinámicos con interfaz de usuario simple (CLI o web básica)? Te lo hago listo para usar.