Aquí tienes un servicio completo de Angular 19 que genera la clave RSA y CSR, y los sube a Firebase Storage:

## 📁 Estructura del servicio

```typescript
// certificate.service.ts
import { Injectable } from '@angular/core';
import * as forge from 'node-forge';
import { Storage, ref, uploadString, getDownloadURL } from '@angular/fire/storage';

export interface CertificateData {
  privateKey: string;
  csr: string;
  filenames: {
    key: string;
    csr: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CertificateService {

  constructor(private storage: Storage) {}

  /**
   * Genera una clave privada RSA de 2048 bits (formato tradicional)
   * Equivalente a: openssl genrsa -traditional -out [filename] 2048
   */
  generatePrivateKey(): string {
    try {
      // Generar par de claves RSA de 2048 bits
      const keys = forge.pki.rsa.generateKeyPair(2048);
      
      // Convertir a formato PEM tradicional (PKCS#1)
      // -----BEGIN RSA PRIVATE KEY-----
      const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);
      
      return privateKeyPem;
    } catch (error) {
      throw new Error(`Error al generar clave privada: ${error.message}`);
    }
  }

  /**
   * Genera un Certificate Signing Request (CSR)
   * Equivalente a: openssl req -new -key [keyfile] -subj "/C=AR/O=[empresa]/CN=[cert]/serialNumber=CUIT [cuit]" -out [csrfile]
   */
  generateCSR(
    privateKeyPem: string,
    empresa: string,
    certificado: string,
    cuit: string
  ): string {
    try {
      // Parsear la clave privada
      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
      
      // Obtener la clave pública
      const publicKey = forge.pki.setRsaPublicKey(privateKey.n, privateKey.e);
      
      // Crear CSR
      const csr = forge.pki.createCertificationRequest();
      
      // Establecer el subject
      const subject = [
        { name: 'countryName', value: 'AR' },
        { name: 'organizationName', value: empresa },
        { name: 'commonName', value: certificado },
        { name: 'serialNumber', value: `CUIT ${cuit}` }
      ];
      
      csr.setSubject(subject);
      
      // Asignar la clave pública
      csr.publicKey = publicKey;
      
      // Firmar la CSR con la clave privada (SHA-256)
      csr.sign(privateKey, forge.md.sha256.create());
      
      // Convertir a formato PEM
      const csrPem = forge.pki.certificationRequestToPem(csr);
      
      return csrPem;
    } catch (error) {
      throw new Error(`Error al generar CSR: ${error.message}`);
    }
  }

  /**
   * Genera ambos archivos: clave privada y CSR
   */
  generateCertificateFiles(
    empresa: string,
    certificado: string,
    cuit: string
  ): CertificateData {
    try {
      // Generar clave privada
      const privateKey = this.generatePrivateKey();
      
      // Generar CSR
      const csr = this.generateCSR(privateKey, empresa, certificado, cuit);
      
      // Generar nombres de archivos únicos
      const timestamp = new Date().getTime();
      const keyFilename = `private_key_${timestamp}.key`;
      const csrFilename = `certificate_request_${timestamp}.csr`;
      
      return {
        privateKey,
        csr,
        filenames: {
          key: keyFilename,
          csr: csrFilename
        }
      };
    } catch (error) {
      throw new Error(`Error al generar certificados: ${error.message}`);
    }
  }

  /**
   * Sube los archivos a Firebase Storage
   */
  async uploadToFirebase(
    certificateData: CertificateData,
    folderPath: string = 'certificates'
  ): Promise<{ keyUrl: string; csrUrl: string }> {
    try {
      // Crear referencias a los archivos en Firebase Storage
      const keyRef = ref(this.storage, `${folderPath}/${certificateData.filenames.key}`);
      const csrRef = ref(this.storage, `${folderPath}/${certificateData.filenames.csr}`);
      
      // Subir clave privada
      await uploadString(keyRef, certificateData.privateKey, 'raw');
      const keyUrl = await getDownloadURL(keyRef);
      
      // Subir CSR
      await uploadString(csrRef, certificateData.csr, 'raw');
      const csrUrl = await getDownloadURL(csrRef);
      
      return {
        keyUrl,
        csrUrl
      };
    } catch (error) {
      throw new Error(`Error al subir archivos a Firebase: ${error.message}`);
    }
  }

  /**
   * Proceso completo: generar y subir certificados
   */
  async generateAndUploadCertificate(
    empresa: string,
    certificado: string,
    cuit: string,
    folderPath?: string
  ): Promise<{ keyUrl: string; csrUrl: string; certificateData: CertificateData }> {
    try {
      // Generar certificados
      const certificateData = this.generateCertificateFiles(empresa, certificado, cuit);
      
      // Subir a Firebase
      const urls = await this.uploadToFirebase(certificateData, folderPath);
      
      return {
        ...urls,
        certificateData
      };
    } catch (error) {
      throw new Error(`Error en el proceso completo: ${error.message}`);
    }
  }
}
```

## 📱 Componente de ejemplo

```typescript
// certificate-generator.component.ts
import { Component } from '@angular/core';
import { CertificateService, CertificateData } from './certificate.service';

@Component({
  selector: 'app-certificate-generator',
  template: `
    <div class="certificate-generator">
      <h2>Generador de Certificados</h2>
      
      <form (ngSubmit)="generateCertificate()" #certForm="ngForm">
        <div class="form-group">
          <label for="empresa">Nombre de la Empresa:</label>
          <input 
            type="text" 
            id="empresa" 
            [(ngModel)]="empresa" 
            name="empresa" 
            required
            class="form-control">
        </div>
        
        <div class="form-group">
          <label for="certificado">Nombre del Certificado:</label>
          <input 
            type="text" 
            id="certificado" 
            [(ngModel)]="certificado" 
            name="certificado" 
            required
            class="form-control">
        </div>
        
        <div class="form-group">
          <label for="cuit">CUIT:</label>
          <input 
            type="text" 
            id="cuit" 
            [(ngModel)]="cuit" 
            name="cuit" 
            required
            class="form-control">
        </div>
        
        <button 
          type="submit" 
          [disabled]="certForm.invalid || isGenerating"
          class="btn btn-primary">
          {{ isGenerating ? 'Generando...' : 'Generar y Subir Certificados' }}
        </button>
      </form>
      
      <div *ngIf="result" class="result">
        <h3>¡Certificados generados y subidos exitosamente!</h3>
        
        <div class="download-links">
          <h4>Archivos generados:</h4>
          <p><strong>Clave Privada:</strong> {{ result.certificateData.filenames.key }}</p>
          <p><strong>CSR:</strong> {{ result.certificateData.filenames.csr }}</p>
          
          <div class="buttons">
            <a [href]="result.keyUrl" target="_blank" class="btn btn-success">
              Descargar Clave Privada
            </a>
            <a [href]="result.csrUrl" target="_blank" class="btn btn-info">
              Descargar CSR
            </a>
          </div>
        </div>
      </div>
      
      <div *ngIf="error" class="error">
        <div class="alert alert-danger">
          {{ error }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .certificate-generator {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
    }
    
    .form-group {
      margin-bottom: 15px;
    }
    
    .form-group label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
    }
    
    .form-control {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 16px;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      margin-right: 10px;
    }
    
    .btn-primary {
      background-color: #007bff;
      color: white;
    }
    
    .btn-primary:disabled {
      background-color: #6c757d;
      cursor: not-allowed;
    }
    
    .btn-success {
      background-color: #28a745;
      color: white;
      text-decoration: none;
    }
    
    .btn-info {
      background-color: #17a2b8;
      color: white;
      text-decoration: none;
    }
    
    .result {
      margin-top: 20px;
      padding: 20px;
      background-color: #d4edda;
      border: 1px solid #c3e6cb;
      border-radius: 4px;
    }
    
    .error {
      margin-top: 20px;
    }
    
    .alert-danger {
      padding: 15px;
      background-color: #f8d7da;
      border: 1px solid #f5c6cb;
      border-radius: 4px;
      color: #721c24;
    }
    
    .download-links {
      margin-top: 15px;
    }
    
    .buttons {
      margin-top: 15px;
    }
  `]
})
export class CertificateGeneratorComponent {
  empresa = '';
  certificado = '';
  cuit = '';
  isGenerating = false;
  result: any = null;
  error: string | null = null;

  constructor(private certificateService: CertificateService) {}

  async generateCertificate() {
    this.isGenerating = true;
    this.error = null;
    this.result = null;

    try {
      this.result = await this.certificateService.generateAndUploadCertificate(
        this.empresa,
        this.certificado,
        this.cuit,
        'certificates' // Carpeta en Firebase Storage
      );
    } catch (error) {
      this.error = error.message;
      console.error('Error:', error);
    } finally {
      this.isGenerating = false;
    }
  }
}
```

## 📦 Módulo necesario

```typescript
// app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideStorage, getStorage } from '@angular/fire/storage';

import { AppComponent } from './app.component';
import { CertificateGeneratorComponent } from './certificate-generator.component';

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-storage-bucket.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};

@NgModule({
  declarations: [
    AppComponent,
    CertificateGeneratorComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideStorage(() => getStorage())
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

## 📦 Instalación de dependencias

```bash
npm install node-forge
npm install @angular/fire
npm install firebase
```

## 🚀 Características del servicio

✅ **Genera clave RSA de 2048 bits** en formato tradicional (PKCS#1)  
✅ **Crea CSR con los parámetros especificados**  
✅ **Sube archivos a Firebase Storage**  
✅ **Manejo de errores completo**  
✅ **Nombres de archivos únicos**  
✅ **Descarga de URLs generadas**  
✅ **Compatible con Angular 19**

## 📋 Uso equivalente a OpenSSL

```bash
# Lo que hace el servicio:
openssl genrsa -traditional -out private_key_1234567890.key 2048
openssl req -new -key private_key_1234567890.key -subj "/C=AR/O=Empresa/CN=Certificado/serialNumber=CUIT 30-12345678-9" -out certificate_request_1234567890.csr
```

El servicio genera archivos con nombres únicos basados en timestamps y los sube automáticamente a Firebase Storage.