Sí, **`ngx-file-drop`** (o cualquier librería de subida de archivos como `ngx-uploadx`, `ng2-file-upload`, etc.) puede hacerse **multilingüe (traducible)** si se configura correctamente. Pero hay un detalle importante:

> ❗ **`ngx-file-upload` no es un paquete oficial muy conocido en Angular.**  
> Probablemente te refieras a **`ngx-file-drop`**, **`@wkoza/ngx-uploadx`**, o una librería similar.

Voy a asumir que estás usando **una librería de subida de archivos para Angular** y quieres **traducir los mensajes del usuario**, como:

- "Arrastra y suelta archivos aquí"
- "Archivo demasiado grande"
- "Máximo 1 archivo permitido"
- Botones: "Seleccionar archivo", "Subir"

---

## ✅ Soluciones para traducir un componente de subida de archivos

### ✅ Opción 1: Usar **Angular i18n (internacionalización oficial)**

Si el componente permite personalizar textos mediante **inputs**, puedes usar las etiquetas `i18n` directamente en el HTML.

#### Ejemplo con un componente personalizado o configurable:

```html
<file-upload 
  [filesLimit]="1"
  dragText="i18n" 
  browseText="i18n" 
  [dragText]="'DROP_FILES_HERE' | translate"
  [browseText]="'CHOOSE_FILE' | translate">
</file-upload>
```

Pero esto **solo funciona si el componente expone esos textos como `@Input()`**.

---

### ✅ Opción 2: Usar **ngx-translate (o @ngx-translate/core)**

Esta es la forma más común y flexible.

#### 1. Instala `@ngx-translate/core` y `@ngx-translate/http-loader`

```bash
npm install @ngx-translate/core @ngx-translate/http-loader
```

#### 2. Configura los archivos de traducción

Crea estos archivos en `src/assets/i18n/`:

- `es.json` (Español)
- `en.json` (Inglés)

```json
// es.json
{
  "UPLOAD": {
    "DRAG": "Arrastra y suelta archivos aquí",
    "BROWSE": "Buscar archivos",
    "LIMIT": "Solo se permite 1 archivo"
  }
}
```

```json
// en.json
{
  "UPLOAD": {
    "DRAG": "Drag and drop files here",
    "BROWSE": "Browse files",
    "LIMIT": "Only 1 file allowed"
  }
}
```

#### 3. Usa las traducciones en tu componente

```ts
import { TranslateService } from '@ngx-translate/core';

export class UploadComponent implements OnInit {
  dragText = '';
  browseText = '';

  constructor(private translate: TranslateService) {}

  ngOnInit() {
    this.translate.onLangChange.subscribe(() => {
      this.updateTranslations();
    });
    this.updateTranslations();
  }

  updateTranslations() {
    this.dragText = this.translate.instant('UPLOAD.DRAG');
    this.browseText = this.translate.instant('UPLOAD.BROWSE');
  }
}
```

#### 4. En tu HTML

```html
<file-upload
  [filesLimit]="1"
  [dragText]="dragText"
  [browseText]="browseText">
</file-upload>
```

> ⚠️ Esto solo funciona si el componente tiene `@Input()` para esos textos.

---

### ✅ Opción 3: Si usas un componente propio (recomendado para control total)

Muchas librerías externas **no son fácilmente traducibles**, así que lo mejor es crear un componente simple tú mismo:

#### HTML

```html
<div class="upload-area" (drop)="onDrop($event)" (dragover)="onDragOver($event)">
  <p>{{ 'UPLOAD.DRAG' | translate }}</p>
  <input type="file" (change)="onFileSelected($event)" [attr.multiple]="false" />
  <button>{{ 'UPLOAD.BROWSE' | translate }}</button>
</div>
```

Así tienes **total control sobre los textos** y puedes usar `| translate` directamente.

---

### ✅ Opción 4: Si usas `ngx-file-drop`

Este paquete sí permite personalizar textos:

```html
<ngx-file-drop 
  [contentTemplate]="customContent">
</ngx-file-drop>

<ng-template #customContent>
  <div class="drop-zone">
    <p>{{ 'UPLOAD.DRAG' | translate }}</p>
    <small>{{ 'UPLOAD.LIMIT' | translate }}</small>
  </div>
</ng-template>
```

✅ Así puedes traducir todo el contenido interno.

---

## ✅ Conclusión

| Método | ¿Funciona? | Recomendado |
|-------|------------|-------------|
| `i18n` estático (`i18n="..."`) | Sí, pero limitado | Para pocas traducciones |
| `@ngx-translate/core` | ✅ Altamente recomendado | ✔️ Ideal |
| Crear tu propio componente | ✅ Máximo control | ✔️ Muy recomendado |
| Depender de librerías sin soporte de i18n | ❌ Limitado | Evitar |

---

### 📌 Recomendación final

👉 **Usa `@ngx-translate/core` + un componente personalizado o uno que permita sobrescribir textos.**

Te doy un ejemplo completo si me dices qué librería exacta estás usando:  
- ¿Es `ngx-file-drop`?  
- ¿`@wkoza/ngx-uploadx`?  
- ¿O un componente propio?

Puedo adaptarte el código según tu caso real.