Tu descripción es muy clara y representa un patrón común en aplicaciones complejas: **configuración basada en tipo**. La idea es tener una **estructura de configuración centralizada** que define el comportamiento y la apariencia de diferentes componentes según un tipo de entidad seleccionado.

Aquí te presento una **idea organizada y escalable** para implementar esto en Angular 19, considerando buenas prácticas de arquitectura y mantenibilidad.

---

### 🔧 1. **Archivo de Configuración (`tipos-config.ts`)**

Lo ideal es tener un archivo centralizado donde se defina la configuración de tipos. Esto puede estar en una carpeta `shared/config` o `core/config`.

```typescript
// shared/config/tipos-config.ts

export interface ConfiguracionTipo {
  tipo: string;
  nombreMostrar: string;
  gestionaStock: boolean;
  esServicio: boolean;
  esFabricado: boolean;
  esMateriaPrima: boolean;
  requiereVencimiento: boolean;
  usaVariantes: boolean;
  pestañas: {
    basico: boolean;
    precios: boolean;
    inventario: boolean;
    proveedores: boolean;
    fabricacion: boolean;
    comercializacion: boolean;
    impuestos: boolean;
    observaciones: boolean;
  };
}

export interface TipoProducto {
  nombre: string;
  plantilla: ConfiguracionTipo;
}

export const TIPOS_PRODUCTOS: TipoProducto[] = [
  {
    nombre: 'Producto',
    plantilla: {
      tipo: 'con_variantes',
      nombreMostrar: 'Ropa y calzado',
      gestionaStock: true,
      esServicio: false,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: true,
      pestañas: {
        basico: true,
        precios: true,
        inventario: true,
        proveedores: false,
        fabricacion: false,
        comercializacion: true,
        impuestos: true,
        observaciones: true,
      },
    },
  },
  {
    nombre: 'Servicio',
    plantilla: {
      tipo: 'sin_variantes',
      nombreMostrar: 'Servicio Profesional',
      gestionaStock: false,
      esServicio: true,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: false,
      pestañas: {
        basico: true,
        precios: true,
        inventario: false,
        proveedores: false,
        fabricacion: false,
        comercializacion: false,
        impuestos: true,
        observaciones: true,
      },
    },
  },
  // ... otros tipos
];
```

---

### 🧩 2. **Componente Padre (`FormularioPadreComponent`)**

El componente padre es el encargado de:

- Mostrar las **pestañas**.
- Cambiar la visibilidad de pestañas según la configuración del tipo seleccionado.
- Compartir la configuración actual con los hijos (por ejemplo, mediante un `Service` o `@Input` si es necesario).

```typescript
// formulario-padre.component.ts

import { Component, OnInit } from '@angular/core';
import { TIPOS_PRODUCTOS, ConfiguracionTipo } from '../shared/config/tipos-config';

@Component({
  selector: 'app-formulario-padre',
  templateUrl: './formulario-padre.component.html',
})
export class FormularioPadreComponent implements OnInit {
  tipos = TIPOS_PRODUCTOS;
  tipoSeleccionado: string = '';
  configActual: ConfiguracionTipo | null = null;

  ngOnInit() {}

  onTipoSeleccionado(tipoNombre: string) {
    this.tipoSeleccionado = tipoNombre;
    const tipo = this.tipos.find(t => t.nombre === tipoNombre);
    this.configActual = tipo ? tipo.plantilla : null;
  }

  mostrarPestana(nombre: keyof ConfiguracionTipo['pestañas']): boolean {
    return this.configActual ? this.configActual.pestañas[nombre] : false;
  }
}
```

```html
<!-- formulario-padre.component.html -->
<div>
  <select (change)="onTipoSeleccionado($any($event.target).value)" [value]="tipoSeleccionado">
    <option value="">Selecciona un tipo</option>
    <option *ngFor="let tipo of tipos" [value]="tipo.nombre">{{ tipo.nombre }}</option>
  </select>
</div>

<mat-tab-group>
  <mat-tab label="Básico" *ngIf="mostrarPestana('basico')">
    <app-formulario-basico [config]="configActual"></app-formulario-basico>
  </mat-tab>

  <mat-tab label="Precios" *ngIf="mostrarPestana('precios')">
    <app-formulario-precios [config]="configActual"></app-formulario-precios>
  </mat-tab>

  <mat-tab label="Inventario" *ngIf="mostrarPestana('inventario')">
    <app-formulario-inventario [config]="configActual"></app-formulario-inventario>
  </mat-tab>

  <!-- Agrega más pestañas según sea necesario -->
</mat-tab-group>
```

---

### 🧒 Componentes Hijos

Cada componente hijo recibe la configuración actual a través de `@Input()` y se comporta en consecuencia:

```typescript
// formulario-basico.component.ts

import { Component, Input } from '@angular/core';
import { ConfiguracionTipo } from '../shared/config/tipos-config';

@Component({
  selector: 'app-formulario-basico',
  template: `
    <div *ngIf="config">
      <h3>{{ config.nombreMostrar }}</h3>
      <div *ngIf="config.usaVariantes">Mostrar campos de variantes</div>
      <div *ngIf="!config.gestionaStock">No se gestiona stock</div>
    </div>
  `,
})
export class FormularioBasicoComponent {
  @Input() config: ConfiguracionTipo | null = null;
}
```

---

### 🔄 Comunicación entre Componentes

- El **padre** es el coordinador: recibe el tipo seleccionado y distribuye la configuración a los hijos.
- Los **hijos** se actualizan dinámicamente según la configuración recibida.
- Opcional: Si necesitas compartir el estado entre componentes no relacionados, puedes usar un `Service` con `BehaviorSubject`.

---

### ✅ Ventajas de este enfoque

- ✅ Centralizado: toda la lógica de configuración está en un solo lugar.
- ✅ Escalable: fácil agregar nuevos tipos o modificar comportamientos.
- ✅ Separación de responsabilidades: el padre gestiona la lógica de visibilidad; los hijos solo reaccionan.
- ✅ Mantenible: fácil de testear y debuggear.

---

### 🧠 Donde usar la variable

- **No** en cada hijo. Eso duplica lógica.
- **No** en el padre únicamente si los hijos necesitan acceder a la configuración.
- **Ideal**: en un archivo `config` + inyectado/transferido a hijos mediante `@Input`.

---

¿Quieres que te genere un ejemplo completo con `Service` para compartir la configuración globalmente?