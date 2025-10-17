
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