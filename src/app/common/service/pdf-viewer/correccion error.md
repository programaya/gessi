El error:

```
[vite] Internal server error: document is not defined
  at eval (.../ng2-pdf-viewer.js:20784:16)
```

indica que la librería **`ng2-pdf-viewer`** (o su dependencia **`pdfjs-dist`**) está intentando acceder al objeto global del navegador (`document`, `window`, etc.) **durante la ejecución en el servidor (SSR)**, lo cual **no está disponible** en Node.js.

Esto es un problema común al usar bibliotecas de frontend que no son **SSR-safe**.

---

## ✅ Objetivo

Hacer que tu componente **no cargue ni ejecute `ng2-pdf-viewer` en el servidor**, sino **solo en el navegador**.

---

## 🛠️ Solución: Cargar el visor de PDF **solo en el cliente**

### Paso 1: **No importes `PdfViewerModule` de forma estática**

En lugar de importarlo directamente en `imports: [...]`, **carga el componente de forma dinámica** o **envuélvelo en un componente cliente-only**.

Pero como `ng2-pdf-viewer` es un módulo de Angular, la forma más limpia en Angular 17+ (con SSR) es:

> ✅ **Usar un componente envoltorio que solo se renderice en el navegador**, y **evitar que `ng2-pdf-viewer` se importe durante SSR**.

Sin embargo, hay un problema: **`ng2-pdf-viewer` no es compatible con SSR**, y su módulo **ejecuta código en el servidor al importarse**.

---

## ✅ Solución recomendada: **Lazy-load del componente del visor (solo en cliente)**

Angular 17+ permite usar **`@defer`** o **carga condicional con `import()`**, pero para SSR, la mejor práctica es:

### ✅ Crear un **componente cliente-only** y cargarlo dinámicamente

---

### 📁 Paso 1: Crea un nuevo componente **solo para cliente**

```bash
ng generate component pdf-viewer-client --standalone
```

Este será el que **sí use `ng2-pdf-viewer`**, y **solo se cargará en el navegador**.

---

### 📄 `pdf-viewer-client.component.ts`

```ts
import { Component, Input, OnDestroy, signal } from '@angular/core';
import { PdfViewerModule } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-pdf-viewer-client',
  standalone: true,
  imports: [PdfViewerModule],
  templateUrl: './pdf-viewer-client.component.html',
  styleUrls: ['./pdf-viewer-client.component.css']
})
export class PdfViewerClientComponent implements OnDestroy {
  @Input() pdfData: string | Uint8Array | Blob = '';
  @Input() fileName: string = 'documento.pdf';

  protected page = signal(1);
  protected totalPages = signal(0);
  protected safePdfSrc: string | Uint8Array | undefined = undefined;
  private objectUrl: string | null = null;

  constructor() {
    this.safePdfSrc = this.processPdfData(this.pdfData);
  }

  ngOnDestroy(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }
  }

  private processPdfData( string | Uint8Array | Blob): string | Uint8Array {
    if (typeof data === 'string') {
      return data;
    } else if (data instanceof Blob) {
      this.objectUrl = URL.createObjectURL(data);
      return this.objectUrl;
    } else if (data instanceof Uint8Array) {
      const blob = new Blob([data], { type: 'application/pdf' });
      this.objectUrl = URL.createObjectURL(blob);
      return this.objectUrl;
    }
    return '';
  }

  protected afterLoadComplete(pdf: any): void {
    this.totalPages.set(pdf.numPages);
  }

  protected printPDF(): void {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.top = '-9999px';
    iframe.style.left = '-9999px';

    let printSrc: string;
    if (typeof this.pdfData === 'string') {
      printSrc = this.pdfData;
    } else if (this.objectUrl) {
      printSrc = this.objectUrl;
    } else {
      console.error('No se puede imprimir');
      return;
    }

    iframe.src = printSrc;
    document.body.appendChild(iframe);

    iframe.onload = () => {
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 2000);
    };
  }
}
```

> ✅ Este componente **solo se usará en el navegador**, así que no hay problema con `document`.

---

### 📄 `pdf-viewer-client.component.html`

```html
<div class="pdf-viewer-container">
  <div class="toolbar">
    <button (click)="printPDF()" class="btn-print">🖨️ Imprimir</button>
    @if (totalPages() > 0) {
      <span class="page-info">Página {{ page() }} de {{ totalPages() }}</span>
    }
  </div>

  <pdf-viewer
    [src]="safePdfSrc"
    [page]="page()"
    [show-all]="true"
    [fit-to-page]="true"
    [original-size]="false"
    [render-text]="true"
    (after-load-complete)="afterLoadComplete($event)"
    class="pdf-viewer">
  </pdf-viewer>
</div>
```

---

### 📁 Paso 2: Crea el componente **principal (SSR-safe)**

Este será el que uses desde otros componentes. **No importa `ng2-pdf-viewer`**, y **carga el cliente-only solo en el navegador**.

#### 📄 `pdf-viewer.component.ts`

```ts
import { Component, Input, PLATFORM_ID, inject, AfterViewInit, ViewChild, ViewContainerRef, ComponentRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  template: `
    @if (isBrowser) {
      <div #clientHost></div>
    } @else {
      <div class="ssr-fallback">Cargando visor de PDF...</div>
    }
  `,
  styleUrls: ['./pdf-viewer.component.css']
})
export class PdfViewerComponent implements AfterViewInit {
  private platformId = inject(PLATFORM_ID);
  protected isBrowser = isPlatformBrowser(this.platformId);

  @Input() pdfData: string | Uint8Array | Blob = '';
  @Input() fileName: string = 'documento.pdf';

  @ViewChild('clientHost', { read: ViewContainerRef }) clientHost!: ViewContainerRef;

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      // Cargar el componente cliente dinámicamente
      import('./pdf-viewer-client/pdf-viewer-client.component').then(({ PdfViewerClientComponent }) => {
        const componentRef = this.clientHost.createComponent(PdfViewerClientComponent);
        componentRef.setInput('pdfData', this.pdfData);
        componentRef.setInput('fileName', this.fileName);
      });
    }
  }
}
```

> ✅ Esto evita que `ng2-pdf-viewer` se cargue en SSR, porque:
> - El módulo **solo se importa dentro del `import()`** (dinámico).
> - El `import()` **solo se ejecuta en el navegador** (`isBrowser`).
> - En SSR, solo se muestra el mensaje de carga.

---

### 📄 `pdf-viewer.component.css`

```css
.ssr-fallback {
  padding: 2rem;
  text-align: center;
  color: #666;
  font-style: italic;
}
```

---

## ✅ Resultado

| Entorno | Comportamiento |
|--------|----------------|
| **SSR (servidor)** | Muestra "Cargando visor de PDF..." → ✅ sin errores |
| **Cliente (navegador)** | Carga dinámicamente `PdfViewerClientComponent` con `ng2-pdf-viewer` → ✅ funciona |

---

## 🔒 Notas importantes

1. **No uses `PdfViewerModule` en ningún componente que se ejecute en SSR**.
2. **Nunca importes `ng2-pdf-viewer` en el nivel superior** (como en `app.component.ts` o módulos raíz).
3. Esta solución es compatible con:
   - Angular 17, 18, 19 (standalone + SSR)
   - Vite (Angular CLI con `@angular/build`)
   - PWA (el cliente se carga normalmente)

---

## 🧪 Cómo usarlo

En cualquier otro componente:

```ts
import { PdfViewerComponent } from './pdf-viewer/pdf-viewer.component';

@Component({
  standalone: true,
  imports: [PdfViewerComponent],
  template: `
    <app-pdf-viewer
      pdfData="documento.pdf"
      fileName="documento.pdf"
      style="height: 80vh;">
    </app-pdf-viewer>
  `
})
export class MiComponente {}
```

---

Con esto, **el error `document is not defined` desaparecerá**, y tu app funcionará correctamente en SSR + PWA + Angular 19.

¿Quieres que el visor se abra en un modal o que tenga controles de zoom? Puedo ayudarte a extenderlo.