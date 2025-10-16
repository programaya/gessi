Perfecto. Vamos a crear un **componente Angular 19 (standalone)** que:

1. **Reciba dinámicamente un PDF** (desde URL, `Blob`, `Uint8Array`, o `string`).
2. Sea **reutilizable** desde otros componentes (como un "visor genérico").
3. Sea compatible con **SSR (Server-Side Rendering)** y **PWA**.
4. **No rompa en el servidor** (evitar uso de `window`, `document`, etc. en SSR).
5. Permita **imprimir** el PDF de forma segura.

---

## ✅ Estrategia clave

- Usar **inyección de dependencias** y **inputs** para pasar el PDF.
- **Proteger operaciones del lado del cliente** con `PLATFORM_ID` y `isPlatformBrowser`.
- Evitar `iframe` en SSR.
- Usar `Blob` + `URL.createObjectURL` para imprimir PDFs dinámicos (y limpiar con `ngOnDestroy`).
- Hacer el componente **autocontenido** y **standalone**.

---

## 📦 1. Instalar dependencias

```bash
npm install ng2-pdf-viewer
npm install --save-dev @types/pdfjs-dist
```

> Asegúrate de usar `ng2-pdf-viewer@^12.0.0` o superior para compatibilidad con Angular 17+.

---

## 🧩 2. Crear el componente `PdfViewerDialog` (o `PdfViewerModal`)

Este componente está diseñado para usarse como un **visor reutilizable**, por ejemplo dentro de un modal o una página.

```bash
ng generate component pdf-viewer --standalone
```

---

## 💻 3. Implementación del componente

### 📄 `pdf-viewer.component.ts`

```ts
import { Component, Input, OnDestroy, PLATFORM_ID, inject, signal, computed } from '@angular/core';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [PdfViewerModule],
  templateUrl: './pdf-viewer.component.html',
  styleUrls: ['./pdf-viewer.component.css']
})
export class PdfViewerComponent implements OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  // Input: puede ser string (URL), Uint8Array, o Blob
  @Input() pdfData: string | Uint8Array | Blob = '';
  @Input() fileName: string = 'documento.pdf';

  protected page = signal(1);
  protected totalPages = signal(0);
  protected safePdfSrc: string | Uint8Array | null = null;
  private objectUrl: string | null = null;

  constructor() {
    // Preparar el src seguro para el visor
    if (this.isBrowser) {
      this.safePdfSrc = this.processPdfData(this.pdfData);
    }
  }

  ngOnDestroy(): void {
    // Liberar el object URL para evitar fugas de memoria
    if (this.objectUrl && this.isBrowser) {
      URL.revokeObjectURL(this.objectUrl);
    }
  }

  private processPdfData(data: string | Uint8Array | Blob): string | Uint8Array {
    if (typeof data === 'string') {
      // Asumimos que es una URL válida (relativa o absoluta)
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
    if (!this.isBrowser) return;

    // Crear iframe temporal para imprimir
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.top = '-9999px';
    iframe.style.left = '-9999px';

    // Determinar la fuente para imprimir
    let printSrc: string;
    if (typeof this.pdfData === 'string') {
      printSrc = this.pdfData;
    } else if (this.objectUrl) {
      printSrc = this.objectUrl;
    } else {
      console.error('No se puede imprimir: fuente de PDF no disponible');
      return;
    }

    iframe.src = printSrc;
    document.body.appendChild(iframe);

    iframe.onload = () => {
      try {
        iframe.contentWindow?.print();
      } catch (e) {
        console.warn('No se pudo imprimir el PDF:', e);
      }
      // Limpiar después de un breve retraso
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 2000);
    };
  }
}
```

---

### 📄 `pdf-viewer.component.html`

```html
@if (isBrowser) {
  <div class="pdf-viewer-container">
    <div class="toolbar">
      <button (click)="printPDF()" class="btn-print">
        🖨️ Imprimir
      </button>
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
} @else {
  <!-- Fallback para SSR -->
  <div class="ssr-fallback">
    Cargando visor de PDF...
  </div>
}
```

---

### 📄 `pdf-viewer.component.css`

```css
.pdf-viewer-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.toolbar {
  padding: 0.75rem;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-print {
  padding: 0.5rem 1rem;
  background: #0d6efd;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-print:hover {
  background: #0b5ed7;
}

.page-info {
  font-size: 0.9rem;
  color: #6c757d;
}

.pdf-viewer {
  flex: 1;
  min-height: 0;
}

.ssr-fallback {
  padding: 2rem;
  text-align: center;
  color: #6c757d;
}
```

---

## 🔄 4. Cómo usarlo desde otro componente

### Ejemplo: `DocumentListComponent` (standalone)

```ts
// document-list.component.ts
import { Component } from '@angular/core';
import { PdfViewerComponent } from './pdf-viewer/pdf-viewer.component';

@Component({
  selector: 'app-document-list',
  standalone: true,
  imports: [PdfViewerComponent],
  template: `
    <div class="container">
      <h2>Mis Documentos</h2>

      <!-- Ejemplo 1: PDF desde assets -->
      <app-pdf-viewer
        pdfData="assets/contrato.pdf"
        fileName="contrato.pdf"
        style="height: 80vh; margin-top: 1rem;">
      </app-pdf-viewer>

      <!-- Ejemplo 2: PDF desde Uint8Array (simulado) -->
      <!--
      <app-pdf-viewer
        [pdfData]="pdfBytes"
        fileName="dinamico.pdf"
        style="height: 80vh;">
      </app-pdf-viewer>
      -->
    </div>
  `
})
export class DocumentListComponent {
  // Simulación de PDF dinámico (ej: desde API)
  // pdfBytes: Uint8Array = new Uint8Array([...]);
}
```

> ✅ Puedes pasar:
> - `pdfData="assets/mi-archivo.pdf"` → string
> - `[pdfData]="miBlob"` → Blob
> - `[pdfData]="miUint8Array"` → Uint8Array

---

## 🌐 5. Compatibilidad con SSR (Angular Universal)

- El componente **no usa `document` ni `window` en el constructor ni en el `@Input` setter**.
- La lógica de `iframe`, `URL.createObjectURL`, etc., **solo se ejecuta si `isPlatformBrowser` es `true`**.
- En SSR, muestra un mensaje de carga y **no intenta renderizar el PDF** (el cliente lo hará al hidratarse).

✅ Esto evita errores como:
> `ReferenceError: window is not defined`

---

## 📱 6. Compatibilidad con PWA

- Los PDFs en `assets/` se cachean automáticamente si usas el `ngsw-config.json` estándar.
- Para PDFs dinámicos (desde API), asegúrate de que tu **Service Worker** los maneje correctamente (puedes excluirlos del cache si son sensibles).

Ejemplo en `ngsw-config.json`:

```json
{
  "assetGroups": [
    {
      "name": "assets",
      "installMode": "prefetch",
      "resources": {
        "files": ["/assets/**/*"]
      }
    }
  ]
}
```

---

## 🔒 Notas de seguridad

- Si el PDF viene de una fuente externa, considera **sanitizar URLs** o usar un proxy.
- Nunca confíes ciegamente en `pdfData` si proviene de usuarios (valida MIME type si es posible).

---

## ✅ Resumen

| Característica             | Implementado |
|---------------------------|--------------|
| Componente reusable       | ✅           |
| Soporta string / Blob / Uint8Array | ✅ |
| Compatible con SSR        | ✅ (`isPlatformBrowser`) |
| Compatible con PWA        | ✅ (cache en assets) |
| Impresión funcional       | ✅ (con iframe seguro) |
| Sin fugas de memoria      | ✅ (`revokeObjectURL`) |
| Angular 19 (standalone)   | ✅           |

---

¿Quieres que este componente se abra en un **modal reutilizable** (con `@angular/cdk/overlay`)? ¿O que cargue PDFs desde una **URL firmada (pre-signed URL de AWS S3)**? Puedo ayudarte a extenderlo.