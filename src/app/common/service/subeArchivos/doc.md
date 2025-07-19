Para lograr lo que necesitas, vamos a dividir el problema en dos partes:

1. **Subir archivos a Firebase Storage** en una estructura específica (`afip-certificates/usuario1/cert.pem`, etc.).
2. **Subir imágenes (.png, .jpg, etc.) a otro almacenamiento en la nube**, como Google Drive o también puedes usar Firebase Storage si prefieres.

Voy a mostrarte cómo hacer esto con **Angular** (asumiendo que estás usando este framework), pero si estás usando otro (como React, Vue, Node, etc.), puedo adaptar la respuesta.

---

## 🛠️ 1. Configuración Inicial

### Instalar Firebase
```bash
npm install firebase
```

### Configura Firebase en tu proyecto (`firebase.config.ts` o directamente en tu servicio)

```ts
import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

export { storage, ref, uploadBytes, getDownloadURL };
```

---

## 📁 2. Servicio para Subir Archivos a Firebase Storage

```ts
import { Injectable } from '@angular/core';
import {
  storage,
  ref,
  uploadBytes,
  getDownloadURL
} from './firebase.config';

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {

  // Subir archivo a Firebase Storage
  async uploadCertificate(userId: string, file: File, fileName: string): Promise<string> {
    const storageRef = ref(storage, `afip-certificates/${userId}/${fileName}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }

  // Subir imagen (a Firebase Storage)
  async uploadImage(userId: string, file: File, folder: string = 'images'): Promise<string> {
    const storageRef = ref(storage, `${folder}/${userId}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }
}
```

---

## 🧩 3. Componente para Subir Archivos

### HTML

```html
<input type="file" (change)="onFileSelected($event)" multiple />

<button (click)="uploadFiles()">Subir archivos</button>
```

### TypeScript

```ts
import { Component } from '@angular/core';
import { FileUploadService } from './file-upload.service';

@Component({
  selector: 'app-upload',
  templateUrl: './upload.component.html'
})
export class UploadComponent {
  selectedFiles: File[] = [];

  constructor(private fileUploadService: FileUploadService) {}

  onFileSelected(event: any) {
    this.selectedFiles = Array.from(event.target.files);
  }

  async uploadFiles() {
    const userId = 'usuario1'; // Esto debería venir del login o autenticación

    for (const file of this.selectedFiles) {
      if (file.name === 'cert.pem' || file.name === 'key.pem') {
        const url = await this.fileUploadService.uploadCertificate(userId, file, file.name);
        console.log('Archivo subido:', file.name, url);
      } else if (file.type.startsWith('image/')) {
        const url = await this.fileUploadService.uploadImage(userId, file);
        console.log('Imagen subida:', file.name, url);
      }
    }
  }
}
```

---

## ☁️ 4. Subir a Google Drive (Opcional)

Si necesitas subir imágenes a Google Drive en vez de Firebase, puedes usar la **Google Drive API**.

### Requisitos:
- Crear proyecto en Google Cloud
- Activar Google Drive API
- Obtener credenciales OAuth2
- Usar la librería de Google API para subir archivos

### Ejemplo básico (en backend o frontend seguro):

```ts
// Usando Google API Client (en backend Node.js)
async function uploadToGoogleDrive(filePath: string, fileName: string, userId: string) {
  const drive = google.drive({ version: 'v3' });

  const fileMetadata = {
    name: `${userId}_${fileName}`,
    parents: ['FOLDER_ID'] // opcional
  };

  const media = {
    mimeType: 'image/png',
    body: fs.createReadStream(filePath)
  };

  const res = await drive.files.create({
    requestBody: fileMetadata,
    media: media,
    fields: 'id'
  });

  return res.data.id;
}
```

---

## ✅ Resumen

| Requerimiento | Donde se sube | Cómo |
|--------------|----------------|------|
| `cert.pem`, `key.pem` | Firebase Storage | Carpeta `afip-certificates/usuarioX/` |
| Imágenes (.png, .jpg) | Firebase Storage o Google Drive | Carpeta `images/` o Google Drive |
| Componente | Angular | Input de archivos y servicio de subida |

---

## 📌 Notas
- Si usas autenticación con Firebase Auth, puedes obtener el `userId` desde el usuario autenticado.
- Asegúrate de configurar las reglas de seguridad de Firebase Storage para permitir subidas desde tu app.
- Para producción, considera usar tokens de seguridad o backend para validar subidas.

---

¿Quieres que te genere un proyecto de ejemplo con todo esto funcionando o adaptarlo a otro framework como React o Vue?