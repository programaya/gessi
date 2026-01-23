Claro, a continuación te presento cómo puedes **adaptar tu código TypeScript para que funcione como una Google Cloud Function (2ª generación)** en Node.js, y cómo integrarlo en un proyecto Angular 19, específicamente dentro del directorio `functions`.

---

### ✅ **Objetivo:**

Convertir tu lógica de cliente AFIP en una **Cloud Function HTTP** que pueda ser invocada desde tu aplicación Angular.

---

## 🔧 **Pasos para Adaptar tu Código a una Cloud Function**

### 1. **Estructura del Directorio `functions`**

Dentro de tu proyecto Angular:

```
your-angular-project/
├── functions/
│   ├── src/
│   │   ├── index.ts         <-- Punto de entrada de la Cloud Function
│   │   └── afip-client.ts   <-- Tu cliente AFIP (sin cambios)
│   ├── package.json
│   └── tsconfig.json
├── src/
│   └── app/
└── angular.json
```

---

### 2. **`index.ts` – Cloud Function Entry Point**

Aquí envolvemos tu lógica en una función HTTP.

```typescript
// functions/src/index.ts
import { onRequest } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";
import { createAfipClient, FacturaElectronica, AfipCredentials } from "./afip-client";

// Interfaz para la solicitud
interface AfipRequest {
  credentials: AfipCredentials;
  demo?: boolean;
  factura: FacturaElectronica;
}

// Cloud Function HTTP
export const facturacionAfip = onRequest(
  { cors: true }, // Habilita CORS para llamadas desde Angular
  async (req, res) => {
    try {
      const { credentials, demo = false, factura } = req.body as AfipRequest;

      if (!credentials || !factura) {
        res.status(400).send({ error: "Faltan credenciales o datos de factura." });
        return;
      }

      const afip = await createAfipClient(credentials, demo);
      const resultado = await afip.crearFactura(factura);

      res.status(200).send(resultado);
    } catch (error: any) {
      logger.error("Error en Cloud Function:", error);
      res.status(500).send({ error: "Error interno del servidor", message: error.message });
    }
  }
);
```

---

### 3. **`afip-client.ts`**

Tu archivo original **sin cambios**. Asegúrate de que esté en `functions/src/`.

---

### 4. **`package.json` (Cloud Functions)**

```json
{
  "name": "functions",
  "scripts": {
    "build": "tsc",
    "serve": "npm run build && firebase emulators:start --only functions",
    "shell": "npm run build && firebase functions:shell",
    "start": "npm run shell",
    "deploy": "firebase deploy --only functions",
    "logs": "firebase functions:log"
  },
  "engines": {
    "node": "18"
  },
  "main": "lib/index.js",
  "dependencies": {
    "firebase-admin": "^11.8.0",
    "firebase-functions": "^4.3.0",
    "soap": "^1.0.0"
  },
  "devDependencies": {
    "typescript": "^4.9.0",
    "@types/node": "^18.0.0"
  },
  "private": true
}
```

---

### 5. **`tsconfig.json` (Cloud Functions)**

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "outDir": "lib",
    "sourceMap": true,
    "strict": true,
    "target": "es2017"
  },
  "compileOnSave": true,
  "include": [
    "src"
  ]
}
```

---

### 6. **`firebase.json` (en la raíz del proyecto)**

Si usas Firebase:

```json
{
  "functions": [
    {
      "source": "functions",
      "codebase": "default",
      "ignore": [
        "node_modules",
        ".git",
        "firebase-debug.log",
        "firebase-debug.*.log"
      ],
      "predeploy": [
        "npm --prefix \"$RESOURCE_DIR\" run build"
      ]
    }
  ]
}
```

---

## 🚀 **Cómo Usar desde Angular**

### 1. **Obtener la URL de la Cloud Function**

Después del despliegue, obtén la URL desde Firebase Console o CLI:

```
https://us-central1-<PROJECT_ID>.cloudfunctions.net/facturacionAfip
```

### 2. **Llamar desde un Servicio Angular**

```typescript
// src/app/services/afip.service.ts
import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { FacturaElectronica, AfipCredentials, AfipResponse } from "../../functions/src/afip-client"; // Ajusta la ruta

@Injectable({
  providedIn: "root"
})
export class AfipService {
  private cloudFunctionUrl = "https://us-central1-<PROJECT_ID>.cloudfunctions.net/facturacionAfip";

  constructor(private http: HttpClient) {}

  enviarFactura(credentials: AfipCredentials, factura: FacturaElectronica, demo = false): Observable<AfipResponse> {
    const body = { credentials, factura, demo };
    return this.http.post<AfipResponse>(this.cloudFunctionUrl, body);
  }
}
```

---

## 🧪 **Ejemplo de Uso en un Componente**

```typescript
// src/app/app.component.ts
import { Component } from "@angular/core";
import { AfipService } from "./services/afip.service";
import { FacturaElectronica, AfipCredentials } from "../../functions/src/afip-client";

@Component({
  selector: "app-root",
  template: `<button (click)="emitirFactura()">Emitir Factura</button>`
})
export class AppComponent {
  constructor(private afipService: AfipService) {}

  emitirFactura() {
    const credentials: AfipCredentials = {
      certUrl: "https://example.com/cert.crt",
      keyUrl: "https://example.com/key.key",
      cuit: 20123456789,
      puntoVenta: 1
    };

    const factura: FacturaElectronica = {
      tipoComprobante: 6,
      puntoVenta: 1,
      concepto: 1,
      tipoDocumento: 96,
      nroDocumento: 12345678,
      cbteDesde: 1,
      cbteHasta: 1,
      impTotal: 1210.0,
      impTotConc: 0,
      impNeto: 1000.0,
      impOpEx: 0,
      impIVA: 210.0,
      impTrib: 0,
      monId: "PES",
      monCotiz: 1,
      iva: [{ id: 5, baseImp: 1000.0, importe: 210.0 }]
    };

    this.afipService.enviarFactura(credentials, factura, true).subscribe({
      next: (response) => console.log("Factura emitida:", response),
      error: (error) => console.error("Error:", error)
    });
  }
}
```

---

## ✅ **Resumen**

- ✅ Tu lógica AFIP está en `functions/src/afip-client.ts`.
- ✅ La Cloud Function está en `functions/src/index.ts`.
- ✅ Angular llama a la función mediante `HttpClient`.
- ✅ Despliegue con `firebase deploy --only functions`.

¿Quieres que te ayude a crear un `README.md` o automatizar el despliegue con un script?