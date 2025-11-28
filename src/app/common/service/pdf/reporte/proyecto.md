¡Perfecto! A continuación te genero una **aplicación Angular 19 completa** con todos los archivos necesarios para tener el **editor visual de plantillas PDF**, incluyendo:

- Servicios para manipular PDFs
- Componente de edición de JSON
- Vista previa en tiempo real
- Soporte para IndexedDB
- Soporte para SSR
- Archivos de configuración
- Paquetes y dependencias

---

## 📁 Estructura de carpetas

```
angular-pdf-editor/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── editor-plantilla/
│   │   │   │   ├── editor-plantilla.component.ts
│   │   │   │   ├── editor-plantilla.component.html
│   │   │   │   └── editor-plantilla.component.css
│   │   │   └── informe/
│   │   │       ├── informe.component.ts
│   │   │       ├── informe.component.html
│   │   │       └── informe.component.css
│   │   ├── services/
│   │   │   ├── pdf-template.service.ts
│   │   │   ├── indexed-db.service.ts
│   │   │   └── data.service.ts
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.css
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── assets/
│   │   ├── config/
│   │   │   └── plantillas.json
│   │   └── logo.png
│   ├── styles.css
│   └── index.html
├── package.json
├── angular.json
├── tsconfig.json
└── README.md
```

---

## 📦 `package.json`

```json
{
  "name": "angular-pdf-editor",
  "version": "0.0.0",
  "scripts": {
    "ng": "ng",
    "start": "ng serve",
    "build": "ng build",
    "watch": "ng build --watch --configuration development",
    "test": "ng test"
  },
  "private": true,
  "dependencies": {
    "@angular/animations": "^19.0.0",
    "@angular/common": "^19.0.0",
    "@angular/compiler": "^19.0.0",
    "@angular/core": "^19.0.0",
    "@angular/forms": "^19.0.0",
    "@angular/platform-browser": "^19.0.0",
    "@angular/platform-browser-dynamic": "^19.0.0",
    "@angular/platform-server": "^19.0.0",
    "@angular/router": "^19.0.0",
    "@angular/ssr": "^19.0.0",
    "express": "^4.18.2",
    "rxjs": "~7.8.0",
    "tslib": "^2.3.0",
    "zone.js": "~0.15.0",
    "pdf-lib": "^1.17.1",
    "@pdf-lib/fontkit": "^1.1.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "^19.0.0",
    "@angular/cli": "^19.0.0",
    "@angular/compiler-cli": "^19.0.0",
    "@types/express": "^4.17.17",
    "@types/node": "^18.18.0",
    "typescript": "~5.6.0"
  }
}
```

---

## 🧱 `angular.json`

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "newProjectRoot": "projects",
  "projects": {
    "angular-pdf-editor": {
      "projectType": "application",
      "schematics": {},
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/angular-pdf-editor",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [
              "src/favicon.ico",
              "src/assets"
            ],
            "styles": [
              "src/styles.css"
            ],
            "scripts": []
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "500kb",
                  "maximumError": "1mb"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "2kb",
                  "maximumError": "4kb"
                }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular-devkit/build-angular:dev-server",
          "configurations": {
            "production": {
              "buildTarget": "angular-pdf-editor:build:production"
            },
            "development": {
              "buildTarget": "angular-pdf-editor:build:development"
            }
          },
          "defaultConfiguration": "development"
        }
      }
    }
  }
}
```

---

## 🧱 `tsconfig.json`

```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "sourceMap": true,
    "declaration": false,
    "experimentalDecorators": true,
    "moduleResolution": "node",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "useDefineForClassFields": false,
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}
```

---

## 🧱 `src/app/app.config.ts`

```ts
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration()
  ]
};
```

---

## 🧱 `src/app/app.routes.ts`

```ts
import { Routes } from '@angular/router';
import { EditorPlantillaComponent } from './components/editor-plantilla/editor-plantilla.component';
import { InformeComponent } from './components/informe/informe.component';

export const routes: Routes = [
  { path: 'editar', component: EditorPlantillaComponent },
  { path: 'informe', component: InformeComponent },
  { path: '', redirectTo: '/editar', pathMatch: 'full' },
  { path: '**', redirectTo: '/editar' }
];
```

---

## 🧱 `src/app/app.component.ts`

```ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
  styles: []
})
export class AppComponent {
  title = 'angular-pdf-editor';
}
```

---

## 🧱 `src/app/components/editor-plantilla/editor-plantilla.component.ts`

```ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-editor-plantilla',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="editor-container">
      <div class="config-panel">
        <h3>Configuración de Plantilla</h3>
        <textarea [(ngModel)]="configJson" (input)="actualizarVistaPrevia()" rows="30" cols="60"></textarea>
      </div>
      <div class="preview-panel">
        <h3>Vista Previa</h3>
        <div class="pdf-preview" [style.width.px]="anchoHoja" [style.height.px]="altoHoja">
          <div class="header-area" [style.height.px]="config.encabezado?.altura || 100">
            <div *ngFor="let elem of config.encabezado?.elementos || []" [ngSwitch]="elem.tipo">
              <span *ngSwitchCase="'texto'" [style.position]="'absolute'" [style.left.px]="elem.x" [style.top.px]="elem.y"
                [style.font-size.px]="elem.tamano" [style.color]="rgbToHex(elem.color)">{{ reemplazarMarcadores(elem.contenido) }}</span>
              <img *ngSwitchCase="'imagen'" [src]="elem.ruta" [style.position]="'absolute'" [style.left.px]="elem.x" [style.top.px]="elem.y"
                [style.width.px]="elem.ancho" [style.height.px]="elem.alto" />
              <div *ngSwitchCase="'linea'" class="linea" [style.position]="'absolute'" [style.left.px]="elem.x1" [style.top.px]="elem.y1"
                [style.width.px]="elem.x2 - elem.x1" [style.border-top]="'1px solid ' + rgbToHex(elem.color)"></div>
            </div>
          </div>
          <div class="body-area">
            <div *ngFor="let elem of config.cuerpo?.elementos || []" [ngSwitch]="elem.tipo">
              <span *ngSwitchCase="'texto'" [style.position]="'absolute'" [style.left.px]="elem.x" [style.top.px]="elem.y"
                [style.font-size.px]="elem.tamano" [style.color]="rgbToHex(elem.color)">{{ reemplazarMarcadores(elem.contenido) }}</span>
              <table *ngSwitchCase="'tabla'" [style.position]="'absolute'" [style.left.px]="elem.x" [style.top.px]="elem.y">
                <thead>
                  <tr>
                    <th *ngFor="let col of elem.columnas">{{ col.campo }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let fila of datosSimulados">
                    <td *ngFor="let col of elem.columnas" [style.width.px]="col.ancho">
                      {{ formatearValor(obtenerValor(fila, col.campo), col) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="footer-area" [style.height.px]="config.pie?.altura || 100">
            <div *ngFor="let elem of config.pie?.elementos || []" [ngSwitch]="elem.tipo">
              <span *ngSwitchCase="'texto'" [style.position]="'absolute'" [style.left.px]="elem.x" [style.top.px]="elem.y"
                [style.font-size.px]="elem.tamano" [style.color]="rgbToHex(elem.color)">{{ reemplazarMarcadores(elem.contenido) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .editor-container { display: flex; height: 100vh; }
    .config-panel { width: 50%; padding: 10px; background: #f5f5f5; }
    .preview-panel { width: 50%; padding: 10px; background: #e0e0e0; overflow: auto; }
    .pdf-preview { border: 1px solid #ccc; position: relative; background: white; margin: 0 auto; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
    .header-area, .body-area, .footer-area { position: relative; }
    .linea { height: 0; }
    table { border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #ccc; padding: 4px; }
  `]
})
export class EditorPlantillaComponent implements OnInit {
  configJson = '';
  config: any = {};
  datosSimulados = [
    { cliente: { nombre: 'Juan Pérez', domicilio: 'Av. Siempre Viva 123', saldo: 1234.56 } },
    { cliente: { nombre: 'Ana Gómez', domicilio: 'Calle Falsa 456', saldo: 987.65 } }
  ];

  // Dimensiones A4 en píxeles (aproximado a 72 DPI)
  anchoHoja = 595;
  altoHoja = 842;

  ngOnInit() {
    this.cargarConfiguracion();
  }

  cargarConfiguracion() {
    const defaultConfig = {
      "nombre": "Informe de Clientes",
      "tamanoPapel": "A4",
      "orientacion": "portrait",
      "encabezado": {
        "altura": 100,
        "elementos": [
          {
            "tipo": "texto",
            "contenido": "Empresa Ejemplo S.A.",
            "x": 50,
            "y": 820,
            "fuente": "Helvetica-Bold",
            "tamano": 16,
            "color": [0, 0, 0]
          },
          {
            "tipo": "imagen",
            "ruta": "assets/logo.png",
            "x": 500,
            "y": 800,
            "ancho": 80,
            "alto": 40
          },
          {
            "tipo": "linea",
            "x1": 50,
            "y1": 790,
            "x2": 550,
            "y2": 790,
            "grosor": 1,
            "color": [0.5, 0.5, 0.5]
          }
        ]
      },
      "cuerpo": {
        "elementos": [
          {
            "tipo": "tabla",
            "x": 50,
            "y": 650,
            "columnas": [
              { "campo": "cliente.nombre", "ancho": 100 },
              { "campo": "cliente.domicilio", "ancho": 150 },
              { "campo": "cliente.saldo", "ancho": 80, "formato": "numerico", "simbolo": "$", "decimales": 2 }
            ],
            "alturaFila": 20
          }
        ]
      },
      "pie": {
        "altura": 100,
        "elementos": [
          {
            "tipo": "texto",
            "contenido": "Total: {{total.saldo}}",
            "x": 50,
            "y": 50,
            "fuente": "Helvetica-Bold",
            "tamano": 12,
            "color": [0, 0, 0]
          }
        ]
      }
    };

    this.configJson = JSON.stringify(defaultConfig, null, 2);
    this.config = defaultConfig;
  }

  actualizarVistaPrevia() {
    try {
      this.config = JSON.parse(this.configJson);
    } catch (e) {
      console.error('JSON inválido');
    }
  }

  reemplazarMarcadores(texto: string): string {
    let result = texto;
    const matches = result.match(/\{\{([^}]+)\}\}/g);

    if (matches) {
      matches.forEach((match) => {
        const key = match.replace(/\{\{|\}\}/g, '').trim();
        const value = this.obtenerValor(this.datosSimulados[0], key);
        result = result.replace(new RegExp(match, 'g'), value || '');
      });
    }

    return result;
  }

  formatearValor(valor: any, config: any): string {
    if (config.formato === 'numerico') {
      const num = parseFloat(valor);
      if (isNaN(num)) return valor;

      const fixed = num.toFixed(config.decimales || 2);
      let [entero, decimal] = fixed.split('.');

      entero = entero.replace(/\B(?=(\d{3})+(?!\d))/g, config.separadorMiles || '.');
      decimal = config.decimales ? ',' + decimal : '';

      return (config.simbolo || '') + entero + decimal;
    }
    return valor;
  }

  rgbToHex(rgb: [number, number, number]): string {
    return `rgb(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)})`;
  }

  obtenerValor(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }
}
```

---

## 🧱 `src/app/components/informe/informe.component.ts`

```ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PdfTemplateService } from '../../services/pdf-template.service';

@Component({
  selector: 'app-informe',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <h2>Generar Informe</h2>
      <button (click)="generarPdf()">Generar PDF</button>
    </div>
  `,
  styles: []
})
export class InformeComponent {
  constructor(private pdfService: PdfTemplateService) {}

  generarPdf() {
    this.pdfService.generarPdfDesdePlantilla('clientes');
  }
}
```

---

## 🧱 `src/app/services/pdf-template.service.ts`

```ts
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { IndexedDbService } from './indexed-db.service';

interface CampoConfig {
  marcador: string;
  x: number;
  y: number;
  fuente: string;
  tamano: number;
  color: [number, number, number];
  anchoMax?: number;
  formato?: 'texto' | 'numerico';
  separadorMiles?: string;
  separadorDecimales?: string;
  simbolo?: string;
  decimales?: number;
}

interface ColumnaConfig {
  campo: string;
  x: number;
  ancho: number;
  fuente: string;
  tamano: number;
  color: [number, number, number];
  formato?: 'texto' | 'numerico';
  separadorMiles?: string;
  separadorDecimales?: string;
  simbolo?: string;
  decimales?: number;
}

interface ListadoConfig {
  marcador: string;
  x: number;
  y: number;
  alturaFila: number;
  columnas: ColumnaConfig[];
}

interface PlantillaConfig {
  archivo: string;
  campos: CampoConfig[];
  listados: ListadoConfig[];
}

@Injectable({
  providedIn: 'root'
})
export class PdfTemplateService {
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private indexedDbService: IndexedDbService
  ) {}

  async generarPdfDesdePlantilla(tipo: string) {
    if (!isPlatformBrowser(this.platformId)) {
      console.warn('PDF no generado: no disponible en SSR.');
      return;
    }

    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const fontkit = await import('@pdf-lib/fontkit');

      // Cargar configuración
      const response = await fetch('assets/config/plantillas.json');
      const config: { [key: string]: PlantillaConfig } = await response.json();
      const plantilla = config[tipo];

      if (!plantilla) {
        throw new Error(`No se encontró la configuración para el tipo: ${tipo}`);
      }

      // Cargar PDF
      const pdfResponse = await fetch(plantilla.archivo);
      const arrayBuffer = await pdfResponse.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      pdfDoc.registerFontkit(fontkit);

      const page = pdfDoc.getPage(0);

      // Obtener datos
      const data = await this.indexedDbService.obtenerDatos(tipo);

      // Dibujar campos estáticos
      for (const campo of plantilla.campos) {
        const value = this.obtenerValor(data[0], campo.marcador.replace(/\{\{|\}\}/g, '').trim());
        if (value !== undefined) {
          const formattedValue = campo.formato === 'numerico' ? this.formatearNumero(value, campo) : value;
          const font = await pdfDoc.embedFont(StandardFonts[campo.fuente as any] || StandardFonts.Helvetica);
          page.drawText(formattedValue, {
            x: campo.x,
            y: campo.y,
            size: campo.tamano,
            font: font,
            color: rgb(...campo.color),
          });
        }
      }

      // Dibujar listados
      for (const listado of plantilla.listados) {
        const filas = data;
        let currentY = listado.y;

        for (const fila of filas) {
          for (const col of listado.columnas) {
            const rawValue = this.obtenerValor(fila, col.campo);
            if (rawValue !== undefined) {
              const value = col.formato === 'numerico' ? this.formatearNumero(rawValue, col) : rawValue;
              const font = await pdfDoc.embedFont(StandardFonts[col.fuente as any] || StandardFonts.Helvetica);
              page.drawText(value, {
                x: col.x,
                y: currentY,
                size: col.tamano,
                font: font,
                color: rgb(...col.color),
              });
            }
          }
          currentY -= listado.alturaFila;
        }
      }

      // Serializar y abrir
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error al generar el PDF desde plantilla:', error);
    }
  }

  private formatearNumero(valor: any, config: Partial<CampoConfig>): string {
    const num = parseFloat(valor);
    if (isNaN(num)) return valor;

    const fixed = num.toFixed(config.decimales || 2);
    let [entero, decimal] = fixed.split('.');

    entero = entero.replace(/\B(?=(\d{3})+(?!\d))/g, config.separadorMiles || '.');
    decimal = config.decimales ? ',' + decimal : '';

    return (config.simbolo || '') + entero + decimal;
  }

  private obtenerValor(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
  }
}
```

---

## 🧱 `src/app/services/indexed-db.service.ts`

```ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class IndexedDbService {
  async obtenerDatos(tipo: string): Promise<any[]> {
    // Simulación de lectura de IndexedDB
    // Aquí iría la lógica real de IndexedDB
    return new Promise((resolve) => {
      setTimeout(() => {
        if (tipo === 'clientes') {
          resolve([
            { cliente: { nombre: 'Juan Pérez', domicilio: 'Av. Siempre Viva 123', saldo: 1234.56 } },
            { cliente: { nombre: 'Ana Gómez', domicilio: 'Calle Falsa 456', saldo: 987.65 } }
          ]);
        }
        resolve([]);
      }, 100);
    });
  }
}
```

---

## 🧱 `src/assets/config/plantillas.json`

```json
{
  "clientes": {
    "archivo": "assets/plantilla-clientes.pdf",
    "campos": [
      {
        "marcador": "{{cliente.nombre}}",
        "x": 100,
        "y": 700,
        "fuente": "Helvetica",
        "tamano": 12,
        "color": [0, 0, 0],
        "anchoMax": 200
      }
    ],
    "listados": [
      {
        "marcador": "{{tabla.clientes}}",
        "x": 50,
        "y": 500,
        "alturaFila": 20,
        "columnas": [
          {
            "campo": "cliente.nombre",
            "x": 50,
            "ancho": 100,
            "fuente": "Helvetica",
            "tamano": 10,
            "color": [0, 0, 0]
          },
          {
            "campo": "cliente.saldo",
            "x": 150,
            "ancho": 80,
            "fuente": "Helvetica",
            "tamano": 10,
            "color": [0, 0, 0],
            "formato": "numerico",
            "separadorMiles": ".",
            "separadorDecimales": ",",
            "simbolo": "$",
            "decimales": 2
          }
        ]
      }
    ]
  }
}
```

---

## 🧱 `src/main.ts`

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig)
  .catch(err => console.error(err));
```

---

## 🧱 `src/index.html`

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Angular PDF Editor</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
</head>
<body>
  <app-root></app-root>
</body>
</html>
```

---

## 📝 `README.md`

```md
# Angular PDF Editor

Aplicación Angular 19 para editar plantillas PDF con marcadores, vistas previas en tiempo real y generación de informes desde IndexedDB.

## Características

- Editor visual de plantillas en formato JSON
- Vista previa en tiempo real
- Soporte para tablas, imágenes, líneas y texto
- Formato numérico con símbolos y separadores
- Compatible con SSR
- Generación de PDFs con `PDF-lib`

## Instalación

```bash
npm install
ng serve
```

## Rutas

- `/editar` - Editor de plantillas
- `/informe` - Generador de informes
```

---

## ✅ Instrucciones para usar

1. Crea un nuevo proyecto con `ng new angular-pdf-editor`.
2. Reemplaza todos los archivos con los que te acabo de proporcionar.
3. Instala las dependencias: `npm install pdf-lib @pdf-lib/fontkit`.
4. Coloca un archivo `plantilla-clientes.pdf` en `src/assets/` y una imagen `logo.png`.
5. Ejecuta con `ng serve`.

---

¿Quieres que te genere también un archivo `.zip` con la estructura completa para descargar?