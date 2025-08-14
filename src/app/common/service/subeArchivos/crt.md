Para saber la fecha de vencimiento (o validez) de un certificado SSL/TLS en formato `.crt` usando **TypeScript**, puedes utilizar las funciones proporcionadas por **Node.js** a través del módulo `crypto` y `fs` (sistema de archivos).

A continuación te muestro un ejemplo completo de cómo hacerlo:

---

### ✅ Paso 1: Instalar dependencias (no necesitas nada adicional si usas Node.js)

Este ejemplo funciona directamente en entornos Node.js (por ejemplo, con `ts-node` o compilado con `tsc`).

---

### 📁 Archivo: `checkCertExpiry.ts`

```ts
import * as fs from 'node:fs';
import * as crypto from 'node:crypto';

// Ruta del certificado .crt
const certPath = './tu-certificado.crt';

// Leer el certificado
const certData = fs.readFileSync(certPath);

// Cargar el certificado
const cert = crypto.createPublicKey(certData).asymmetricKeyDetails?.modulus;

if (!cert) {
  console.error('No se pudo leer el certificado.');
  process.exit(1);
}

// Usamos openssl o el módulo tls para obtener los detalles del certificado
// Pero una forma más directa es usar el objeto `X509Certificate` (disponible en Node.js >= v15.6.0)

import { X509Certificate } from 'node:crypto';

const x509 = new X509Certificate(certData);

console.log('Emisor:', x509.issuer);
console.log('Sujeto:', x509.subject);
console.log('Fecha de inicio:', x509.validFrom);
console.log('Fecha de vencimiento:', x509.validTo);
```

---

### 🧪 Salida esperada:

```
Emisor: CN=Let's Encrypt R3,O=Let's Encrypt,C=US
Sujeto: CN=ejemplo.com
Fecha de inicio: Jul 12 10:34:56 2024 GMT
Fecha de vencimiento: Oct 10 10:34:55 2024 GMT
```

---

### 🛠️ Requisitos

- Node.js v15.6.0 o superior (para usar `X509Certificate`)
- TypeScript configurado con `"types": ["node"]` en tu `tsconfig.json`
- Puedes ejecutar el script con `ts-node checkCertExpiry.ts` o compilarlo con `tsc` y ejecutar el `.js` resultante.

---

### 📌 Bonus: Verificar si ya venció

Puedes agregar una lógica simple:

```ts
const now = new Date();
const expires = new Date(x509.validTo);

if (expires < now) {
  console.warn('⚠️ El certificado ya ha vencido.');
} else {
  console.log(`✅ El certificado es válido hasta: ${expires}`);
}
```

---

¿Necesitas también hacer esto desde una API o en una aplicación web? Puedo ayudarte a integrarlo.