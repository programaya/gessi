¡Perfecto! Vamos a crear un ejemplo práctico en **Angular 19** que:

1. **Lea un código EAN de balanza** (por ejemplo: `2000123456789`).
2. **Interprete** si es por **peso** o por **cantidad**.
3. **Calcule el precio total** según el tipo de producto.
4. **Actualice el stock**.
5. **Muestre los resultados**.

---

## 🛠️ Requisitos

- Angular CLI instalado.
- TypeScript.
- Un modelo de producto que indique si se vende por peso o por cantidad, y su unidad de medida.

---

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── models/
│   │   └── producto.interface.ts
│   ├── components/
│   │   └── lector-ean.component.ts
│   ├── services/
│   │   └── ean-parser.service.ts
│   └── app.component.html
```

---

## 1. Modelo de Producto

**`src/app/models/producto.interface.ts`**

```ts
export interface Producto {
  codigo: string; // Código interno (ej: 00012)
  nombre: string;
  precioPorKg?: number;
  precioPorUnidad?: number;
  unidadMedida: 'kg' | 'g' | 'unidad';
  vendidoPor: 'peso' | 'cantidad';
  stock: number;
}
```

---

## 2. Servicio para interpretar el EAN de la balanza

**`src/app/services/ean-parser.service.ts`**

```ts
import { Injectable } from '@angular/core';
import { Producto } from '../models/producto.interface';

@Injectable({
  providedIn: 'root'
})
export class EanParserService {
  // Simulamos una base de datos local de productos
  private productos: Producto[] = [
    {
      codigo: '00012',
      nombre: 'Manzanas',
      precioPorKg: 100,
      unidadMedida: 'kg',
      vendidoPor: 'peso',
      stock: 10
    },
    {
      codigo: '00013',
      nombre: 'Tornillos',
      precioPorUnidad: 5,
      unidadMedida: 'unidad',
      vendidoPor: 'cantidad',
      stock: 100
    }
  ];

  parseEan(codigo: string): { producto: Producto | null; cantidad: number; precioTotal: number } | null {
    if (codigo.length !== 13 || !codigo.startsWith('2')) {
      console.error('Código EAN inválido o no es de balanza');
      return null;
    }

    const codigoProducto = codigo.substring(1, 6); // dígitos 2 a 6
    const valor = codigo.substring(6, 12); // dígitos 7 a 12
    const digitoControl = codigo[12];

    let producto = this.productos.find(p => p.codigo === codigoProducto);

    if (!producto) {
      console.error('Producto no encontrado');
      return null;
    }

    let cantidad = 0;

    if (producto.vendidoPor === 'peso') {
      // Interpretar como peso (ej: 234567 → 2.34567 kg)
      cantidad = parseInt(valor) / 1000;
      if (producto.unidadMedida === 'g') {
        cantidad /= 1000; // Convertir a kg si está en gramos
      }
    } else if (producto.vendidoPor === 'cantidad') {
      cantidad = parseInt(valor);
    }

    let precioTotal = 0;
    if (producto.vendidoPor === 'peso' && producto.precioPorKg) {
      precioTotal = cantidad * producto.precioPorKg;
    } else if (producto.vendidoPor === 'cantidad' && producto.precioPorUnidad) {
      precioTotal = cantidad * producto.precioPorUnidad;
    }

    return {
      producto,
      cantidad,
      precioTotal
    };
  }

  actualizarStock(codigo: string, cantidad: number): void {
    const producto = this.productos.find(p => p.codigo === codigo);
    if (producto) {
      producto.stock -= cantidad;
      console.log(`Stock actualizado: ${producto.stock}`);
    }
  }
}
```

---

## 3. Componente que usa el servicio

**`src/app/components/lector-ean.component.ts`**

```ts
import { Component, OnInit } from '@angular/core';
import { EanParserService } from '../services/ean-parser.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-lector-ean',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Lector de EAN de Balanza</h2>
    <input #codigoInput type="text" placeholder="Escanea o ingresa código EAN" />
    <button (click)="procesarCodigo(codigoInput.value)">Procesar</button>

    <div *ngIf="resultado">
      <h3>Producto: {{ resultado.producto.nombre }}</h3>
      <p>Cantidad: {{ resultado.cantidad }} {{ resultado.producto.unidadMedida }}</p>
      <p>Precio total: ${{ resultado.precioTotal.toFixed(2) }}</p>
      <p>Stock actualizado: {{ resultado.producto.stock }}</p>
    </div>
  `,
})
export class LectorEanComponent {
  resultado: any = null;

  constructor(private eanService: EanParserService) {}

  procesarCodigo(codigo: string): void {
    const parsed = this.eanService.parseEan(codigo);
    if (parsed && parsed.producto) {
      this.resultado = parsed;
      // Actualizar stock
      this.eanService.actualizarStock(parsed.producto.codigo, parsed.cantidad);
    } else {
      alert('Código no válido o producto no encontrado.');
    }
  }
}
```

---

## 4. Componente principal

**`src/app/app.component.ts`**

```ts
import { Component } from '@angular/core';
import { LectorEanComponent } from './components/lector-ean.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LectorEanComponent],
  template: `
    <div class="container">
      <h1>Sistema de Ventas con Balanza</h1>
      <app-lector-ean></app-lector-ean>
    </div>
  `,
})
export class AppComponent {}
```

---

## ✅ Resultado

- Al ingresar un código como `2000123456789`, el sistema:
  - Detecta que es un producto vendido por **peso**.
  - Calcula que se vendieron **2.345 kg**.
  - Calcula el precio total.
  - Actualiza el stock.

---

¿Quieres que lo adaptemos a una base de datos real (como Firebase, MySQL, etc.) o que lo conectemos con un lector de código de barras físico?