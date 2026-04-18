¡Perfecto! Vamos a armar un ejemplo completo y moderno con:

✅ **Angular 19** (en su versión más reciente, usando Standalone Components, Signals, etc.)  
✅ **Firebase Cloud Functions v4** (TypeScript, modular)  
✅ Todo listo para emitir facturas electrónicas a AFIP en modo **homologación**  
✅ Mínimo uso de recursos en Firebase  
✅ Arquitectura híbrida: cliente (PWA) hace armado y validación, CF solo firma y llama a AFIP  

---

## 📁 Estructura del proyecto

```
mi-pwa-afip/
├── angular/
│   ├── src/
│   │   ├── app/
│   │   │   ├── factura/
│   │   │   │   ├── factura.component.ts
│   │   │   │   ├── factura.component.html
│   │   │   │   └── factura.service.ts
│   │   │   ├── app.component.ts
│   │   │   └── app.config.ts
│   └── package.json
│
└── functions/
    ├── src/
    │   ├── afip-wsfe.service.ts
    │   ├── index.ts
    │   └── test-afip.ts
    ├── package.json
    └── firebase.json
```

---

## ✅ 1. Cloud Functions (v4) – Código final

### `functions/package.json`
```json
{
  "name": "functions",
  "scripts": {
    "build": "tsc",
    "serve": "npm run build && firebase emulators:start --only functions",
    "deploy": "firebase deploy --only functions"
  },
  "dependencies": {
    "firebase-admin": "^11.11.0",
    "firebase-functions": "^4.5.0",
    "soap": "^4.3.0",
    "node-forge": "^1.3.1"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "firebase-functions-test": "^3.0.0"
  }
}
```

### `functions/tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "commonjs",
    "outDir": "lib",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

---

### `functions/src/afip-wsfe.service.ts` (versión final optimizada)

```ts
import * as admin from 'firebase-admin';
import { createClient } from 'soap';
import * as forge from 'node-forge';

if (!admin.apps.length) admin.initializeApp();

const db = admin.firestore();

// Caché en memoria (por instancia de función)
const memoryCache = {
  ticket: null as TicketAcceso | null,
  wsfeClient: null as any,
  ticketExpiresAt: 0
};

interface TicketAcceso {
  token: string;
  sign: string;
  expirationTime: Date;
}

export class AfipWsfeService {
  private readonly WSDL_LOGIN_URL_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';
  private readonly WSDL_WSFE_URL_HOMO = 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL';

  constructor(
    private certUrl: string,
    private keyUrl: string
  ) {}

  private async getTicketAcceso(): Promise<TicketAcceso> {
    if (memoryCache.ticket && memoryCache.ticketExpiresAt > Date.now()) {
      return memoryCache.ticket;
    }

    const docRef = db.collection('afip-tickets').doc('wsfe');
    const snap = await docRef.get();

    if (snap.exists) {
      const data = snap.data();
      const expTime = data.expirationTime.toDate();
      if (expTime > new Date()) {
        const ticket = { token: data.token, sign: data.sign, expirationTime: expTime };
        this.updateCache(ticket, expTime);
        return ticket;
      }
    }

    const newTicket = await this.generarNuevoTicket();
    await docRef.set({
      token: newTicket.token,
      sign: newTicket.sign,
      expirationTime: admin.firestore.Timestamp.fromDate(newTicket.expirationTime)
    });

    this.updateCache(newTicket, newTicket.expirationTime);
    return newTicket;
  }

  private updateCache(ticket: TicketAcceso, exp: Date) {
    memoryCache.ticket = ticket;
    memoryCache.ticketExpiresAt = exp.getTime();
  }

  private async generarNuevoTicket(): Promise<TicketAcceso> {
    const [certPem, keyPem] = await Promise.all([
      this.leerArchivo(this.certUrl),
      this.leerArchivo(this.keyUrl)
    ]);

    return new Promise((resolve, reject) => {
      createClient(this.WSDL_LOGIN_URL_HOMO, {
        wsdl_options: { rejectUnauthorized: false }
      }, (err: any, client: any) => {
        if (err) return reject(err);

        const uniqueId = Math.floor(Date.now() / (12 * 3600000));
        const genTime = new Date(Date.now() - 60000).toISOString();
        const expTime = new Date(Date.now() + 12 * 3600000);

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<loginTicketRequest version="1.0">
  <header>
    <uniqueId>${uniqueId}</uniqueId>
    <generationTime>${genTime}</generationTime>
    <expirationTime>${expTime.toISOString()}</expirationTime>
  </header>
  <service>wsfe</service>
</loginTicketRequest>`.trim();

        let cert, key;
        try {
          cert = forge.pki.certificateFromPem(certPem);
          key = forge.pki.privateKeyFromPem(keyPem);
        } catch (e) {
          return reject(e);
        }

        const p7 = forge.pkcs7.createSignedData();
        p7.content = forge.util.createBuffer(xml, 'utf8');
        p7.addCertificate(cert);
        p7.addSigner({
          key, certificate: cert,
          digestAlgorithm: forge.pki.oids.sha256,
          authenticatedAttributes: [
            { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
            { type: forge.pki.oids.messageDigest },
            { type: forge.pki.oids.signingTime, value: this.getSigningTime() }
          ]
        });
        p7.sign({ detached: false });

        const der = forge.asn1.toDer(p7.toAsn1()).getBytes();
        const cms = forge.util.encode64(der);

        client.loginCms({ in0: cms }, (err: any, res: any) => {
          if (err) return reject(err);
          const taXml = res.loginCmsReturn;
          const token = taXml.match(/<token>(.*?)<\/token>/s)?.[1]?.trim();
          const sign = taXml.match(/<sign>(.*?)<\/sign>/s)?.[1]?.trim();
          if (!token || !sign) return reject(new Error('TA inválido'));
          resolve({ token, sign, expirationTime: expTime });
        });
      });
    });
  }

  private async getWsfeClient() {
    if (memoryCache.wsfeClient && memoryCache.ticketExpiresAt > Date.now()) {
      return memoryCache.wsfeClient;
    }

    const ta = await this.getTicketAcceso();
    return new Promise((resolve, reject) => {
      createClient(this.WSDL_WSFE_URL_HOMO, {}, (err: any, client: any) => {
        if (err) return reject(err);
        client.setSecurity(new client.AfipSecurity({
          Token: ta.token,
          Sign: ta.sign,
          Cuit: 20267565393 // CUIT de prueba
        }));
        memoryCache.wsfeClient = client;
        resolve(client);
      });
    });
  }

  async emitirFactura(req: any) {
    const client = await this.getWsfeClient();
    return new Promise((resolve, reject) => {
      client.FECAESolicitar({ FeCAEReq: req }, (err: any, result: any) => {
        if (err) return reject(err);
        const res = result.FECAESolicitarResult;
        if (res.Cabecera?.Resultado !== 'A') {
          return reject(new Error(`Rechazado: ${res.Observaciones?.Obs?.[0]?.Detalle}`));
        }
        resolve({
          cae: res.FeDetResp.FECAEDetResponse[0].CAE,
          vencimiento: res.FeDetResp.FECAEDetResponse[0].CAEFchVto
        });
      });
    });
  }

  private async leerArchivo(url: string) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error: ${res.status}`);
    return await res.text();
  }

  private getSigningTime() {
    const d = new Date();
    return `${d.getUTCFullYear()}${String(d.getUTCMonth()+1).padStart(2,'0')}${String(d.getUTCDate()).padStart(2,'0')}${String(d.getUTCHours()).padStart(2,'0')}${String(d.getUTCMinutes()).padStart(2,'0')}${String(d.getUTCSeconds()).padStart(2,'0')}Z`;
  }
}
```

---

### `functions/src/index.ts`

```ts
import * as functions from 'firebase-functions';
import { AfipWsfeService } from './afip-wsfe.service';

export const emitirFactura = functions.https.onCall(async (data, ctx) => {
  if (!ctx.auth) throw new functions.https.HttpsError('unauthenticated', '');

  const certUrl = functions.config().afip.certurl;
  const keyUrl = functions.config().afip.keyurl;

  const service = new AfipWsfeService(certUrl, keyUrl);
  return await service.emitirFactura(data.FeCAEReq);
});

export const testAfip = functions.https.onCall(async (_, ctx) => {
  if (!ctx.auth) throw new functions.https.HttpsError('unauthenticated', '');

  const certUrl = functions.config().afip.certurl;
  const keyUrl = functions.config().afip.keyurl;
  const service = new AfipWsfeService(certUrl, keyUrl);

  const req = {
    FeCAEReq: {
      FeCabReq: { Cuit: 20267565393, PtoVta: 1, CbteTipo: 1 },
      FeDetReq: {
        FECAEDetRequest: {
          Concepto: 1, DocTipo: 80, DocNro: 20111111113,
          CbteDesde: 1, CbteHasta: 1, CbteFch: '20250405',
          ImpTotal: 100, ImpNeto: 100, ImpTotConc: 0, ImpOpEx: 0, ImpIva: 0,
          MonId: 'PES', MonCotiz: 1
        }
      }
    }
  };

  return await service.emitirFactura(req);
});
```

---

## ✅ 2. Angular 19 – PWA que valida y arma la factura

### `angular/src/app/factura/factura.service.ts`

```ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface FacturaRequest {
  FeCAEReq: {
    FeCabReq: { Cuit: number; PtoVta: number; CbteTipo: number };
    FeDetReq: { FECAEDetRequest: any[] };
  };
}

@Injectable({ providedIn: 'root' })
export class FacturaService {
  private readonly CALLABLE_URL = 'https://us-central1-MI_PROYECTO.cloudfunctions.net/emitirFactura';

  constructor(private http: HttpClient) {}

  async emitir(factura: FacturaRequest): Promise<any> {
    const obs = this.http.post(this.CALLABLE_URL, { data: factura, timeout: 60000 });
    return firstValueFrom(obs);
  }
}
```

---

### `angular/src/app/factura/factura.component.ts`

```ts
import { Component } from '@angular/core';
import { FacturaService, FacturaRequest } from './factura.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-factura',
  template: `
    <div>
      <h2>.Emitir Factura Electrónica</h2>
      <button (click)="onEmitir()" [disabled]="loading">
        {{ loading ? 'Enviando...' : 'Emitir Factura' }}
      </button>
      <div *ngIf="resultado" class="success">
        <p>✅ CAE: {{ resultado.cae }}</p>
        <p>Vence: {{ resultado.vencimiento }}</p>
      </div>
    </div>
  `,
  imports: [NgIf]
})
export class FacturaComponent {
  loading = false;
  resultado: any = null;

  constructor(private facturaService: FacturaService) {}

  async onEmitir() {
    this.loading = true;
    try {
      const request = this.armarFactura();
      this.validar(request);

      const response = await this.facturaService.emitir(request);
      this.resultado = response;
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      this.loading = false;
    }
  }

  armarFactura(): FacturaRequest {
    const fecha = new Date().toISOString().split('T')[0].replace(/-/g, '');
    return {
      FeCAEReq: {
        FeCabReq: { Cuit: 20267565393, PtoVta: 1, CbteTipo: 1 },
        FeDetReq: {
          FECAEDetRequest: [{
            Concepto: 1, DocTipo: 80, DocNro: 20111111113,
            CbteDesde: 1, CbteHasta: 1, CbteFch: fecha,
            ImpTotal: 100, ImpNeto: 100, ImpTotConc: 0, ImpOpEx: 0, ImpIva: 0,
            MonId: 'PES', MonCotiz: 1
          }]
        }
      }
    };
  }

  validar(req: FacturaRequest) {
    const cab = req.FeCAEReq.FeCabReq;
    if (!cab.Cuit || cab.Cuit <= 0) throw new Error('Cuit inválido');
    if (cab.PtoVta < 1) throw new Error('PtoVta inválido');
  }
}
```

---

### `angular/src/app/app.config.ts`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient()
  ]
};
```

---

## ✅ 3. `firebase.json` (en la raíz)

```json
{
  "functions": {
    "source": "functions",
    "runtime": "nodejs18"
  },
  "emulators": {
    "functions": {
      "port": 5001
    }
  }
}
```

---

## ✅ 4. Despliegue

```bash
# 1. Subir certificados a Storage
firebase storage:upload afip-homo.crt certs/afip-homo.crt
firebase storage:upload afip-homo.key certs/afip-homo.key

# 2. Configurar URLs
firebase functions:config:set \
  afip.certurl="https://firebasestorage.googleapis.com/..." \
  afip.keyurl="https://firebasestorage.googleapis.com/..."

# 3. Desplegar
cd functions && npm run deploy
```

---

## ✅ Resultado

- ✅ PWA valida y arma factura
- ✅ Cloud Function solo firma y llama a AFIP
- ✅ Caché inteligente (memoria + Firestore)
- ✅ Costos mínimos en Firebase
- ✅ Seguro y escalable

---

¿Querés que te genere también el `Dockerfile` para pruebas locales o el `angular.json` completo?