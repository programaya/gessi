¡Perfecto! Vamos a **cerrar el círculo** y armar una solución **completa, eficiente y económica** para emitir **facturas electrónicas a AFIP usando Firebase**, priorizando:

✅ **Minimizar costos en Firebase**  
✅ **Evitar lecturas/escrituras innecesarias**  
✅ **Reutilizar conexiones y recursos**  
✅ **Usar caché inteligente (memoria + Firestore solo cuando es necesario)**  
✅ **Archivos `.crt` y `.key` en Storage, leídos solo cuando es imprescindible**

---

## ✅ Arquitectura propuesta

| Componente | Estrategia |
|----------|-----------|
| 🔐 Certificados | Leer solo al generar nuevo TA (caché en memoria no aplica por seguridad) |
| 🎟️ Ticket de Acceso (TA) | Caché: memoria + Firestore (1 doc) |
| 🧾 WSFE (Factura) | `soap` client reutilizable, evitando recrearlo cada vez |
| ☁️ Cloud Functions | Stateless, pero eficiente |
| 💾 Firestore | Solo 1 lectura por TA válido (no por cada factura) |
| 📦 Storage | Solo 1 lectura por certificado por TA (no por cada factura) |

---

## ✅ 1. Clase principal: `AfipWsfeService`

```ts
// afip-wsfe.service.ts

import * as admin from "firebase-admin";
import { createClient } from "soap";
import * as forge from "node-forge";
import { ArcaError } from "./ArcaError";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

// Caché en memoria (vive mientras viva la instancia de la función)
const memoryCache = {
  ticket: null as TicketAcceso | null,
  wsfeClient: null as any, // Cliente SOAP reutilizable
  lastCertUrls: { certUrl: "", keyUrl: "" }, // Para detectar cambios
  ticketExpiresAt: 0
};

interface TicketAcceso {
  token: string;
  sign: string;
  expirationTime: Date;
}

interface WsfeInvoiceRequest {
  cuit: number;
  puntoVenta: number;
  tipoComprobante: number;
  numeroComprobante: number;
  importeTotal: number;
  fecha: string; // AAAAMMDD
  // ... otros campos según requerimientos de FECAESolicitar
}

export class AfipWsfeService {
  private readonly WSDL_LOGIN_URL_HOMO = "https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl";
  private readonly WSDL_LOGIN_URL_PROD = "https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl";
  private readonly WSDL_WSFE_URL_HOMO = "https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL";
  private readonly WSDL_WSFE_URL_PROD = "https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL";

  constructor(
    private certUrl: string,
    private keyUrl: string,
    private demo: boolean = true
  ) {}

  /**
   * Obtiene un TA válido (caché → Firestore → generar nuevo)
   */
  private async getTicketAcceso(): Promise<TicketAcceso> {
    const cacheKey = "wsfe";

    // 1. ✅ Caché en memoria (gratis, rápido)
    if (memoryCache.ticket && memoryCache.ticketExpiresAt > Date.now()) {
      console.log("✅ TA desde caché en memoria");
      return memoryCache.ticket;
    }

    // 2. 🔍 Firestore (1 lectura por TA válido)
    const docRef = db.collection("afip-tickets").doc(cacheKey);
    const snapshot = await docRef.get();

    if (snapshot.exists) {
      const data = snapshot.data();
      const expirationTime = data.expirationTime.toDate();

      if (expirationTime > new Date()) {
        const ticket: TicketAcceso = {
          token: data.token,
          sign: data.sign,
          expirationTime
        };

        this.updateMemoryCache(ticket, docRef);
        console.log("✅ TA desde Firestore");
        return ticket;
      } else {
        console.log("🗑️ TA expirado en Firestore");
      }
    }

    // 3. 🛠️ Generar nuevo TA
    const newTicket = await this.generarNuevoTicket();
    await docRef.set({
      token: newTicket.token,
      sign: newTicket.sign,
      expirationTime: admin.firestore.Timestamp.fromDate(newTicket.expirationTime),
      uniqueId: Math.floor(Date.now() / (12 * 3600000)),
      createdAt: admin.firestore.Timestamp.now()
    });

    this.updateMemoryCache(newTicket, docRef);
    console.log("🆕 Nuevo TA generado y guardado");
    return newTicket;
  }

  /**
   * Actualiza caché en memoria
   */
  private updateMemoryCache(ticket: TicketAcceso, docRef: FirebaseFirestore.DocumentReference) {
    memoryCache.ticket = ticket;
    memoryCache.ticketExpiresAt = ticket.expirationTime.getTime();
    memoryCache.lastCertUrls = { certUrl: this.certUrl, keyUrl: this.keyUrl };
  }

  /**
   * Genera nuevo TA (como antes, pero más limpio)
   */
  private async generarNuevoTicket(): Promise<TicketAcceso> {
    const certPem = await this.leerArchivo(this.certUrl);
    const keyPem = await this.leerArchivo(this.keyUrl);

    return new Promise<TicketAcceso>((resolve, reject) => {
      const wsdlUrl = this.demo ? this.WSDL_LOGIN_URL_HOMO : this.WSDL_LOGIN_URL_PROD;

      createClient(wsdlUrl, {
        wsdl_options: { rejectUnauthorized: false }
      }, async (err: any, client: any) => {
        if (err) return reject(new ArcaError("Error SOAP", "SOAP_ERR", err.message, err));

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
          return reject(new ArcaError("Error cert", "CERT_ERR", this.getErrMsg(e), e));
        }

        const p7 = forge.pkcs7.createSignedData();
        p7.content = forge.util.createBuffer(xml, "utf8");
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
          if (err) return reject(new ArcaError("loginCms falló", "LOGIN_CMS_ERR", err.message, err));

          const taXml = res.loginCmsReturn;
          const token = taXml.match(/<token>(.*?)<\/token>/s)?.[1]?.trim();
          const sign = taXml.match(/<sign>(.*?)<\/sign>/s)?.[1]?.trim();

          if (!token || !sign) {
            return reject(new ArcaError("TA inválido", "INVALID_TA", taXml?.substr(0, 500)));
          }

          resolve({ token, sign, expirationTime: expTime });
        });
      });
    });
  }

  /**
   * Obtiene cliente SOAP de WSFE (reutilizable)
   */
  private async getWsfeClient(): Promise<any> {
    // Reutilizar si ya está creado y TA sigue válido
    if (memoryCache.wsfeClient && memoryCache.ticketExpiresAt > Date.now()) {
      return memoryCache.wsfeClient;
    }

    const ta = await this.getTicketAcceso();
    const wsdlUrl = this.demo ? this.WSDL_WSFE_URL_HOMO : this.WSDL_WSFE_URL_PROD;

    return new Promise((resolve, reject) => {
      createClient(wsdlUrl, {}, (err: any, client: any) => {
        if (err) return reject(new ArcaError("Error WSFE client", "WSFE_CLIENT_ERR", err.message, err));

        // ⚙️ Configurar header de autenticación
        client.setSecurity(new client.AfipSecurity({
          Token: ta.token,
          Sign: ta.sign,
          Cuit: Number(this.getCuitFromCert(await this.leerArchivo(this.certUrl)))
        }));

        memoryCache.wsfeClient = client;
        resolve(client);
      });
    });
  }

  /**
   * Emite una factura electrónica
   */
  async emitirFactura(request: WsfeInvoiceRequest): Promise<any> {
    const client = await this.getWsfeClient();

    const params = {
      FeCAEReq: {
        FeCabReq: {
          Cuit: request.cuit,
          PtoVta: request.puntoVenta,
          CbteTipo: request.tipoComprobante
        },
        FeDetReq: {
          FECAEDetRequest: {
            Concepto: 1, // Producto
            DocTipo: 80, // CUIT
            DocNro: request.cuit,
            CbteDesde: request.numeroComprobante,
            CbteHasta: request.numeroComprobante,
            CbteFch: request.fecha,
            ImpTotal: request.importeTotal,
            ImpTotConc: 0,
            ImpNeto: request.importeTotal,
            ImpOpEx: 0,
            ImpIva: 0,
            MonId: "PES",
            MonCotiz: 1
          }
        }
      }
    };

    return new Promise((resolve, reject) => {
      client.FECAESolicitar(params, (err: any, result: any) => {
        if (err) {
          return reject(new ArcaError("Error en FECAESolicitar", "WSFE_ERROR", err.message, err));
        }

        const response = result.FECAESolicitarResult;
        if (response.Cabejera?.Resultado !== "A") {
          const obs = response.Observaciones?.Obs || [];
          return reject(new ArcaError(
            `AFIP rechazó la factura: ${obs.map((o: any) => o?.Detalle).join(", ")}`,
            "WSFE_REJECTED",
            JSON.stringify(response)
          ));
        }

        resolve({
          cae: response.FeDetResp.FECAEDetResponse[0].CAE,
          caeFechaVto: response.FeDetResp.FECAEDetResponse[0].CAEFchVto,
          numeroComprobante: request.numeroComprobante
        });
      });
    });
  }

  // --- Helpers ---

  private async leerArchivo(url: string): Promise<string> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error leyendo ${url}: ${res.status}`);
    return await res.text();
  }

  private getErrMsg(err: any): string {
    return err?.message || err?.toString() || "Unknown error";
  }

  private getSigningTime(): string {
    const d = new Date();
    return `${d.getUTCFullYear()}${String(d.getUTCMonth()+1).padStart(2,"0")}${String(d.getUTCDate()).padStart(2,"0")}${String(d.getUTCHours()).padStart(2,"0")}${String(d.getUTCMinutes()).padStart(2,"0")}${String(d.getUTCSeconds()).padStart(2,"0")}Z`;
  }

  private getCuitFromCert(certPem: string): string {
    const cert = forge.pki.certificateFromPem(certPem);
    const subj = cert.subject.attributes.find((a: any) => a.shortName === "serialNumber");
    return subj?.value?.replace("CUIT ", "") || "";
  }
}
```

---

## ✅ 2. Cloud Function (Ejemplo)

```ts
// functions/src/index.ts

import * as functions from "firebase-functions";
import { AfipWsfeService } from "./afip-wsfe.service";

export const emitirFacturaElectronica = functions.https.onCall(async (data, context) => {
  // ✅ Autenticación (opcional)
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Requiere autenticación");
  }

  const { certUrl, keyUrl, demo } = functions.config().afip || {};
  const service = new AfipWsfeService(certUrl, keyUrl, demo);

  try {
    const resultado = await service.emitirFactura({
      cuit: 20301020103,
      puntoVenta: 1,
      tipoComprobante: 1,
      numeroComprobante: 1001,
      importeTotal: 1000,
      fecha: "20250405"
    });

    return { success: true, ...resultado };
  } catch (error: any) {
    console.error("Error en factura:", error);
    throw new functions.https.HttpsError("internal", error.message || "Error desconocido");
  }
});
```

---

## ✅ 3. `firebase.json` (evitar timeouts)

```json
{
  "functions": {
    "timeout": "540s",
    "minInstances": 0,
    "maxInstances": 3,
    "memory": "512MB"
  }
}
```

> ⚠️ `minInstances: 0` → ahorra dinero si no hay tráfico  
> `timeout: 9min` → necesario para SOAP + red lenta de AFIP

---

## ✅ 4. Reglas de Firestore (seguridad)

```firestore.rules
rules_version = "2";
service cloud.firestore {
  match /databases/{database}/documents {
    match /afip-tickets/{docId} {
      allow read, write: if request.auth != null && request.auth.token.admin == true;
    }
  }
}
```

> Solo tus funciones (con auth de admin) pueden acceder.

---

## ✅ 5. Optimización de costos

| Recurso | Costo estimado (1000 facturas/mes) |
|--------|-------------------------------|
| 🔹 Cloud Functions | ~$0.10 (gratis dentro del nivel gratuito) |
| 🔹 Firestore | 1 lectura + 1 escritura por TA → ~30 lecturas/mes → **gratis** |
| 🔹 Storage | 2 lecturas por TA (crt + key) → ~60 lecturas/mes → **gratis** |
| 🔹 Salida de red | Mínima (pocos KB por llamada) |

🟢 **Total: prácticamente $0 por volumen bajo-medio**

---

## ✅ Conclusión

Con este diseño:

- ✅ **No se leen certificados en cada factura**, solo al generar TA.
- ✅ **No se llama a AFIP para TA en cada factura**, solo si expiró.
- ✅ **Cliente SOAP reutilizado** en la misma instancia.
- ✅ **Caché en memoria + Firestore solo como respaldo**.
- ✅ **Escalable y económico** en Firebase.

---

¿Querés que te genere un script de despliegue o un ejemplo de prueba con datos de homologación?