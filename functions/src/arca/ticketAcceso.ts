// functions/src/afip/index.ts

import { createClient } from 'soap';
import * as admin from 'firebase-admin';
import * as forge from 'node-forge';

import { ArcaCredentials, FacturaElectronica, ArcaResponse, TicketAcceso } from './modelos';
import { ArcaError } from './errores';

// Uso de firestore y storage
// if (!admin.apps.length){
//   console.log("no longitud")
admin.initializeApp();
// }else {
//   console.log("longitud", admin.apps.length)
  //admin.app();
// } 

const db = admin.firestore();
// const storage = admin.storage().bucket();

// Caché en memoria por CUIT (por instancia de función)
const memoryCache = {
  tickets: new Map<string, { ticket: TicketAcceso; expiresAt: number }>(),
  clients: new Map<string, any>()
};


// Servicios internos (puedes separarlos después)
export class TicketAccesoService {
  private readonly WSDL_LOGIN_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';
  private readonly WSDL_LOGIN_PROD = 'https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl';

  private readonly credenciales: ArcaCredentials;
  private readonly _demo: boolean;

  constructor(
      private credentials: ArcaCredentials, 
      private esDemo: boolean = false
      )
       {
        this.credenciales = this.credentials;
        this._demo = this.esDemo;

  }

  private get cuit(): number {
    return this.credenciales.cuit;
  }

  private get wsdlLoginUrl(): string {
    return this.demo ? this.WSDL_LOGIN_HOMO : this.WSDL_LOGIN_PROD;
  }

  private get certUrl(): string {
    return this.credenciales.certUrl;
  }

  private get keyUrl(): string {
    return this.credenciales.keyUrl;
  }

  private get pathCuenta(): string {
    return this.credenciales.pathCuenta;
  }

  // private get coleccion(): string {
  //   return this.demo ? this.COLECCION_HOMO : this.COLECCION_PROD;
  // }

  private get demo(): boolean {
    return this._demo;
  }

 

  /**
   * Obtiene el ticket de acceso: primero desde memoria, luego desde Firestore, y si no, genera uno nuevo.
   */
  async obtener(): Promise<TicketAcceso> {

    console.log("📩 VERIFICA CACHE ")
    // 1. Verificar en caché en memoria
    const memCached = memoryCache.tickets.get(this.cuit.toString());
    if (memCached && memCached.expiresAt > Date.now()) {
      return memCached.ticket;
    }

    console.log("📩 COLECCION FIRESTORE ", this.pathCuenta + 'arca-tickets')
    // 2. Verificar en Firestore
    const docRef = db.collection(this.pathCuenta + 'arca-tickets').doc(this.cuit.toString());
    const snap = await docRef.get();

    if (snap.exists) {
      console.log("📩 DATO EXISTE ")
      const data = snap.data();
      const expTime = data?.expirationTime.toDate();

      if (expTime > new Date()) {
        console.log("time", expTime, new Date())
        const ticket: TicketAcceso = {
          token: data?.token,
          sign: data?.sign,
          expirationTime: expTime
        };

        console.log("antes de cache")
        // Actualizar caché en memoria
        memoryCache.tickets.set(this.cuit.toString(), {
          ticket,
          expiresAt: expTime.getTime()
        });

        console.log("despues de cache", ticket)

        return ticket;

      } else {
        console.log("📩 DATO NO EXISTE ")
    //     // Borrar ticket expirado
    //     await docRef.delete();
      }
    }

    console.log("📩 GENERAR NUEVO TICKET ")
    // 3. Generar nuevo ticket
    const newTicket = await this.generarNuevoTicket();

    console.log("📩 guarda firestore")
    // 4. Guardar en Firestore
    await docRef.set({
      token: newTicket.token,
      sign: newTicket.sign,
      expirationTime: new Date(newTicket.expirationTime)
      //expirationTime: admin.firestore.Timestamp.fromDate(newTicket.expirationTime) 

    });

    console.log("📩 guarda memoria")
    // 5. Guardar en caché en memoria
    memoryCache.tickets.set(this.cuit.toString(), {
      ticket: newTicket,
      expiresAt: newTicket.expirationTime.getTime()
    });

    return newTicket;
  }

  /**
   * Genera un nuevo ticket de acceso firmando el CMS con el certificado y clave privada.
   */
  private async generarNuevoTicket(): Promise<TicketAcceso> {
    const [certPem, keyPem] = await Promise.all([
      this.leerArchivo(this.certUrl),
      this.leerArchivo(this.keyUrl)
    ]);

    console.log("se ha ledido archivos")

    return new Promise<TicketAcceso>((resolve, reject) => {
      console.log("antes de createClient")
      createClient(this.wsdlLoginUrl, {
        wsdl_options: { rejectUnauthorized: false }
      }, (err: any, client: any) => {
        if (err) return reject(new Error(`Error al crear cliente SOAP: ${err.message}`));

        const uniqueId = Math.floor(Date.now() / (12 * 3600000));
        const genTime = new Date(Date.now() - 60000).toISOString();
        const expTime = new Date(Date.now() + 12 * 3600000); // 12 horas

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
          return reject(new Error('Error al procesar certificado o clave: ' + (e instanceof Error ? e.message : String(e))));
        }

        const p7 = forge.pkcs7.createSignedData();
        p7.content = forge.util.createBuffer(xml, 'utf8');
        p7.addCertificate(cert);
        p7.addSigner({
          key,
          certificate: cert,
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
          if (err) return reject(new Error(`Error en loginCms: ${err.message}`));
          const taXml = res.loginCmsReturn;
          const token = taXml.match(/<token>(.*?)<\/token>/s)?.[1]?.trim();
          const sign = taXml.match(/<sign>(.*?)<\/sign>/s)?.[1]?.trim();
          if (!token || !sign) return reject(new Error('Respuesta de TA inválida: no se encontraron token o sign'));
          resolve({ token, sign, expirationTime: expTime });
        });
      });
    });
  }

  /**
   * Lee un archivo desde una URL pública (certificado o clave)
   */
  private async leerArchivo(url: string): Promise<string> {
    console.log('📥 Leyendo archivo:', url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error al leer archivo ${url}: ${res.status} ${res.statusText}`);
    return await res.text();
  }

  /**
   * Genera el SigningTime para el CMS (formato ASN.1 UTCTime)
   */
  private getSigningTime() {
    const d = new Date();
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}${String(d.getUTCSeconds()).padStart(2, '0')}Z`;
  }

  // ----------------------------------------------
//   async obtener(): Promise<TicketAcceso> {
//     const certPem = await this.leer(this.credentials.certUrl);
//     const keyPem = await this.leer(this.credentials.keyUrl);

//     return new Promise((resolve, reject) => {
//       const url = this.demo ? this.WSDL_LOGIN_HOMO : this.WSDL_LOGIN_PROD;
//       createClient(url, { wsdl_options: { rejectUnauthorized: false } }, (err: any, client: any) => {
//         if (err) return reject(new ArcaError('No se pudo conectar con WSAA.', 'SOAP_CLIENT_ERROR', '', err));

//         const exp = new Date(Date.now() + 12 * 3600000);
//         const xml = `<?xml version="1.0"?>
// <loginTicketRequest version="1.0">
//   <header>
//     <uniqueId>${Math.floor(Date.now()/1000)}</uniqueId>
//     <generationTime>${new Date(Date.now()-60000).toISOString()}</generationTime>
//     <expirationTime>${exp.toISOString()}</expirationTime>
//   </header>
//   <service>wsfe</service>
// </loginTicketRequest>`.trim();

//         try {
//           const cert = (global as any).forge.pki.certificateFromPem(certPem);
//           const key = (global as any).forge.pki.privateKeyFromPem(keyPem);
//           const p7 = (global as any).forge.pkcs7.createSignedData();
//           p7.content = (global as any).forge.util.createBuffer(xml, 'utf8');
//           p7.addCertificate(cert);
//           p7.addSigner({
//             key, certificate: cert,
//             digestAlgorithm: (global as any).forge.pki.oids.sha256,
//             authenticatedAttributes: [
//               { type: (global as any).forge.pki.oids.contentType, value: (global as any).forge.pki.oids.data },
//               { type: (global as any).forge.pki.oids.messageDigest },
//               { type: (global as any).forge.pki.oids.signingTime, value: this.getSigningTime() }
//             ]
//           });
//           p7.sign({ detached: false });
//           const der = (global as any).forge.asn1.toDer(p7.toAsn1()).getBytes();
//           const cms = (global as any).forge.util.encode64(der);

//           client.loginCms({ in0: cms }, (err: any, res: any) => {
//             if (err) return reject(new ArcaError('Error en loginCms', 'LOGIN_CMS_ERROR', '', err));
//             const ta = res.loginCmsReturn;
//             const token = ta.match(/<token>(.*?)<\/token>/s)?.[1]?.trim();
//             const sign = ta.match(/<sign>(.*?)<\/sign>/s)?.[1]?.trim();
//             if (!token || !sign) return reject(new ArcaError('TA inválido', 'INVALID_TA', ta, null));
//             resolve({ token, sign, expirationTime: exp });
//           });
//         } catch (e) {
//           reject(new ArcaError('Error al firmar', 'SIGN_ERROR', '', e));
//         }
//       });
//     });
//   }

  // ---------------------------------------------------
  // private async leer(url: string): Promise<string> {
  //   const res = await fetch(url);
  //   if (!res.ok) throw new Error(`HTTP ${res.status}`);
  //   return await res.text();
  // }

  // private getSigningTime() {
  //   const d = new Date();
  //   return `${d.getUTCFullYear()}${String(d.getUTCMonth()+1).padStart(2,'0')}${String(d.getUTCDate()).padStart(2,'0')}${String(d.getUTCHours()).padStart(2,'0')}${String(d.getUTCMinutes()).padStart(2,'0')}${String(d.getUTCSeconds()).padStart(2,'0')}Z`;
  // }

  // ------------------------------------------------
}

export class ArcaClient {
  private readonly WSDL_WSFE_HOMO = 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL';
  private readonly WSDL_WSFE_PROD = 'https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL';

  private wsfeClient: any = null;
  private ticketService: TicketAccesoService;

  constructor(private credentials: ArcaCredentials, private demo: boolean = false) {
    this.ticketService = new TicketAccesoService(credentials, demo);
  }

  private validate() {
    if (!this.credentials.cuit || !this.credentials.certUrl || !this.credentials.keyUrl || !this.credentials.puntoVenta) {
      throw new ArcaError('Credenciales incompletas', 'INVALID_CREDENTIALS');
    }
  }

  async crearFactura(factura: FacturaElectronica): Promise<ArcaResponse> {
    this.validate();
    const ticket = await this.ticketService.obtener();
    const client = await this.getWsfeClient(ticket);
    return new Promise((resolve, reject) => {
      const params = { FeCAEReq: this.buildFeCAEReq(factura), Auth: this.buildAuth(ticket) };
      client.FECAESolicitar(params, (err: any, result: any) => {
        if (err) return reject(new ArcaError('Error WSFE', 'WSFE_ERROR', '', err));
        const res = result.FECAESolicitarResult;
        if (res.Errors) {
          const e = res.Errors.Err[0];
          return reject(new ArcaError(`AFIP: ${e.Mensaje}`, 'AFIP_REJECTED', `Code: ${e.Code}`));
        }
        resolve({
          success: true,
          data: {
            cae: res.FeDetResp.FECAEDetResponse[0].CAE,
            vencimiento: res.FeDetResp.FECAEDetResponse[0].CAEFchVto
          }
        });
      });
    });
  }

  private async getWsfeClient(ticket: TicketAcceso) {
    if (this.wsfeClient) return this.wsfeClient;
    const url = this.demo ? this.WSDL_WSFE_HOMO : this.WSDL_WSFE_PROD;
    return new Promise((resolve, reject) => {
      createClient(url, {}, (err: any, client: any) => {
        if (err) return reject(err);
        this.wsfeClient = client;
        resolve(client);
      });
    });
  }

  private buildFeCAEReq(f: FacturaElectronica) {
    return {
      FeCabReq: { CantReg: 1, PtoVta: f.puntoVenta, CbteTipo: f.tipoComprobante },
      FeDetReq: { FECAEDetRequest: { ...f } }
    };
  }

  private buildAuth(t: TicketAcceso) {
    return { Token: t.token, Sign: t.sign, Cuit: String(this.credentials.cuit) };
  }
}