// // functions/src/factura/arca/ticketPadron.service.ts
// import * as admin from "firebase-admin";
// import * as crypto from "crypto";
// import * as xmlbuilder from "xmlbuilder";
// import * as axios from "axios";
// import { existsSync, readFileSync } from "fs";
// import { tmpdir } from "os";
// import { join } from "path";
// import { unlink } from "fs/promises";
// import { ArcaError } from "./errores";

// /**
//  * Representa el Ticket de Acceso (TA) devuelto por WSAA
//  */
// export interface TicketAcceso {
//   token: string;
//   sign: string;
//   expirationTime?: number;
// }

// /**
//  * Credenciales para WSAA (Certificado y Clave Privada)
//  */
// export interface CredencialesWSAA {
//   certUrl: string; // URL del certificado en Firebase Storage
//   keyUrl: string; // URL de la clave privada en Firebase Storage
//   cuit: string; // CUIT de la empresa (ej: "20123456789")
// }

// /**
//  * Servicio para obtener y gestionar el Ticket de Acceso (TA) para Padrón A13
//  * Este servicio es ESPECÍFICO para el servicio ws_sr_padron_a13
//  */
// export class TicketPadronService {
//   private readonly WSDL_WSAA_HOMO = "https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl";
//   private readonly WSDL_WSAA_PROD = "https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl";

//   private readonly CACHE_COLLECTION = "arca-tickets-padron"; // Colección específica para Padrón

//   private certificadoPath?: string;
//   private clavePath?: string;

//   constructor(
//     private readonly credenciales: CredencialesWSAA,
//     private readonly esDemo: boolean = false
//   ) {
//     if (!credenciales.certUrl || !credenciales.keyUrl || !credenciales.cuit) {
//       throw new ArcaError(
//         "Credenciales WSAA incompletas",
//         "WSAA_CREDENCIALES_INVALIDAS",
//         "Faltan certUrl, keyUrl o cuit"
//       );
//     }
//   }

//   /**
//    * Obtiene un TA vigente desde caché o genera uno nuevo
//    */
//   async obtener(): Promise<TicketAcceso> {
//     console.log("🎫 [TicketPadronService] Obteniendo TA para Padrón A13...");

//     // 1. Intentar obtener TA vigente desde caché
//     const taCacheado = await this.obtenerDesdeCache();
//     if (taCacheado) {
//       console.log("✅ [TicketPadronService] TA vigente encontrado en caché");
//       return taCacheado;
//     }

//     // 2. Generar nuevo TA
//     console.log("🆕 [TicketPadronService] Generando nuevo TA...");
//     const nuevoTA = await this.generarNuevo();

//     // 3. Guardar en caché
//     await this.guardarEnCache(nuevoTA);

//     return nuevoTA;
//   }

//   /**
//    * Obtiene TA vigente desde Firestore (cache)
//    */
//   private async obtenerDesdeCache(): Promise<TicketAcceso | null> {
//     try {
//       const db = admin.firestore();
//       const cuit = this.credenciales.cuit.replace(/-/g, "");

//       // Obtener último TA guardado
//       const snapshot = await db
//         .collection(this.CACHE_COLLECTION)
//         .where("cuit", "==", cuit)
//         .where("servicio", "==", "ws_sr_padron_a13")
//         .orderBy("createdAt", "desc")
//         .limit(1)
//         .get();

//       if (snapshot.empty) {
//         console.log("📭 [TicketPadronService] No hay TA en caché");
//         return null;
//       }

//       const doc = snapshot.docs[0].data() as any;
//       const ahora = Date.now();

//       // Verificar si el TA está vigente (margen de seguridad: 10 minutos antes de expirar)
//       if (doc.expirationTime && doc.expirationTime - 600000 > ahora) {
//         console.log("✅ [TicketPadronService] TA vigente encontrado");
//         return {
//           token: doc.token,
//           sign: doc.sign,
//           expirationTime: doc.expirationTime
//         };
//       } else {
//         console.log("⏰ [TicketPadronService] TA expirado o por expirar");
//         await snapshot.docs[0].ref.delete();
//         return null;
//       }
//     } catch (error) {
//       console.error("❌ [TicketPadronService] Error al obtener TA de caché:", error);
//       return null;
//     }
//   }

//   /**
//    * Guarda TA en Firestore (cache)
//    */
//   private async guardarEnCache(ta: TicketAcceso): Promise<void> {
//     try {
//       const db = admin.firestore();
//       const cuit = this.credenciales.cuit.replace(/-/g, "");

//       await db.collection(this.CACHE_COLLECTION).add({
//         cuit,
//         servicio: "ws_sr_padron_a13",
//         token: ta.token,
//         sign: ta.sign,
//         expirationTime: ta.expirationTime,
//         createdAt: admin.firestore.FieldValue.serverTimestamp()
//       });

//       console.log("💾 [TicketPadronService] TA guardado en caché");
//     } catch (error) {
//       console.error("❌ [TicketPadronService] Error al guardar TA en caché:", error);
//       // No lanzar error - la operación puede continuar sin caché
//     }
//   }

//   /**
//    * Genera un nuevo TA llamando a WSAA
//    */
//   private async generarNuevo(): Promise<TicketAcceso> {
//     // 1. Descargar certificado y clave privada desde Storage
//     const [certBuffer, keyBuffer] = await Promise.all([
//       this.descargarArchivo(this.credenciales.certUrl),
//       this.descargarArchivo(this.credenciales.keyUrl)
//     ]);

//     // 2. Guardar archivos temporalmente
//     const certPath = await this.guardarTemporal(certBuffer, "cert.crt");
//     const keyPath = await this.guardarTemporal(keyBuffer, "key.key");

//     this.certificadoPath = certPath;
//     this.clavePath = keyPath;

//     try {
//       // 3. Generar TRA (Token de Requerimiento de Acceso)
//       const traXml = this.generarTRA();

//       // 4. Firmar TRA con certificado y clave
//       const traFirmado = await this.firmarTRA(traXml, certPath, keyPath);

//       // 5. Enviar solicitud a WSAA
//       const ta = await this.solicitarTA(traFirmado);

//       return ta;
//     } finally {
//       // 6. Limpiar archivos temporales
//       await this.limpiarTemporales();
//     }
//   }

//   /**
//    * Descarga archivo desde Firebase Storage
//    */
//   private async descargarArchivo(url: string): Promise<Buffer> {
//     console.log(`📥 [TicketPadronService] Descargando archivo: ${url.substring(0, 80)}...`);

//     try {
//       const response = await axios.get(url, { responseType: "arraybuffer" });
//       return Buffer.from(response.data);
//     } catch (error: any) {
//       console.error("❌ [TicketPadronService] Error al descargar archivo:", error.message);
//       throw new ArcaError(
//         "Error al descargar certificado/clave",
//         "WSAA_DESCARGA_ARCHIVO_ERROR",
//         error.message
//       );
//     }
//   }

//   /**
//    * Guarda buffer como archivo temporal
//    */
//   private async guardarTemporal(buffer: Buffer, nombre: string): Promise<string> {
//     const ruta = join(tmpdir(), `${nombre}-${Date.now()}`);
//     await admin.storage().bucket().file(ruta).save(buffer);
//     return ruta;
//   }

//   /**
//    * Genera el TRA (Token de Requerimiento de Acceso) XML
//    * ESPECÍFICO para ws_sr_padron_a13
//    */
//   private generarTRA(): string {
//     const tra = xmlbuilder
//       .create("loginTicketRequest", { version: "1.0", encoding: "UTF-8" })
//       .att("version", "1.0")
//       .ele("header")
//       .ele("uniqueId").txt(Date.now().toString()).up()
//       .ele("generationTime").txt(new Date(Date.now() - 60000).toISOString()).up()
//       .ele("expirationTime").txt(new Date(Date.now() + 60000).toISOString()).up()
//       .up()
//       .ele("service").txt("ws_sr_padron_a13").up() // ⚠️ SERVICIO ESPECÍFICO PARA PADRÓN A13
//       .end({ pretty: true });

//     console.log("📝 [TicketPadronService] TRA generado para ws_sr_padron_a13");
//     return tra;
//   }

//   /**
//    * Firma el TRA usando OpenSSL (a través de crypto)
//    */
//   private async firmarTRA(traXml: string, certPath: string, keyPath: string): Promise<string> {
//     return new Promise((resolve, reject) => {
//       try {
//         // Leer certificado y clave
//         const cert = readFileSync(certPath, "utf8");
//         const key = readFileSync(keyPath, "utf8");

//         // Crear firma CMS/PKCS7
//         const signer = crypto.createSign("sha256");
//         signer.update(traXml);
//         const firma = signer.sign({
//           key: key,
//           passphrase: "" // Sin passphrase
//         }, "base64");

//         // Construir CMS manualmente (simplificado)
//         // En producción, usar una librería como 'node-forge' o llamar a OpenSSL CLI
//         resolve(firma);
//       } catch (error: any) {
//         reject(new ArcaError(
//           "Error al firmar TRA",
//           "WSAA_FIRMA_ERROR",
//           error.message
//         ));
//       }
//     });
//   }

//   /**
//    * Solicita TA a WSAA
//    */
//   private async solicitarTA(firma: string): Promise<TicketAcceso> {
//     const wsaaUrl = this.esDemo ? this.WSDL_WSAA_HOMO : this.WSDL_WSAA_PROD;

//     console.log(`📡 [TicketPadronService] Solicitando TA a WSAA: ${wsaaUrl}`);

//     try {
//       // Construir SOAP request para WSAA
//       const soapRequest = `
//         <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" 
//                           xmlns:wsaa="http://wsaa.service.wsaa.view.dvadac.dvadac.v1.0/">
//           <soapenv:Header/>
//           <soapenv:Body>
//             <wsaa:loginCms>
//               <wsaa:in0>${firma}</wsaa:in0>
//             </wsaa:loginCms>
//           </soapenv:Body>
//         </soapenv:Envelope>
//       `;

//       const response = await axios.post(wsaaUrl, soapRequest, {
//         headers: {
//           "Content-Type": "text/xml;charset=UTF-8",
//           "SOAPAction": ""
//         },
//         timeout: 10000
//       });

//       const responseBody = response.data;

//       // Extraer token y sign del XML de respuesta
//       const tokenMatch = responseBody.match(/<token>([^<]+)<\/token>/);
//       const signMatch = responseBody.match(/<sign>([^<]+)<\/sign>/);

//       if (!tokenMatch || !signMatch) {
//         throw new ArcaError(
//           "Respuesta inválida de WSAA",
//           "WSAA_RESPUESTA_INVALIDA",
//           "No se encontraron token o sign en la respuesta"
//         );
//       }

//       // Extraer tiempo de expiración del token (parsear XML del token)
//       const tokenXml = Buffer.from(tokenMatch[1], "base64").toString("utf8");
//       const expMatch = tokenXml.match(/exp_time="(\d+)"/);
//       const expirationTime = expMatch ? parseInt(expMatch[1]) * 1000 : undefined;

//       console.log("✅ [TicketPadronService] TA obtenido exitosamente");

//       return {
//         token: tokenMatch[1],
//         sign: signMatch[1],
//         expirationTime
//       };

//     } catch (error: any) {
//       console.error("❌ [TicketPadronService] Error al solicitar TA:", error.message);

//       if (error.response?.data?.includes("Token recibido es para el servicio")) {
//         throw new ArcaError(
//           "Servicio incorrecto en TA",
//           "WSAA_SERVICIO_INCORRECTO",
//           "El TA fue generado para un servicio diferente. Verificar configuración."
//         );
//       }

//       throw new ArcaError(
//         "Error al comunicarse con WSAA",
//         "WSAA_COMUNICACION_ERROR",
//         error.message,
//         error
//       );
//     }
//   }

//   /**
//    * Limpia archivos temporales
//    */
//   private async limpiarTemporales(): Promise<void> {
//     try {
//       if (this.certificadoPath && existsSync(this.certificadoPath)) {
//         await unlink(this.certificadoPath);
//       }
//       if (this.clavePath && existsSync(this.clavePath)) {
//         await unlink(this.clavePath);
//       }
//     } catch (error) {
//       console.warn("⚠️ [TicketPadronService] Error al limpiar temporales:", error);
//     }
//   }

//   get cuit(): string {
//     return this.credenciales.cuit;
//   }
// }