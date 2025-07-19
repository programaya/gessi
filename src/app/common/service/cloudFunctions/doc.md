¡Perfecto! Vamos a replantear todo el flujo de la **Cloud Function para AFIP** teniendo en cuenta que **los archivos `.crt` y `.key` no están fijos en una carpeta específica**, sino que **el usuario los indica dinámicamente** (por ejemplo, desde una interfaz o un formulario en tu app Angular).

---

## 🎯 Objetivo

Crear una **Cloud Function HTTP** que:

- Reciba por **POST**:
  - La **ruta o nombre del certificado** (`.crt`)
  - La **ruta o nombre de la clave privada** (`.key`)
- Descargue ambos archivos desde **Firebase Storage**.
- Use ambos para **conectarse al WSAA de AFIP** y obtener el **Ticket de Acceso (TA)**.
- Devuelva el `token` y `sign` en formato JSON.
- Maneje errores, CORS y seguridad.

---

## 🧰 Requisitos previos

1. Tener **Firebase Storage** configurado.
2. Subir los certificados y claves privadas a **Firebase Storage**.
3. Usar **Firebase Functions v2**.
4. Instalar dependencias:
   ```bash
   cd functions
   npm install soap cors firebase-admin
   ```

---

## 📁 Estructura del proyecto

```
functions/
├── index.ts
├── package.json
└── wsaa-soap.ts

storage:
  afip-certificates/
    usuario1/
      cert.pem
      key.pem
    usuario2/
      cert.pem
      key.pem
```

---

## 🧪 Paso 1: Código de la Cloud Function

### `functions/wsaa-soap.ts` – Cliente SOAP para WSAA

```ts
import { createClient } from 'soap';
import { get } from 'https';
import { promisify } from 'util';
import { tmpdir } from 'os';
import { join } from 'path';
import { writeFile, readFile, unlink } from 'fs/promises';

const WSDL_URL = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl'; // Homologación

export async function getTicketAcceso(certUrl: string, keyUrl: string): Promise<{ token: string, sign: string }> {
  const downloadFile = async (url: string): Promise<string> => {
    const tmpPath = join(tmpdir(), `afip-${Math.random().toString(36).substring(2)}.pem`);
    const file = await promisify(get)(url, async (res: any) => {
      await new Promise((resolve, reject) => {
        const dest = writeFile(tmpPath, res.body, (err) => {
          if (err) reject(err);
          else resolve(tmpPath);
        });
      });
    });
    return tmpPath;
  };

  const certPath = await downloadFile(certUrl);
  const keyPath = await downloadFile(keyUrl);

  const cert = await readFile(certPath);
  const key = await readFile(keyPath);

  // Eliminar archivos temporales
  await unlink(certPath);
  await unlink(keyPath);

  return new Promise((resolve, reject) => {
    createClient(WSDL_URL, {
      wsdl_options: {
        cert: cert,
        key: key,
        rejectUnauthorized: false
      }
    }, (err, client) => {
      if (err) return reject(err);

      const cms = `
        <loginTicketRequest version="1.0">
          <header>
            <uniqueId>${Math.floor(Date.now() / 1000)}</uniqueId>
            <generationTime>${new Date().toISOString()}</generationTime>
            <expirationTime>${new Date(Date.now() + 60 * 60).toISOString()}</expirationTime>
          </header>
          <service>wsfe</service>
        </loginTicketRequest>
      `;

      client.loginCms({ in0: cms }, (err: any, result: any) => {
        if (err) return reject(err);

        const taXml = result.loginCmsReturn;
        const tokenMatch = taXml.match(/<token>(.+)<\/token>/);
        const signMatch = taXml.match(/<sign>(.+)<\/sign>/);

        const token = tokenMatch ? tokenMatch[1] : null;
        const sign = signMatch ? signMatch[1] : null;

        if (!token || !sign) {
          return reject(new Error("No se pudieron extraer token o sign del TA"));
        }

        resolve({ token, sign });
      });
    });
  });
}
```

---

## 🧪 Paso 2: Cloud Function HTTP – `functions/index.ts`

```ts
import { onRequest } from "firebase-functions/v2/https";
import * as cors from "cors";
import { getTicketAcceso } from "./wsaa-soap";
import { getStorage } from "firebase-admin/storage";

const corsMiddleware = cors({ origin: true });
const storage = getStorage();

export const getAfipTA = onRequest(async (req, res) => {
  corsMiddleware(req, res, async () => {
    try {
      const { certName, keyName, userId } = req.body;

      if (!certName || !keyName || !userId) {
        return res.status(400).json({ error: "Faltan parámetros: certName, keyName o userId" });
      }

      // Generar URL de descarga desde Firebase Storage
      const certRef = storage.bucket().file(`afip-certificates/${userId}/${certName}`);
      const keyRef = storage.bucket().file(`afip-certificates/${userId}/${keyName}`);

      const [certUrl] = await certRef.getSignedUrl({ action: 'read', expires: '03-01-2500' });
      const [keyUrl] = await keyRef.getSignedUrl({ action: 'read', expires: '03-01-2500' });

      const ta = await getTicketAcceso(certUrl, keyUrl);
      res.json(ta);

    } catch (error: any) {
      console.error("Error obteniendo TA:", error.message);
      res.status(500).json({ error: error.message || "No se pudo obtener el Ticket de Acceso" });
    }
  });
});
```

---

## 📡 Paso 3: Llamar desde Angular

```ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AfipService {

  private readonly afipTAUrl = 'https://us-central1-tu-proyecto.cloudfunctions.net/getAfipTA';

  constructor(private http: HttpClient) {}

  getTicketAcceso(userId: string, certName: string, keyName: string): Observable<{ token: string, sign: string }> {
    return this.http.post<{ token: string, sign: string }>(this.afipTAUrl, {
      userId,
      certName,
      keyName
    });
  }
}
```

---

## ✅ Ejemplo de uso en componente

```ts
constructor(private afipService: AfipService) {}

obtenerTA() {
  const userId = 'usuario123';
  const certName = 'cert.pem';
  const keyName = 'key.pem';

  this.afipService.getTicketAcceso(userId, certName, keyName).subscribe({
    next: (ta) => {
      console.log('Token:', ta.token);
      console.log('Sign:', ta.sign);
    },
    error: (err) => {
      console.error('Error obteniendo TA:', err);
    }
  });
}
```

---

## 🧾 Resumen

| Característica | Descripción |
|----------------|-------------|
| ✅ Certificados dinámicos | Se indican por nombre y usuario |
| ✅ Almacenamiento | Firebase Storage |
| ✅ Seguridad | Archivos temporales se eliminan |
| ✅ Uso en Angular | Llamada POST con parámetros |
| ✅ Ambiente | Se puede cambiar a producción fácilmente |

---

## 📌 Recomendaciones finales

- **No expongas certificados ni claves privadas** en el frontend.
- Usa **tokens firmados** (signed URLs) para acceder a los archivos en Storage.
- Usa **Firebase Authentication** para validar que el usuario tenga permiso para acceder a sus certificados.
- En producción, usa el **WSDL oficial de AFIP**:
  ```
  https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl
  ```

---

¿Quieres que te genere un ejemplo completo del proyecto con interfaz en Angular para subir certificados y obtener el TA, o que te ayude a implementarlo en producción con autenticación y logs?

```ts

const fs = require('fs');
const path = require('path');
const forge = require('node-forge');
const axios = require('axios');
const xmlbuilder = require('xmlbuilder');

// Cargar certificado y clave privada
const certPath = path.join(__dirname, 'cert.crt');
const keyPath = path.join(__dirname, 'private.key');

const certPem = fs.readFileSync(certPath, 'utf8');
const keyPem = fs.readFileSync(keyPath, 'utf8');

// Datos del contribuyente
const CUIT = '20111111112'; // Reemplazar por tu CUIT
const CLAVE_FISCAL = 'miClaveFiscal123'; // Reemplazar por tu Clave Fiscal
const SERVICE = 'wsfev1'; // Servicio que querés usar

// Función para generar CMS
function generateCMS(service, key, cert) {
    const p7 = forge.pkcs7.createSignedData();
    p7.content = forge.util.createBuffer(`<KEY>${service}</KEY>`, 'utf8');

    p7.signers.push({
        key: forge.pki.privateKeyFromPem(key),
        certificate: forge.pki.certificateFromPem(cert),
        digestAlgorithm: forge.pki.oids.sha256,
        authenticatedAttributes: [{
            type: forge.pki.oids.contentType,
            value: forge.pki.oids.data
        }, {
            type: forge.pki.oids.messageDigest
        }]
    });

    p7.sign();

    const bytes = p7.toAsn1().toDer().getBytes();
    return Buffer.from(bytes, 'binary').toString('base64');
}

// URL del WSAA de HOMOLOGACIÓN
const WSAA_URL = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms ';

exports.getAfipTicket = async (req, res) => {
    try {
        // 1. Generar CMS
        const cms = generateCMS(SERVICE, keyPem, certPem);

        // 2. Construir XML del loginTicketRequest
        const xml = xmlbuilder.create('loginTicketRequest', { version: '1.0' })
            .att('version', '1.0')
            .ele('header')
                .ele('uniqueId', Math.floor(Date.now() / 1000))
                .up()
                .ele('generationTime', new Date().toISOString())
                .up()
                .ele('expirationTime', new Date(Date.now() + 600000).toISOString()) // 10 minutos
                .up()
            .up()
            .txt(cms)
        .end({ pretty: true });

        // 3. Hacer solicitud al WSAA
        const response = await axios.post(WSAA_URL, xml, {
            headers: {
                'Content-Type': 'application/soap+xml; charset=utf-8',
                'Authorization': `Basic ${Buffer.from(`${CUIT}:${CLAVE_FISCAL}`).toString('base64')}`
            },
            httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false }) // Solo en ambiente de homologación
        });

        // 4. Devolver el Ticket de Acceso
        res.status(200).send(response.data);

    } catch (error) {
        console.error('Error obteniendo el TA:', error.message);
        if (error.response) {
            console.error('Respuesta de AFIP:', error.response.data);
            res.status(error.response.status).send(error.response.data);
        } else {
            res.status(500).send({ error: error.message });
        }
    }
};
```