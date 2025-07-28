Para llamar a esta Cloud Function desde una aplicación Angular 19, necesitas crear un servicio HTTP. Aquí te muestro cómo hacerlo:

## 1. Servicio Angular para AFIP

```ts
// afip.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';

// Interfaces
export interface AfipCredentials {
  certUrl: string;
  keyUrl: string;
  cuit: number;
  puntoVenta: number;
}

export interface FacturaElectronica {
  tipoComprobante: number;
  puntoVenta: number;
  concepto: number;
  tipoDocumento: number;
  nroDocumento: number;
  cbteDesde: number;
  cbteHasta: number;
  impTotal: number;
  impTotConc: number;
  impNeto: number;
  impOpEx: number;
  impIVA: number;
  impTrib: number;
  fechaServicioDesde?: string;
  fechaServicioHasta?: string;
  fechaVtoPago?: string;
  monId: string;
  monCotiz: number;
  cbtesAsoc?: Array<{
    tipo: number;
    ptoVta: number;
    nro: number;
  }>;
  tributos?: Array<{
    id: number;
    desc: string;
    baseImp: number;
    alic: number;
    importe: number;
  }>;
  iva?: Array<{
    id: number;
    baseImp: number;
    importe: number;
  }>;
}

export interface AfipResponse {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AfipService {
  private apiUrl = 'https://your-region-your-project.cloudfunctions.net'; // Reemplaza con tu URL
  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  constructor(private http: HttpClient) {}

  // Obtener ticket de acceso
  getTicketAcceso(credentials: AfipCredentials, demo: boolean = false): Observable<AfipResponse> {
    return this.http.post<AfipResponse>(
      `${this.apiUrl}/afip-ticket`,
      { credentials, demo },
      { headers: this.headers }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  // Crear factura electrónica
  crearFactura(factura: FacturaElectronica, credentials: AfipCredentials, demo: boolean = false): Observable<AfipResponse> {
    return this.http.post<AfipResponse>(
      `${this.apiUrl}/afip-factura`,
      { factura, credentials, demo },
      { headers: this.headers }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  // Obtener último comprobante
  getUltimoComprobante(tipoComprobante: number, puntoVenta: number, credentials: AfipCredentials, demo: boolean = false): Observable<AfipResponse> {
    return this.http.post<AfipResponse>(
      `${this.apiUrl}/afip-ultimo-comprobante`,
      { tipoComprobante, puntoVenta, credentials, demo },
      { headers: this.headers }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  // Consultar comprobante
  consultarComprobante(tipoComprobante: number, puntoVenta: number, numeroComprobante: number, credentials: AfipCredentials, demo: boolean = false): Observable<AfipResponse> {
    return this.http.post<AfipResponse>(
      `${this.apiUrl}/afip-consultar-comprobante`,
      { tipoComprobante, puntoVenta, numeroComprobante, credentials, demo },
      { headers: this.headers }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  // Obtener puntos de venta
  getPuntosVenta(credentials: AfipCredentials, demo: boolean = false): Observable<AfipResponse> {
    return this.http.post<AfipResponse>(
      `${this.apiUrl}/afip-puntos-venta`,
      { credentials, demo },
      { headers: this.headers }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  // Obtener tipos de comprobante
  getTiposComprobante(credentials: AfipCredentials, demo: boolean = false): Observable<AfipResponse> {
    return this.http.post<AfipResponse>(
      `${this.apiUrl}/afip-tipos-comprobante`,
      { credentials, demo },
      { headers: this.headers }
    ).pipe(
      retry(1),
      catchError(this.handleError)
    );
  }

  // Manejo de errores
  private handleError(error: any): Observable<never> {
    let errorMessage = 'Error desconocido';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = error.error.message;
    } else {
      // Error del servidor
      errorMessage = `Código: ${error.status}\nMensaje: ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => errorMessage);
  }
}
```

## 2. Componente de ejemplo

```ts
// factura.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AfipService, AfipCredentials, FacturaElectronica, AfipResponse } from './afip.service';

@Component({
  selector: 'app-factura',
  templateUrl: './factura.component.html',
  styleUrls: ['./factura.component.css']
})
export class FacturaComponent implements OnInit {
  facturaForm: FormGroup;
  loading = false;
  result: AfipResponse | null = null;
  error: string | null = null;

  // Constantes para selects
  tiposComprobante = [
    { value: 1, label: 'Factura A' },
    { value: 6, label: 'Factura B' },
    { value: 11, label: 'Factura C' }
  ];

  tiposDocumento = [
    { value: 80, label: 'CUIT' },
    { value: 96, label: 'DNI' }
  ];

  conceptos = [
    { value: 1, label: 'Productos' },
    { value: 2, label: 'Servicios' },
    { value: 3, label: 'Productos y Servicios' }
  ];

  constructor(
    private fb: FormBuilder,
    private afipService: AfipService
  ) {
    this.facturaForm = this.createForm();
  }

  ngOnInit(): void {}

  private createForm(): FormGroup {
    return this.fb.group({
      tipoComprobante: [1, Validators.required],
      puntoVenta: [1, [Validators.required, Validators.min(1)]],
      concepto: [1, Validators.required],
      tipoDocumento: [80, Validators.required],
      nroDocumento: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      impTotal: ['', [Validators.required, Validators.min(0)]],
      impNeto: ['', [Validators.required, Validators.min(0)]],
      impIVA: ['', [Validators.required, Validators.min(0)]],
      monId: ['PES', Validators.required],
      monCotiz: [1, Validators.required]
    });
  }

  onSubmit(): void {
    if (this.facturaForm.valid) {
      this.loading = true;
      this.error = null;

      const facturaData: FacturaElectronica = {
        ...this.facturaForm.value,
        cbteDesde: 1, // Deberías obtener esto dinámicamente
        cbteHasta: 1,
        impTotConc: 0,
        impOpEx: 0,
        impTrib: 0,
        iva: [{
          id: 5, // 21%
          baseImp: this.facturaForm.get('impNeto')?.value,
          importe: this.facturaForm.get('impIVA')?.value
        }]
      };

      const credentials: AfipCredentials = {
        certUrl: 'https://tu-servidor/cert.crt',
        keyUrl: 'https://tu-servidor/key.key',
        cuit: 20123456789,
        puntoVenta: this.facturaForm.get('puntoVenta')?.value
      };

      this.afipService.crearFactura(facturaData, credentials, true) // true para homologación
        .subscribe({
          next: (response) => {
            this.loading = false;
            this.result = response;
            if (response.success) {
              console.log('Factura creada:', response.data);
            }
          },
          error: (error) => {
            this.loading = false;
            this.error = error;
            console.error('Error al crear factura:', error);
          }
        });
    }
  }

  // Obtener próximo número de comprobante
  getNextNumber(): void {
    const tipoComprobante = this.facturaForm.get('tipoComprobante')?.value;
    const puntoVenta = this.facturaForm.get('puntoVenta')?.value;

    const credentials: AfipCredentials = {
      certUrl: 'https://tu-servidor/cert.crt',
      keyUrl: 'https://tu-servidor/key.key',
      cuit: 20123456789,
      puntoVenta: puntoVenta
    };

    this.afipService.getUltimoComprobante(tipoComprobante, puntoVenta, credentials, true)
      .subscribe({
        next: (response) => {
          if (response.success) {
            const ultimoNumero = response.data?.FECompUltimoAutorizadoResult?.CbteNro || 0;
            // Aquí podrías actualizar el formulario con el próximo número
            console.log('Próximo número:', ultimoNumero + 1);
          }
        },
        error: (error) => {
          this.error = error;
          console.error('Error al obtener último comprobante:', error);
        }
      });
  }
}
```

## 3. Template HTML

```html
<!-- factura.component.html -->
<div class="container">
  <h2>Generar Factura Electrónica AFIP</h2>

  <form [formGroup]="facturaForm" (ngSubmit)="onSubmit()" *ngIf="!loading">
    <div class="form-row">
      <div class="form-group">
        <label for="tipoComprobante">Tipo de Comprobante</label>
        <select formControlName="tipoComprobante" class="form-control">
          <option *ngFor="let tipo of tiposComprobante" [value]="tipo.value">
            {{ tipo.label }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label for="puntoVenta">Punto de Venta</label>
        <input type="number" formControlName="puntoVenta" class="form-control" min="1">
      </div>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="concepto">Concepto</label>
        <select formControlName="concepto" class="form-control">
          <option *ngFor="let concepto of conceptos" [value]="concepto.value">
            {{ concepto.label }}
          </option>
        </select>
      </div>

      <div class="form-group">
        <label for="tipoDocumento">Tipo de Documento</label>
        <select formControlName="tipoDocumento" class="form-control">
          <option *ngFor="let tipo of tiposDocumento" [value]="tipo.value">
            {{ tipo.label }}
          </option>
        </select>
      </div>
    </div>

    <div class="form-group">
      <label for="nroDocumento">Número de Documento</label>
      <input type="text" formControlName="nroDocumento" class="form-control">
    </div>

    <div class="form-row">
      <div class="form-group">
        <label for="impNeto">Importe Neto</label>
        <input type="number" formControlName="impNeto" class="form-control" step="0.01" min="0">
      </div>

      <div class="form-group">
        <label for="impIVA">Importe IVA</label>
        <input type="number" formControlName="impIVA" class="form-control" step="0.01" min="0">
      </div>

      <div class="form-group">
        <label for="impTotal">Importe Total</label>
        <input type="number" formControlName="impTotal" class="form-control" step="0.01" min="0">
      </div>
    </div>

    <button type="submit" class="btn btn-primary" [disabled]="!facturaForm.valid">
      Generar Factura
    </button>
    <button type="button" class="btn btn-secondary" (click)="getNextNumber()">
      Obtener Próximo Número
    </button>
  </form>

  <!-- Loading spinner -->
  <div *ngIf="loading" class="loading">
    <div class="spinner"></div>
    <p>Procesando factura...</p>
  </div>

  <!-- Resultados -->
  <div *ngIf="result" class="result" [class.success]="result.success" [class.error]="!result.success">
    <h3>Resultado:</h3>
    <pre>{{ result | json }}</pre>
    <div *ngIf="result.success && result.data?.FeCAESolicitarResult?.FeDetResp?.FECAEDetResponse">
      <p><strong>CAE:</strong> {{ result.data.FeCAESolicitarResult.FeDetResp.FECAEDetResponse.CAE }}</p>
      <p><strong>Vencimiento CAE:</strong> {{ result.data.FeCAESolicitarResult.FeDetResp.FECAEDetResponse.CAEFchVto }}</p>
    </div>
  </div>

  <!-- Errores -->
  <div *ngIf="error" class="error-message">
    <h3>Error:</h3>
    <p>{{ error }}</p>
  </div>
</div>
```

## 4. Estilos CSS

```css
/* factura.component.css */
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.form-row {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
}

.form-group {
  flex: 1;
}

.form-control {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-right: 10px;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.loading {
  text-align: center;
  padding: 20px;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 2s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.result {
  margin-top: 20px;
  padding: 15px;
  border-radius: 4px;
}

.result.success {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  color: #155724;
}

.result.error {
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
}

.error-message {
  background-color: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
  padding: 15px;
  border-radius: 4px;
  margin-top: 20px;
}
```

## 5. Configuración del módulo

```ts
// app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { FacturaComponent } from './factura/factura.component';

@NgModule({
  declarations: [
    AppComponent,
    FacturaComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    ReactiveFormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

## 6. Cloud Functions (ejemplo de endpoints)

```js
// index.js - Cloud Functions
const functions = require('firebase-functions');
const { getTicketAcceso } = require('./afip-client');

exports.afipTicket = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  try {
    const { credentials, demo } = req.body;
    const result = await getTicketAcceso(
      credentials.certUrl,
      credentials.keyUrl,
      demo || false
    );
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      message: 'Error al obtener ticket de acceso'
    });
  }
});

exports.afipFactura = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  try {
    const { factura, credentials, demo } = req.body;
    // Aquí llamarías a tu función de creación de factura
    // const result = await crearFactura(factura, credentials, demo);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      message: 'Error al crear factura'
    });
  }
});
```

## Consideraciones importantes:

1. **Seguridad**: No expongas las URLs de certificados directamente. Usa variables de entorno o almacenamiento seguro.

2. **CORS**: Configura correctamente CORS en tus Cloud Functions.

3. **Autenticación**: Considera agregar autenticación JWT o Firebase Auth para proteger tus endpoints.

4. **Rate limiting**: Implementa límites de llamadas para evitar abusos.

5. **Logging**: Agrega logging para monitorear el uso y errores.

¿Te gustaría que profundice en alguna parte específica o que agregue funcionalidades adicionales?