"use strict";
// functions/src/afip/index.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketService = void 0;
const soap_1 = require("soap");
const admin = require("firebase-admin");
const forge = require("node-forge");
const errores_1 = require("./errores");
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
    tickets: new Map(),
    clients: new Map()
};
// Servicios internos (puedes separarlos después)
class TicketService {
    credentials;
    esDemo;
    WSDL_LOGIN_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';
    WSDL_LOGIN_PROD = 'https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl';
    credenciales;
    _demo;
    constructor(credentials, esDemo = false) {
        this.credentials = credentials;
        this.esDemo = esDemo;
        this.credenciales = this.credentials;
        this._demo = this.esDemo;
    }
    /**
     * Obtiene el ticket de acceso: primero desde memoria, luego desde Firestore, y si no, genera uno nuevo.
     */
    async obtener() {
        try {
            console.log("📩 VERIFICA CACHE ");
            // 1. Verificar en caché en memoria
            const memCached = memoryCache.tickets.get(this.cuit.toString());
            if (memCached && memCached.expiresAt > Date.now()) {
                return memCached.ticket;
            }
            console.log("📩 COLECCION FIRESTORE ", this.pathCuenta + 'arca-tickets');
            // 2. Verificar en Firestore
            const docRef = db.collection(this.pathCuenta + 'arca-tickets').doc(this.cuit.toString());
            const snap = await docRef.get();
            if (snap.exists) {
                console.log("📩 Ticket EXISTE ");
                const data = snap.data();
                const expTime = data?.expirationTime.toDate();
                if (expTime > new Date()) {
                    const ticket = {
                        token: data?.token,
                        sign: data?.sign,
                        expirationTime: expTime
                    };
                    // Actualizar caché en memoria
                    memoryCache.tickets.set(this.cuit.toString(), {
                        ticket,
                        expiresAt: expTime.getTime()
                    });
                    return ticket;
                }
                else {
                    console.log("📩 Ticket expirado eliminando...");
                    // Borrar ticket expirado
                    await docRef.delete();
                }
            }
            console.log("📩 GENERAR NUEVO TICKET ");
            // 3. Generar nuevo ticket
            const newTicket = await this.generarNuevoTicket();
            // 4. Guardar en Firestore
            await docRef.set({
                token: newTicket.token,
                sign: newTicket.sign,
                expirationTime: new Date(newTicket.expirationTime)
            });
            // 5. Guardar en caché en memoria
            memoryCache.tickets.set(this.cuit.toString(), {
                ticket: newTicket,
                expiresAt: newTicket.expirationTime.getTime()
            });
            return newTicket;
        }
        catch (error) {
            if (error instanceof errores_1.ArcaError)
                throw error;
            throw new errores_1.ArcaError('Error inesperado al obtener el ticket de acceso.', 'INTERNAL_ERROR', 'Error en obtener()', error);
        }
    }
    // ==========================================================================
    //  Funciones Privadas
    // ==========================================================================
    /**
     * Genera un nuevo ticket de acceso firmando el CMS con el certificado y clave privada.
     */
    async generarNuevoTicket() {
        const [certPem, keyPem] = await Promise.all([
            this.leerArchivo(this.certUrl).catch(err => {
                throw new errores_1.ArcaError('No se pudo leer el certificado o clave privada.', 'FILE_READ_ERROR', `URL: ${this.certUrl} o ${this.keyUrl}`, err);
            }),
            this.leerArchivo(this.keyUrl).catch(err => {
                throw new errores_1.ArcaError('No se pudo leer el certificado o clave privada.', 'FILE_READ_ERROR', `URL: ${this.keyUrl}`, err);
            })
        ]);
        console.log("Archivos de certificado y clave leídos correctamente");
        return new Promise((resolve, reject) => {
            (0, soap_1.createClient)(this.wsdlLoginUrl, { wsdl_options: { rejectUnauthorized: false } }, (err, client) => {
                if (err) {
                    const message = err.message || String(err);
                    // Distinguir errores comunes
                    if (message.includes('ECONNREFUSED') || message.includes('ETIMEDOUT')) {
                        return reject(new errores_1.ArcaError('No se pudo conectar con el servicio de AFIP.', 'AFIP_CONNECTION_ERROR', `WSDL: ${this.wsdlLoginUrl}`, err));
                    }
                    return reject(new errores_1.ArcaError('Error al inicializar el cliente SOAP.', 'SOAP_CLIENT_ERROR', message, err));
                }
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
                }
                catch (e) {
                    return reject(new errores_1.ArcaError('Error al procesar el certificado o la clave privada.', 'CERT_INVALID', 'Verifique que el certificado y la clave sean válidos (PEM).', e instanceof Error ? e : undefined));
                }
                const p7 = forge.pkcs7.createSignedData();
                p7.content = forge.util.createBuffer(xml, 'utf8');
                p7.addCertificate(cert);
                try {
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
                }
                catch (e) {
                    return reject(new errores_1.ArcaError('Error al firmar el CMS.', 'CMS_SIGN_ERROR', 'Error:Posiblemente clave privada incorrecta o formato inválido.', e instanceof Error ? e : undefined));
                }
                const der = forge.asn1.toDer(p7.toAsn1()).getBytes();
                const cms = forge.util.encode64(der);
                console.log("Invocando loginCms...");
                client.loginCms({ in0: cms }, (err, res) => {
                    if (err) {
                        const msg = err.message || String(err);
                        // Mapeo de errores comunes de AFIP
                        if (msg.includes('401') || msg.includes('Unauthorized')) {
                            return reject(new errores_1.ArcaError('Acceso denegado. Verifique el certificado y la clave privada.', 'AFIP_AUTH_ERROR', 'Error:Error 401 en loginCms', err));
                        }
                        if (msg.includes('500') || msg.includes('Internal Server Error')) {
                            return reject(new errores_1.ArcaError('El servicio de ARCA está temporalmente indisponible.', 'AFIP_SERVICE_UNAVAILABLE', 'Error:Error 500 en loginCms', err));
                        }
                        if (msg.includes('ECONNABORTED') || msg.includes('ETIMEDOUT')) {
                            return reject(new errores_1.ArcaError('Tiempo de espera agotado al conectar con ARCA.', 'AFIP_CONNECTION_ERROR', 'Error:Timeout en loginCms', err));
                        }
                        return reject(new errores_1.ArcaError('Error al comunicarse con ARCA.', 'AFIP_CONNECTION_ERROR', msg, err));
                    }
                    const taXml = res?.loginCmsReturn;
                    if (!taXml) {
                        return reject(new errores_1.ArcaError('Respuesta vacía del servicio de ARCA.', 'AFIP_INVALID_RESPONSE', 'Error:No se recibió XML de ticket de acceso'));
                    }
                    const token = taXml.match(/<token>(.*?)<\/token>/s)?.[1]?.trim();
                    const sign = taXml.match(/<sign>(.*?)<\/sign>/s)?.[1]?.trim();
                    if (!token || !sign) {
                        // Puede venir un error en el XML
                        const errorCode = taXml.match(/<code>(\d+)<\/code>/)?.[1];
                        const errorMsg = taXml.match(/<description>(.*?)<\/description>/s)?.[1]?.trim();
                        if (errorCode || errorMsg) {
                            return reject(new errores_1.ArcaError(`ARCA rechazó la solicitud: ${errorMsg || 'Error desconocido'}`, `ARCA_ERROR_${errorCode || 'UNKNOWN'}`, `Respuesta: ${taXml.substring(0, 500)}...`));
                        }
                        return reject(new errores_1.ArcaError('Respuesta de ARCA inválida: no contiene token ni sign.', 'ARCA', `XML recibido: ${taXml.substring(0, 500)}...`));
                    }
                    resolve({ token, sign, expirationTime: expTime });
                });
            });
        });
    }
    /**
     * Lee un archivo desde una URL pública (certificado o clave)
     */
    async leerArchivo(url) {
        console.log('📥 Leyendo archivo:', url);
        const res = await fetch(url);
        if (!res.ok)
            throw new Error(`Error al leer archivo ${url}: ${res.status} ${res.statusText}`);
        return await res.text();
    }
    /**
     * Genera el SigningTime para el CMS (formato ASN.1 UTCTime)
     */
    getSigningTime() {
        const d = new Date();
        return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}${String(d.getUTCSeconds()).padStart(2, '0')}Z`;
    }
    // ------------------------------------
    // Funciones Getter
    // ------------------------------------
    get cuit() {
        return this.credenciales.cuit;
    }
    get wsdlLoginUrl() {
        return this.demo ? this.WSDL_LOGIN_HOMO : this.WSDL_LOGIN_PROD;
    }
    get certUrl() {
        return this.credenciales.certUrl;
    }
    get keyUrl() {
        return this.credenciales.keyUrl;
    }
    get pathCuenta() {
        return this.credenciales.pathCuenta;
    }
    get demo() {
        return this._demo;
    }
}
exports.TicketService = TicketService;
//     // === MÉTODOS DE FACTURACIÓN ELECTRÓNICA ===
//     /**
//      * Obtiene el último número de comprobante autorizado para un tipo y punto de venta específico.
//      * @param tipoComprobante Código del tipo de comprobante.
//      * @param puntoVenta Punto de venta.
//      * @returns Promise con la respuesta ArcaResponse conteniendo el último número.
//      */
//     // async getUltimoComprobante(tipoComprobante: number, puntoVenta: number): Promise<ArcaResponse> {
//     //     const params = {
//     //         PtoVta: puntoVenta,
//     //         CbteTipo: tipoComprobante
//     //     };
//     //     return this.callWsfe('FECompUltimoAutorizado', params);
//     // }
//     /**
//      * Crea y autoriza una nueva factura electrónica.
//      * @param factura Datos de la factura a crear.
//      * @returns Promise con la respuesta ArcaResponse conteniendo el CAE.
//      */
//     async crearFactura(factura: FacturaElectronica): Promise<ArcaResponse> {
//         const params = {
//             FeCAEReq: {
//                 FeCabReq: {
//                     CantReg: 1,
//                     PtoVta: factura.puntoVenta,
//                     CbteTipo: factura.tipoComprobante
//                 },
//                 FeDetReq: {
//                     FECAEDetRequest: {
//                         Concepto: factura.concepto,
//                         DocTipo: factura.tipoDocumento,
//                         DocNro: factura.nroDocumento,
//                        CbteDesde: factura.cbteDesde,
//                         CbteHasta: factura.cbteHasta,
//                         ImpTotal: factura.impTotal,
//                         ImpTotConc: factura.impTotConc,
//                         ImpNeto: factura.impNeto,
//                         ImpOpEx: factura.impOpEx,
//                         ImpIVA: factura.impIVA,
//                         ImpTrib: factura.impTrib,
//                         FchServDesde: factura.fechaServicioDesde,
//                         FchServHasta: factura.fechaServicioHasta,
//                         FchVtoPago: factura.fechaVtoPago,
//                         MonId: factura.monId,
//                         MonCotiz: factura.monCotiz,
//                         CbtesAsoc: factura.cbtesAsoc,
//                         Tributos: factura.tributos,
//                         Iva: factura.iva
//                     }
//                 }
//             }
//         };
//         return this.callWsfe('FECAESolicitar', params);
//     }
//     /**
//      * Consulta los datos de un comprobante previamente autorizado.
//      * @param tipoComprobante Tipo de comprobante.
//      * @param puntoVenta Punto de venta.
//      * @param numeroComprobante Número de comprobante.
//      * @returns Promise con la respuesta ArcaResponse conteniendo los datos del comprobante.
//      */
//     // async consultarComprobante(tipoComprobante: number, puntoVenta: number, numeroComprobante: number): Promise<ArcaResponse> {
//     //     const params = {
//     //         FeCompConsReq: {
//     //             PtoVta: puntoVenta,
//     //             CbteTipo: tipoComprobante,
//     //             CbteNro: numeroComprobante
//     //         }
//     //     };
//     //     return this.callWsfe('FECompConsultar', params);
//     // }
//     // // === MÉTODOS DE CONFIGURACIÓN ===
//     // /**
//     //  * Obtiene la lista de puntos de venta habilitados para el contribuyente.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getPuntosVenta(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetPtosVenta', {});
//     // }
//     // /**
//     //  * Obtiene la lista de tipos de comprobante disponibles.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getTiposComprobante(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetTiposCbte', {});
//     // }
//     // /**
//     //  * Obtiene la lista de tipos de documento disponibles.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getTiposDocumento(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetTiposDoc', {});
//     // }
//     // /**
//     //  * Obtiene la lista de tipos de concepto disponibles.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getTiposConcepto(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetTiposConcepto', {});
//     // }
//     // /**
//     //  * Obtiene la lista de tipos de moneda disponibles.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getTiposMoneda(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetTiposMonedas', {});
//     // }
//     // /**
//     //  * Obtiene la lista de tipos de IVA disponibles.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getTiposIVA(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetTiposIva', {});
//     // }
//     // /**
//     //  * Obtiene la lista de tipos de tributo disponibles.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getTiposTributo(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetTiposTributos', {});
//     // }
//     // /**
//     //  * Obtiene la lista de alícuotas de IVA disponibles.
//     //  * @returns Promise con la respuesta ArcaResponse.
//     //  */
//     // async getAlicuotasIVA(): Promise<ArcaResponse> {
//     //     return this.callWsfe('FEParamGetTiposIva', {});
//     // }
//     // === MÉTODOS DE VALIDACIÓN ===
//     /**
//      * Valida los datos de una factura sin emitirla realmente.
//      * @param factura Datos de la factura a validar.
//      * @returns Promise con la respuesta ArcaResponse indicando si los datos son válidos.
//      */
//     // async validarFactura(factura: FacturaElectronica): Promise<ArcaResponse> {
//     //     const params = {
//     //         FeCAEReq: {
//     //             FeCabReq: {
//     //                 CantReg: 1,
//     //                 PtoVta: factura.puntoVenta,
//     //                 CbteTipo: factura.tipoComprobante
//     //             },
//     //             FeDetReq: {
//     //                 FECAEDetRequest: {
//     //                     Concepto: factura.concepto,
//     //                     DocTipo: factura.tipoDocumento,
//     //                     DocNro: factura.nroDocumento,
//     //                     CbteDesde: factura.cbteDesde,
//     //                     CbteHasta: factura.cbteHasta,
//     //                     ImpTotal: factura.impTotal,
//     //                     ImpTotConc: factura.impTotConc,
//     //                     ImpNeto: factura.impNeto,
//     //                     ImpOpEx: factura.impOpEx,
//     //                     ImpIVA: factura.impIVA,
//     //                     ImpTrib: factura.impTrib,
//     //                     FchServDesde: factura.fechaServicioDesde,
//     //                     FchServHasta: factura.fechaServicioHasta,
//     //                     FchVtoPago: factura.fechaVtoPago,
//     //                     MonId: factura.monId,
//     //                     MonCotiz: factura.monCotiz,
//     //                     CbtesAsoc: factura.cbtesAsoc,
//     //                     Tributos: factura.tributos,
//     //                     Iva: factura.iva
//     //                 }
//     //             }
//     //         }
//     //     };
//     //     return this.callWsfe('FECAESolicitar', { ...params, soloValidar: true });
//     // }
//     // === MÉTODOS DE UTILIDAD ===
//     /**
//      * Formatea un importe a 4 decimales como lo requiere AFIP.
//      * @param importe Importe a formatear.
//      * @returns Importe formateado con 4 decimales.
//      */
//     static formatImporte(importe: number): number {
//         return Math.round(importe * 10000) / 10000;
//     }
//     /**
//      * Genera el próximo número consecutivo de comprobante disponible.
//      * @param tipoComprobante Tipo de comprobante.
//      * @param puntoVenta Punto de venta.
//      * @returns Promise con el próximo número de comprobante.
//      */
//     // async getNextComprobante(tipoComprobante: number, puntoVenta: number): Promise<number> {
//     //     const response = await this.getUltimoComprobante(tipoComprobante, puntoVenta);
//     //     if (response.success && response.data?.FECompUltimoAutorizadoResult?.CbteNro) {
//     //         return response.data.FECompUltimoAutorizadoResult.CbteNro + 1;
//     //     }
//     //     throw new Error('No se pudo obtener el próximo número de comprobante');
//     // }
// }
// // === FUNCIONES HELPER ===
// /**
//  * Crea una instancia del cliente Arca.
//  * @param credentials Credenciales para autenticación con AFIP.
//  * @param demo Si es true, utiliza los endpoints de homologación; de lo contrario, producción.
//  * @returns Promise con la instancia del cliente ArcaClient.
//  */
// export async function createArcaClient(credentials: ArcaCredentials, demo: boolean = false): Promise<ArcaClient> {
//     const client = new ArcaClient(credentials, demo);
//     return client;
// }
// // === CONSTANTES DE TIPOS ===
// /** Tipos de comprobante reconocidos por AFIP */
// export const ARCA_TIPOS_COMPROBANTE = {
//     FACTURA_A: 1,
//     NOTA_DEBITO_A: 2,
//     NOTA_CREDITO_A: 3,
//     FACTURA_B: 6,
//     NOTA_DEBITO_B: 7,
//     NOTA_CREDITO_B: 8,
//     FACTURA_C: 11,
//     NOTA_DEBITO_C: 12,
//     NOTA_CREDITO_C: 13
// };
// /** Tipos de documento reconocidos por AFIP */
// export const ARCA_TIPOS_DOCUMENTO = {
//     CUIT: 80,
//     CUIL: 86,
//     CDI: 87,
//     LE: 89,
//     LC: 90,
//     CI_EXTRANJERA: 91,
//     DNI: 96
// };
// /** Tipos de concepto para facturación */
// export const ARCA_CONCEPTOS = {
//     PRODUCTOS: 1,
//     SERVICIOS: 2,
//     PRODUCTOS_Y_SERVICIOS: 3
// };
// /** Códigos de moneda */
// export const ARCA_MONEDAS = {
//     PESO_ARGENTINO: 'PES',
//     DOLAR_ESTADOUNIDENSE: 'DOL'
// };
// /** Alícuotas de IVA reconocidas por AFIP */
// export const ARCA_ALICUOTAS_IVA = {
//     NO_GRAVADO: 1,
//     EXENTO: 2,
//     IVA_0: 3,
//     IVA_10_5: 4,
//     IVA_21: 5,
//     IVA_27: 6
// };
//# sourceMappingURL=ticket.Service.js.map