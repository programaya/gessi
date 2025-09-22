
¡Sí, es totalmente posible! Aquí te muestro cómo generar ambos archivos automáticamente y subirlos a Firebase Storage:

## 1. Primero, instala las dependencias necesarias:

```bash
npm install node-forge firebase @angular/fire
npm install @types/node-forge --save-dev
```

## 2. Configuración de Firebase (app.module.ts o app.config.ts):

```typescript
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideStorage, getStorage } from '@angular/fire/storage';
import { environment } from '../environments/environment';

// En tu app.config.ts (Angular 19 con standalone)
export const appConfig: ApplicationConfig = {
  providers: [
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideStorage(() => getStorage()),
  ]
};
```

## 3. Servicio completo para generar y subir archivos:

```typescript
import { Injectable } from '@angular/core';
import { Storage, ref, uploadString, getDownloadURL } from '@angular/fire/storage';
import * as forge from 'node-forge';
import { Observable, from } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CertificateService {
  
  constructor(private storage: Storage) {}

  // Generar ambos archivos y subir a Firebase Storage
  generateAndUploadCertificate(
    subjectData: {
      country: string;
      organization: string;
      commonName: string;
      serialNumber: string;
    },
    folderPath: string = 'certificates'
  ): Observable<{
    privateKeyUrl: string;
    csrUrl: string;
    privateKey: string;
    csr: string;
  }> {
    return from(this.generateAndUpload(subjectData, folderPath));
  }

  private async generateAndUpload(
    subjectData: {
      country: string;
      organization: string;
      commonName: string;
      serialNumber: string;
    },
    folderPath: string
  ): Promise<{
    privateKeyUrl: string;
    csrUrl: string;
    privateKey: string;
    csr: string;
  }> {
    try {
      // Paso 1: Generar clave privada (openssl genrsa -out MiClavePrivada.key 2048)
      const privateKey = this.generatePrivateKey();
      
      // Paso 2: Generar CSR (openssl req -new -key MiClavePrivada.key -subj ... -out MiPedidoCSR.csr)
      const csr = this.generateCSR(privateKey, subjectData);
      
      // Paso 3: Subir archivos a Firebase Storage
      const timestamp = new Date().getTime();
      const privateKeyFileName = `MiClavePrivada_${timestamp}.key`;
      const csrFileName = `MiPedidoCSR_${timestamp}.csr`;
      
      const privateKeyRef = ref(this.storage, `${folderPath}/${privateKeyFileName}`);
      const csrRef = ref(this.storage, `${folderPath}/${csrFileName}`);
      
      // Subir clave privada
      await uploadString(privateKeyRef, privateKey, 'raw');
      const privateKeyUrl = await getDownloadURL(privateKeyRef);
      
      // Subir CSR
      await uploadString(csrRef, csr, 'raw');
      const csrUrl = await getDownloadURL(csrRef);
      
      return {
        privateKeyUrl,
        csrUrl,
        privateKey,
        csr
      };
      
    } catch (error) {
      throw new Error(`Error en el proceso: ${error}`);
    }
  }

  // Emula: openssl genrsa -out MiClavePrivada.key 2048
  private _generatePrivateKey(): string {
    try {
      // Generar par de claves RSA de 2048 bits
      const keys = forge.pki.rsa.generateKeyPair(2048);
      
      // Convertir a formato PEM
      const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);
      
      return privateKeyPem;
    } catch (error) {
      throw new Error(`Error generando clave privada: ${error}`);
    }
  }

  // Emula: openssl req -new -key MiClavePrivada.key -subj ... -out MiPedidoCSR.csr
  private generateCSR(
    privateKeyPem: string,
    subjectData: {
      country: string;
      organization: string;
      commonName: string;
      serialNumber: string;
    }
  ): string {
    try {
      // Cargar la clave privada
      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
      
      // Crear Certification Request
      const csr = forge.pki.createCertificationRequest();
      
      // Configurar el subject
      const subjectAttrs = [];
      
      if (subjectData.country) {
        subjectAttrs.push({
          name: 'countryName',
          value: subjectData.country
        });
      }
      
      if (subjectData.organization) {
        subjectAttrs.push({
          name: 'organizationName',
          value: subjectData.organization
        });
      }
      
      if (subjectData.commonName) {
        subjectAttrs.push({
          name: 'commonName',
          value: subjectData.commonName
        });
      }
      
      if (subjectData.serialNumber) {
        subjectAttrs.push({
          name: 'serialNumber',
          value: subjectData.serialNumber
        });
      }
      
      // Establecer el subject
      csr.setSubject(subjectAttrs);
      
      // Firmar el CSR con la clave privada usando SHA-256
      csr.sign(privateKey, forge.md.sha256.create());
      
      // Convertir a formato PEM
      const csrPem = forge.pki.certificationRequestToPem(csr);
      
      return csrPem;
      
    } catch (error) {
      throw new Error(`Error generando CSR: ${error}`);
    }
  }

  // Método para subir archivos individualmente si ya los tienes
  uploadExistingFiles(
    privateKeyContent: string,
    csrContent: string,
    folderPath: string = 'certificates'
  ): Observable<{
    privateKeyUrl: string;
    csrUrl: string;
  }> {
    return from(this.uploadFiles(privateKeyContent, csrContent, folderPath));
  }

  private async uploadFiles(
    privateKeyContent: string,
    csrContent: string,
    folderPath: string
  ): Promise<{
    privateKeyUrl: string;
    csrUrl: string;
  }> {
    const timestamp = new Date().getTime();
    const privateKeyRef = ref(this.storage, `${folderPath}/MiClavePrivada_${timestamp}.key`);
    const csrRef = ref(this.storage, `${folderPath}/MiPedidoCSR_${timestamp}.csr`);
    
    // Subir clave privada
    await uploadString(privateKeyRef, privateKeyContent, 'raw');
    const privateKeyUrl = await getDownloadURL(privateKeyRef);
    
    // Subir CSR
    await uploadString(csrRef, csrContent, 'raw');
    const csrUrl = await getDownloadURL(csrRef);
    
    return { privateKeyUrl, csrUrl };
  }
}
```

## 4. Componente Angular para usar el servicio:

```typescript
import { Component } from '@angular/core';
import { CertificateService } from './certificate.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-certificate-generator',
  template: `
    <div class="certificate-generator">
      <h2>Generador Automático de Certificados</h2>
      <p>Genera clave privada y CSR, y los sube automáticamente a Firebase Storage</p>
      
      <div class="form-section">
        <h3>Datos del Certificado</h3>
        
        <div class="form-grid">
          <div class="form-group">
            <label>País (C):</label>
            <input [(ngModel)]="certificateData.country" placeholder="AR" maxlength="2" />
          </div>
          
          <div class="form-group">
            <label>Organización (O):</label>
            <input [(ngModel)]="certificateData.organization" placeholder="Nombre de la empresa" />
          </div>
          
          <div class="form-group">
            <label>Nombre Común (CN):</label>
            <input [(ngModel)]="certificateData.commonName" placeholder="Nombre del sistema" />
          </div>
          
          <div class="form-group">
            <label>Número de Serie:</label>
            <input [(ngModel)]="certificateData.serialNumber" placeholder="CUIT 30710867259" />
          </div>
        </div>
      </div>
      
      <div class="actions">
        <button 
          (click)="generateAndUpload()" 
          [disabled]="isProcessing"
          class="generate-btn">
          {{ isProcessing ? 'Procesando...' : 'Generar y Subir Certificados' }}
        </button>
        
        <button 
          (click)="loadExample()" 
          class="example-btn"
          [disabled]="isProcessing">
          Cargar Ejemplo
        </button>
      </div>
      
      <div *ngIf="isProcessing" class="processing">
        <p>Generando clave privada...</p>
        <p>Creando CSR...</p>
        <p>Subiendo archivos a Firebase Storage...</p>
      </div>
      
      <div *ngIf="result" class="result">
        <h3>¡Archivos generados y subidos exitosamente!</h3>
        
        <div class="file-info">
          <h4>Clave Privada:</h4>
          <p><strong>URL:</strong> <a [href]="result.privateKeyUrl" target="_blank">{{ result.privateKeyUrl }}</a></p>
          <button (click)="downloadPrivateKey()" class="download-btn">Descargar Clave Privada</button>
        </div>
        
        <div class="file-info">
          <h4>CSR:</h4>
          <p><strong>URL:</strong> <a [href]="result.csrUrl" target="_blank">{{ result.csrUrl }}</a></p>
          <button (click)="downloadCSR()" class="download-btn">Descargar CSR</button>
        </div>
        
        <div class="raw-content">
          <details>
            <summary>Ver contenido de los archivos</summary>
            <div class="content-section">
              <h5>Clave Privada:</h5>
              <textarea readonly [value]="result.privateKey" rows="8"></textarea>
            </div>
            <div class="content-section">
              <h5>CSR:</h5>
              <textarea readonly [value]="result.csr" rows="8"></textarea>
            </div>
          </details>
        </div>
      </div>
      
      <div *ngIf="error" class="error">
        <h3>Error:</h3>
        <p>{{ error }}</p>
      </div>
    </div>
  `,
  styles: [`
    .certificate-generator {
      max-width: 900px;
      margin: 20px auto;
      padding: 20px;
      font-family: Arial, sans-serif;
    }
    
    .form-section {
      background-color: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
    }
    
    .form-group {
      margin-bottom: 15px;
    }
    
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
      color: #333;
    }
    
    input {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      box-sizing: border-box;
    }
    
    .actions {
      text-align: center;
      margin: 30px 0;
    }
    
    button {
      padding: 12px 24px;
      margin: 0 10px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
    }
    
    .generate-btn {
      background-color: #28a745;
      color: white;
    }
    
    .generate-btn:disabled {
      background-color: #6c757d;
      cursor: not-allowed;
    }
    
    .example-btn {
      background-color: #007bff;
      color: white;
    }
    
    .processing {
      background-color: #fff3cd;
      border: 1px solid #ffeaa7;
      border-radius: 6px;
      padding: 20px;
      margin: 20px 0;
    }
    
    .processing p {
      margin: 10px 0;
      color: #856404;
    }
    
    .result {
      background-color: #d4edda;
      border: 1px solid #c3e6cb;
      border-radius: 6px;
      padding: 20px;
      margin: 20px 0;
    }
    
    .file-info {
      margin-bottom: 20px;
      padding: 15px;
      background-color: white;
      border-radius: 4px;
    }
    
    .file-info h4 {
      margin-top: 0;
      color: #155724;
    }
    
    .file-info p {
      word-break: break-all;
    }
    
    .download-btn {
      background-color: #ffc107;
      color: #212529;
      margin-top: 10px;
    }
    
    .raw-content {
      margin-top: 20px;
    }
    
    .content-section {
      margin: 15px 0;
    }
    
    textarea {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      background-color: #f8f9fa;
      font-family: monospace;
      font-size: 12px;
    }
    
    .error {
      background-color: #f8d7da;
      border: 1px solid #f5c6cb;
      border-radius: 6px;
      padding: 20px;
      margin: 20px 0;
      color: #721c24;
    }
  `]
})
export class CertificateGeneratorComponent {
  certificateData = {
    country: 'AR',
    organization: '',
    commonName: '',
    serialNumber: ''
  };
  
  isProcessing = false;
  result: any = null;
  error: string | null = null;

  constructor(private certificateService: CertificateService) {}

  generateAndUpload() {
    if (!this.validateForm()) {
      return;
    }

    this.isProcessing = true;
    this.error = null;
    this.result = null;

    this.certificateService
      .generateAndUploadCertificate(this.certificateData)
      .pipe(
        finalize(() => {
          this.isProcessing = false;
        })
      )
      .subscribe({
        next: (result) => {
          this.result = result;
        },
        error: (error) => {
          this.error = error.message;
          console.error('Error:', error);
        }
      });
  }

  private validateForm(): boolean {
    if (!this.certificateData.organization) {
      this.error = 'Por favor ingresa la organización';
      return false;
    }
    if (!this.certificateData.commonName) {
      this.error = 'Por favor ingresa el nombre común';
      return false;
    }
    if (!this.certificateData.serialNumber) {
      this.error = 'Por favor ingresa el número de serie';
      return false;
    }
    return true;
  }

  loadExample() {
    this.certificateData = {
      country: 'AR',
      organization: 'Mi Empresa S.A.',
      commonName: 'Sistema de Gestión',
      serialNumber: 'CUIT 30710867259'
    };
  }

  downloadPrivateKey() {
    if (this.result?.privateKey) {
      this.downloadFile(this.result.privateKey, 'MiClavePrivada.key');
    }
  }

  downloadCSR() {
    if (this.result?.csr) {
      this.downloadFile(this.result.csr, 'MiPedidoCSR.csr');
    }
  }

  private downloadFile(content: string, filename: string) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }
}
```

## 5. Configuración de Firebase (environments/environment.ts):

```typescript
export const environment = {
  production: false,
  firebase: {
    apiKey: "tu-api-key",
    authDomain: "tu-proyecto.firebaseapp.com",
    projectId: "tu-project-id",
    storageBucket: "tu-project-id.appspot.com",
    messagingSenderId: "tu-sender-id",
    appId: "tu-app-id"
  }
};
```

## ¿Qué hace este código?

1. **Genera automáticamente la clave privada** (equivalente a `openssl genrsa`)
2. **Genera automáticamente el CSR** (equivalente a `openssl req -new`)
3. **Sube ambos archivos a Firebase Storage**
4. **Proporciona URLs de descarga para ambos archivos**
5. **Permite descargar los archivos localmente también**

## Características adicionales:

- ✅ Proceso completamente automatizado
- ✅ Nombres de archivos únicos con timestamps
- ✅ Manejo de errores robusto
- ✅ Feedback visual durante el proceso
- ✅ URLs de descarga para compartir
- ✅ Vista previa del contenido generado
- ✅ Compatible con Angular 19

El proceso emula exactamente los dos comandos de OpenSSL que mencionaste, pero todo se hace automáticamente en el navegador y los archivos se suben a Firebase Storage sin intervención manual.