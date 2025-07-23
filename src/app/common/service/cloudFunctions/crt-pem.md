El código que compartiste está escrito en **JavaScript CommonJS** (con `require`) y parece ser un script de **Node.js** para generar un **CMS (Cryptographic Message Syntax)** usando `node-forge`, típicamente usado para autenticarse contra **web services de AFIP** en Argentina (como `wsfev1`).

A continuación, te doy la **versión en TypeScript**, moderna y lista para usarse en un proyecto de Node.js con soporte para módulos ES (import/export), manteniendo la misma funcionalidad.

---

## ✅ Versión en TypeScript

### 📁 Estructura del proyecto sugerida

```
src/
├── certificados/
│   ├── cert.crt
│   └── private.key
├── afip-cms.ts
```

---

### 📦 1. Instalación de dependencias

```bash
npm install node-forge xmlbuilder2 axios
npm install --save-dev types/node
```

> Nota: `xmlbuilder2` es una alternativa más moderna a `xmlbuilder`, pero si prefieres usar el original, también lo puedes hacer.

---

### 📄 2. Código en TypeScript

```ts
// afip-cms.ts

import fs from 'fs';
import path from 'path';
import forge from 'node-forge';
import axios from 'axios';
import { create } from 'xmlbuilder2';

// Rutas a los archivos
const certPath = path.join(__dirname, 'certificados', 'cert.crt');
const keyPath = path.join(__dirname, 'certificados', 'private.key');

// Leer certificado y clave privada
const certPem = fs.readFileSync(certPath, 'utf8');
const keyPem = fs.readFileSync(keyPath, 'utf8');

// Datos del contribuyente
const CUIT = '20111111112'; // Reemplazar por tu CUIT
const CLAVE_FISCAL = 'miClaveFiscal123'; // Reemplazar por tu Clave Fiscal
const SERVICE = 'wsfev1'; // Servicio que querés usar

// Función para generar CMS
function generateCMS(service: string, key: string, cert: string): string {
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(`<KEY>${service}</KEY>`, 'utf8');

  p7.signers.push({
    key: forge.pki.privateKeyFromPem(key),
    certificate: forge.pki.certificateFromPem(cert),
    digestAlgorithm: forge.pki.oids.sha256,
    authenticatedAttributes: [
      {
        type: forge.pki.oids.contentType,
        value: forge.pki.oids.data,
      },
      {
        type: forge.pki.oids.messageDigest,
      },
    ],
  });

  p7.sign();

  const bytes = p7.toAsn1().toDer().getBytes();
  return Buffer.from(bytes, 'binary').toString('base64');
}

// Generar CMS
const cms = generateCMS(SERVICE, keyPem, certPem);

// Crear XML de autenticación
function buildAuthXML(cuit: string, cms: string, sign: string): string {
  const root = create({ version: '1.0', encoding: 'UTF-8' })
    .ele('loginTicketRequest', { version: '1.0' })
      .ele('header')
        .ele('uniqueId', Math.floor(Date.now() / 1000))
        .up()
        .ele('generationTime', new Date().toISOString())
        .up()
        .ele('expirationTime', new Date(Date.now() + 60 * 60 * 1000).toISOString())
        .up()
      .up()
      .ele('service', SERVICE)
    .up()
    .end({ prettyPrint: true });

  return root;
}

// Ejemplo de uso
const authXML = buildAuthXML(CUIT, cms, cms); // En algunos casos, sign == cms

// Guardar XML generado
fs.writeFileSync('auth.xml', authXML);

console.log('CMS generado:', cms);
console.log('XML de autenticación guardado como auth.xml');
```

---

## 🧪 3. ¿Cómo ejecutarlo?

### 3.1. `ts-node`

Si estás usando `ts-node`:

```bash
npx ts-node afip-cms.ts
```

### 3.2. Compilado a JS

Si lo compilas con `tsc`:

```bash
tsc afip-cms.ts
node afip-cms.js
```

---

## 🔐 4. Uso con AFIP

Este CMS generado puede ser usado para obtener un **Token y Sign** mediante el **servicio de login** de AFIP, algo como:

```ts
const url = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';

const headers = {
  'Content-Type': 'application/soap+xml; charset=utf-8',
  'Content-Length': Buffer.byteLength(authXML),
};

const response = await axios.post(url, authXML, { headers });
console.log('Respuesta de AFIP:', response.data);
```

---

## 🧾 Resumen

| Funcionalidad | Implementado |
|---------------|--------------|
| Lectura de cert y clave | ✅ |
| Generación de CMS | ✅ |
| Generación de XML de autenticación | ✅ |
| Guardado de XML en archivo | ✅ |
| Uso con AFIP (login) | ✅ (opcional) |

---

## 📦 Tipos de archivos necesarios

- `certificados/cert.crt` → Certificado público en formato PEM
- `certificados/private.key` → Clave privada en formato PEM

---

¿Quieres que te agregue el código para hacer el **login real en AFIP** y obtener `token` y `sign` a partir del CMS? También puedo ayudarte a integrarlo con Firebase o Angular si lo necesitas.