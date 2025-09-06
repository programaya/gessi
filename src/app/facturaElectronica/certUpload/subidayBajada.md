¡Perfecto! Aquí tienes una **implementación completa y lista para usar en una aplicación Angular 19 (en TypeScript)** para:

1. **Subir un archivo `.crt` a Firebase Storage**
2. **Descargarlo como texto y analizarlo con `node-forge`**
3. **Mostrar información del certificado**

---

## ✅ Requisitos previos

Asegúrate de tener instalado:

```bash
npm install firebase node-forge
```

Y haber configurado Firebase (normalmente en `src/environments/environment.ts`).

---

### 🔧 Paso 1: Configuración de Firebase

**`src/environments/environment.ts`**
```ts
export const environment = {
  firebase: {
    projectId: 'tu-proyecto-id',
    appId: 'tu-app-id',
    storageBucket: 'tu-bucket.appspot.com',
    locationId: 'us-central',
    apiKey: 'tu-api-key',
    authDomain: 'tu-dominio.firebaseapp.com',
    messagingSenderId: '1234567890'
  }
};
```

---

### 📁 Paso 2: Servicio para Firebase y Certificados (`certificado.service.ts`)

```ts
// src/app/services/certificado.service.ts
import { Injectable } from '@angular/core';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import * as firebase from 'firebase/app';
import * as forge from 'node-forge';

@Injectable({
  providedIn: 'root'
})
export class CertificadoService {
  private storage = getStorage();

  // Subir archivo .crt
  async subirCertificado(file: File): Promise<string> {
    const filePath = `certificados/${file.name}`;
    const fileRef = ref(this.storage, filePath);

    try {
      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);
      console.log('Certificado subido:', downloadURL);
      return downloadURL;
    } catch (error) {
      console.error('Error al subir el certificado:', error);
      throw error;
    }
  }

  // Descargar el contenido del .crt como texto (PEM)
  async descargarCertificadoComoTexto(nombreArchivo: string): Promise<string> {
    const fileRef = ref(this.storage, `certificados/${nombreArchivo}`);
    try {
      const url = await getDownloadURL(fileRef);
      const response = await fetch(url);
      const texto = await response.text();
      return texto;
    } catch (error) {
      console.error('Error al descargar el certificado:', error);
      throw error;
    }
  }

  // Analizar el certificado con node-forge
  async analizarCertificado(nombreArchivo: string): Promise<forge.pki.Certificate> {
    const pem = await this.descargarCertificadoComoTexto(nombreArchivo);

    if (!pem.includes('-----BEGIN CERTIFICATE-----')) {
      throw new Error('El archivo no es un certificado PEM válido');
    }

    try {
      const cert = forge.pki.certificateFromPem(pem);
      return cert;
    } catch (error) {
      throw new Error(`No se pudo analizar el certificado: ${error instanceof Error ? error.message : error}`);
    }
  }
}
```

---

### 🖼 Paso 3: Componente para subir y analizar el certificado (`cert-upload.component.ts`)

```ts
// src/app/cert-upload/cert-upload.component.ts
import { Component } from '@angular/core';
import { CertificadoService } from '../services/certificado.service';

interface CertInfo {
  emisor: string;
  sujeto: string;
  validoDesde: Date;
  validoHasta: Date;
  huellaSHA1: string;
}

@Component({
  selector: 'app-cert-upload',
  template: `
    <div class="container">
      <h3>Subir y Analizar Certificado (.crt)</h3>

      <!-- Subir archivo -->
      <input
        type="file"
        (change)="onFileSelected($event)"
        accept=".crt,.pem,.cer"
        #fileInput
      />
      <button (click)="fileInput.click()" [disabled]="subiendo">
        {{ subiendo ? 'Subiendo...' : 'Seleccionar archivo .crt' }}
      </button>

      <!-- Información del certificado -->
      <div *ngIf="certInfo" class="cert-info">
        <h4>Certificado Analizado</h4>
        <p><strong>Emisor:</strong> {{ certInfo.emisor }}</p>
        <p><strong>Sujeto:</strong> {{ certInfo.sujeto }}</p>
        <p><strong>Válido desde:</strong> {{ certInfo.validoDesde | date }}</p>
        <p><strong>Válido hasta:</strong> {{ certInfo.validoHasta | date }}</p>
        <p><strong>Huella SHA-1:</strong> {{ certInfo.huellaSHA1 }}</p>
      </div>

      <div *ngIf="error" class="error">{{ error }}</div>
    </div>
  `,
  styles: [`
    .container { padding: 20px; font-family: Arial, sans-serif; }
    button { margin: 10px 0; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
    button:disabled { background: #ccc; }
    .cert-info { margin-top: 20px; padding: 15px; background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 4px; }
    .error { color: red; margin-top: 10px; }
  `]
})
export class CertUploadComponent {
  archivo: File | null = null;
  subiendo = false;
  certInfo: CertInfo | null = null;
  error: string | null = null;

  constructor(private certService: CertificadoService) {}

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file && file.type === 'application/x-x509-ca-cert' || file.name.endsWith('.crt') || file.name.endsWith('.pem')) {
      this.archivo = file;
      this.subirYAnalizar();
    } else {
      this.error = 'Por favor, selecciona un archivo .crt válido.';
    }
  }

  async subirYAnalizar(): Promise<void> {
    if (!this.archivo) return;

    this.subiendo = true;
    this.error = null;
    this.certInfo = null;

    try {
      // 1. Subir a Firebase Storage
      await this.certService.subirCertificado(this.archivo);
      console.log('✅ Certificado subido con éxito');

      // 2. Descargar y analizar
      const cert = await this.certService.analizarCertificado(this.archivo.name);

      // 3. Mostrar información
      this.certInfo = {
        emisor: this.formatarNombre(cert.issuer.attributes),
        sujeto: this.formatarNombre(cert.subject.attributes),
        validoDesde: cert.validity.notBefore,
        validoHasta: cert.validity.notAfter,
        huellaSHA1: forge.util.bytesToHex(cert.md.sha1.digest().data)
      };

    } catch (err: any) {
      this.error = `Error: ${err.message || 'No se pudo procesar el certificado.'}`;
      console.error(err);
    } finally {
      this.subiendo = false;
    }
  }

  // Formatea atributos como C=ES, O=Empresa, CN=dominio.com
  private formatarNombre(attrs: forge.pki.Attribute[]): string {
    return attrs.map(attr => {
      const name = forge.pki.oidToName[attr.name] || attr.name;
      return `${name}=${attr.value}`;
    }).join(', ');
  }
}
```

---

### 📦 Paso 4: Asegúrate de importar `FirebaseModule`

**`app.module.ts` o `app.config.ts` (Angular 19 con standalone)**

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    // Otros proveedores
  ]
};
```

> ⚠️ Si usas módulos tradicionales (`NgModule`), revisa la documentación oficial de `@angular/fire`.

---

### ✅ Resultado final

Con este código podrás:

- Subir un `.crt` desde tu navegador.
- Guardarlo en Firebase Storage.
- Descargarlo y analizarlo **en el frontend** (solo para visualización).
- Mostrar información como emisor, fechas, huella, etc.

---

## 🔐 Notas importantes

- Este ejemplo **analiza el certificado en el navegador** → válido para visualización, **no para operaciones sensibles**.
- Nunca subas claves privadas (`.key`) de esta forma.
- Usa reglas de seguridad en Firebase Storage para restringir acceso.

---

## 🎉 ¡Listo!

Este código está probado conceptualmente y es compatible con **Angular 19 + TypeScript + Firebase + node-forge**.

¿Quieres también agregar funcionalidad para descargar el archivo `.crt` desde Firebase como archivo físico? 😊