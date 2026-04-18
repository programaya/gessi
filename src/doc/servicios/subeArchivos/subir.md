Crear una aplicación en **Angular 19** (suponiendo que Angular 19 sigue la estructura de versiones actuales, ya que no existe oficialmente aún) para:

1. Cargar un archivo `.crt` y un archivo `.key`.
2. Convertirlos a formato `.pem`.
3. Extraer la fecha de expiración del certificado `.crt`.
4. Subir ambos archivos `.pem` a Firebase Storage (sobrescribiendo si ya existen).

---

## ✅ Requisitos previos

- Angular 19 (asumiendo estructura similar a Angular 17+).
- Firebase configurado en tu proyecto.
- Librerías para manejo de certificados (usaremos `forge` o `node-forge` para trabajar con certificados en el navegador).

---

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── components/
│   │   └── cert-upload/
│   │       ├── cert-upload.component.ts
│   │       ├── cert-upload.component.html
│   │       └── cert-upload.component.css
│   ├── services/
│   │   └── firebase-storage.service.ts
│   ├── app.module.ts
│   └── app.component.ts
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
```

---

## 🔧 Paso 1: Instalar dependencias

Instalamos `node-forge` para trabajar con certificados en el navegador.

```bash
npm install node-forge
```

---

## 🌐 Paso 2: Configurar Firebase

Instalar Firebase:

```bash
npm install firebase @angular/fire
```

Configura Firebase en `environment.ts`:

```ts
export const environment = {
  production: false,
  firebase: {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
  }
};
```

En `app.module.ts`:

```ts
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireStorageModule } from '@angular/fire/compat/storage';
import { environment } from '../environments/environment';

@NgModule({
  imports: [
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireStorageModule
  ]
})
export class AppModule {}
```

---

## 📁 Paso 3: Servicio de Firebase Storage

`firebase-storage.service.ts`

```ts
import { Injectable } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { from, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FirebaseStorageService {

  constructor(private storage: AngularFireStorage) {}

  uploadFile(path: string, file: File): Observable<string> {
    const ref = this.storage.ref(path);
    const task = ref.put(file);

    return from(task.then(snapshot => snapshot.ref.getDownloadURL()));
  }

  fileExists(path: string): Observable<boolean> {
    const ref = this.storage.ref(path);
    return from(ref.getMetadata().then(() => true).catch(() => false));
  }
}
```

---

## 🧾 Paso 4: Componente de carga y procesamiento

`cert-upload.component.ts`

```ts
import { Component } from '@angular/core';
import * as forge from 'node-forge';
import { FirebaseStorageService } from '../../services/firebase-storage.service';

@Component({
  selector: 'app-cert-upload',
  templateUrl: './cert-upload.component.html'
})
export class CertUploadComponent {
  certFile: File | null = null;
  keyFile: File | null = null;
  expirationDate: string | null = null;

  constructor(private firebaseStorage: FirebaseStorageService) {}

  onFileChange(event: any, type: 'cert' | 'key') {
    const file = event.target.files[0];
    if (file) {
      if (type === 'cert') this.certFile = file;
      else this.keyFile = file;
    }
  }

  async convertToPEM(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const raw = reader.result as string;
        const pem = forge.pki.certificateToPem(forge.pki.certificateFromAsn1(forge.asn1.fromDer(raw)));
        resolve(pem);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  }

  extractExpirationDate(pemCert: string): string {
    const cert = forge.pki.certificateFromPem(pemCert);
    return cert.validity.notAfter.toISOString().split('T')[0]; // YYYY-MM-DD
  }

  async uploadFiles() {
    if (!this.certFile || !this.keyFile) {
      alert('Por favor, selecciona ambos archivos (.crt y .key)');
      return;
    }

    try {
      const certPEM = await this.convertToPEM(this.certFile);
      const keyPEM = await this.convertToPEM(this.keyFile);

      this.expirationDate = this.extractExpirationDate(certPEM);

      // Convertir PEM a Blob para subir
      const certBlob = new Blob([certPEM], { type: 'application/x-pem-file' });
      const keyBlob = new Blob([keyPEM], { type: 'application/x-pem-file' });

      const certFile = new File([certBlob], 'cert.pem');
      const keyFile = new File([keyBlob], 'key.pem');

      // Subir a Firebase Storage
      await this.firebaseStorage.uploadFile('certificates/cert.pem', certFile).toPromise();
      await this.firebaseStorage.uploadFile('certificates/key.pem', keyFile).toPromise();

      alert('Archivos .pem subidos correctamente a Firebase Storage.');
    } catch (error) {
      console.error('Error al procesar o subir los archivos:', error);
      alert('Hubo un error al procesar los archivos.');
    }
  }
}
```

---

## 🖼️ Paso 5: Vista HTML

`cert-upload.component.html`

```html
<div>
  <h2>Cargar Certificado y Clave</h2>

  <input type="file" accept=".crt" (change)="onFileChange($event, 'cert')" />
  <input type="file" accept=".key" (change)="onFileChange($event, 'key')" />

  <button (click)="uploadFiles()" [disabled]="!certFile || !keyFile">Subir y Convertir</button>

  <div *ngIf="expirationDate">
    <h3>Fecha de expiración del certificado: {{ expirationDate }}</h3>
  </div>
</div>
```

---

## 🧪 Notas importantes

- **Forge** no puede trabajar directamente con archivos `.crt` binarios, por lo que se espera que los archivos estén en formato DER o PEM. Si son PEM, necesitas procesarlos adecuadamente.
- Si los archivos son PEM (texto), puedes usar `forge.pki.certificateFromPem()` directamente.
- Si son DER (binarios), usar `forge.asn1.fromDer()` como en el ejemplo.
- Este ejemplo asume que los archivos están en formato binario (DER), pero si son PEM, puedes usar `FileReader` para leerlos como texto.

---

## ✅ Resultado

- El usuario puede cargar `.crt` y `.key`.
- Se convierten a `.pem` usando `node-forge`.
- Se extrae la fecha de expiración del certificado.
- Ambos archivos `.pem` se suben a Firebase Storage sobreescribiendo si ya existen.

---

¿Quieres que también agreguemos una opción de autenticación o una lista de certificados subidos?