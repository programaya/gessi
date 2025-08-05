import { createClient } from 'soap';
// import { get } from 'https';
// import { tmpdir } from 'os';
// import { join } from 'path';
// import { readFile, unlink } from 'fs/promises';
// import { createWriteStream } from 'fs';
import * as admin from 'firebase-admin';
import * as forge from 'node-forge';
import { ArcaError } from './error/arcaError';

// === INTERFACES ===

/** 
 * Credenciales necesarias para autenticarse con los servicios web de ARCA.
 */
export interface ArcaCredentials {
  
    certUrl: string;// URL del certificado público (.crt) 
    keyUrl: string; // URL de la clave privada (.key)
    cuit: number;  // CUIT del contribuyente emisor 
    puntoVenta: number; // Punto de venta habilitado para facturación
}

/** 
 * Credenciales necesarias para autenticarse con los servicios web de ARCA.
 */
// interface CredencialInterna {
  
//     cert: string;// Contenido del certificado público (.crt)
//     key: string; // Contenido de la clave privada (.key)
//     cuit: number;  // CUIT del contribuyente emisor 
//     puntoVenta: number; // Punto de venta habilitado para facturación
// }

/**
 * Representa un Ticket de Acceso (TA) obtenido del servicio de autenticación de AFIP (WSAA).
 */
export interface TicketAcceso {
    token: string;  // Token de acceso
    sign: string; // Firma del ticket
    expirationTime: Date; // Fecha y hora de expiración del ticket
}

/**
 * Representa los datos de una factura electrónica a emitir.
 */
export interface FacturaElectronica {
    
    tipoComprobante: number; //Código del tipo de comprobante (ver ARCA_TIPOS_COMPROBANTE)
    puntoVenta: number; //Punto de venta
    concepto: number; //Código del concepto (ver ARCA_CONCEPTOS)
    tipoDocumento: number; // Código del tipo de documento del receptor (ver ARCA_TIPOS_DOCUMENTO)
    nroDocumento: number; // Número de documento del receptor
    cbteDesde: number; //Número del primer comprobante del lote
    cbteHasta: number; //Número del último comprobante del lote
    impTotal: number; //Importe total del comprobante
    impTotConc: number; //Importe total de conceptos no gravados
    impNeto: number; //Importe neto no gravado
    impOpEx: number; // Importe exento
    impIVA: number; //Importe total de IVA
    impTrib: number; //Importe total de tributos
    fechaServicioDesde?: string; //Fecha de inicio del servicio (opcional, formato AAAAMMDD)
    fechaServicioHasta?: string; //Fecha de fin del servicio (opcional, formato AAAAMMDD)
    fechaVtoPago?: string; //Fecha de vencimiento de pago (opcional, formato AAAAMMDD)
    monId: string; //Código de moneda (ver ARCA_MONEDAS)
    monCotiz: number; // Cotización en pesos argentinos de la moneda usada

    /** Comprobantes asociados (notas de débito/crédito) */
    cbtesAsoc?: Array<{
        tipo: number; // Tipo de comprobante asociado
        ptoVta: number; // Punto de venta del comprobante asociado
        nro: number; // Número del comprobante asociado
    }>;

    /** Otros tributos aplicables */
    tributos?: Array<{
        id: number; // Código del tributo (ver getTiposTributo)
        desc: string; //Descripción del tributo 
        baseImp: number; //Base imponible para el cálculo del tributo
        alic: number; //Alícuota del tributo
        importe: number; // Importe del tributo
    }>;
    
    /** Detalle de alícuotas de IVA aplicadas */
    iva?: Array<{
        id: number; // Código de alícuota de IVA (ver ARCA_ALICUOTAS_IVA)
        baseImp: number; // Base imponible para el cálculo del IVA
        importe: number; // Importe del IVA
    }>;
}

/**
 * Representa la respuesta estandarizada de los métodos del cliente.
 */
export interface ArcaResponse {
    success: boolean; // Indica si la operación fue exitosa
    data?: any; // Datos de la respuesta si fue exitosa
    error?: string; //Mensaje de error si la operación falló
}

// === CLIENTE ARCA ===

/**
 * Cliente para interactuar con los servicios web de facturación electrónica de AFIP (WSFE).
 */
export class ArcaClient {
    private credentials: ArcaCredentials;
    private ticketAcceso: TicketAcceso | null = null;
    private wsfeClient: any = null;
    private readonly WSDL_URL_HOMO = 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL';
    private readonly WSDL_URL_PROD = 'https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL';
    private readonly WSDL_LOGIN_URL_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';
    private readonly WSDL_LOGIN_URL_PROD = 'https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl';
    private readonly demo: boolean;
    private readonly _bucket: any

    /**
     * Constructor del cliente Arca.
     * @param credentials Credenciales para autenticación con AFIP.
     * @param demo Si es true, utiliza los endpoints de homologación; de lo contrario, producción.
     */
    constructor(credentials: ArcaCredentials, demo: boolean = false) {
        this.credentials = credentials;
        this.demo = demo;
        this._bucket = admin.storage().bucket();
    
    }

    // async leerArchivo(url: string): Promise<string> {
    //     const response = await fetch(url);
    //     return await response.text(); // ⚠️ Asegúrate de que no haya procesamiento adicional
    // }

    async leerArchivo(url: string): Promise<string> {

        try {
          console.log('📥 Leyendo archivo:', url);
          const response = await fetch(url);
          return await response.text(); // ⚠️ Asegúrate de que no haya procesamiento adicional
  

        } catch (error: any) {
          console.error('❌ Error al leer archivo:', error);
          
          throw new ArcaError(
            'No se pudo acceder al certificado o clave privada.',
            'FILE_ACCESS_ERROR',
            `URL solicitada: ${url}`,
            error
          );
        }
    }

    /**
     * Descarga un archivo desde una URL y lo guarda temporalmente.
     * @param url URL del archivo a descargar.
     * @returns Ruta del archivo temporal donde se guardó.
     */
    // private async downloadFile(url: string): Promise<string> {
    //     const tmpPath = join(tmpdir(), `arca-${Math.random().toString(36).substring(2)}.pem`);
    //     return new Promise<string>((resolve, reject) => {
    //         const fileStream = createWriteStream(tmpPath);
    //         get(url, (response) => {
    //             response.pipe(fileStream);
    //             fileStream.on('finish', () => {
    //                 resolve(tmpPath);
    //             });
    //             fileStream.on('error', (err) => {
    //                 reject(err);
    //             });
    //         }).on('error', (err) => {
    //             reject(err);
    //         });
    //     });
    // }

    /**
     * Obtiene un nuevo Ticket de Acceso (TA) del servicio WSAA de AFIP.
     * @returns Promise con el nuevo ticket de acceso.
     */
    private async getTicketAcceso(): Promise<TicketAcceso> {
        try {
          // Leer certificado y clave desde URLs (Firebase Storage)
          const certPem = await this.leerArchivo(this.credentials.certUrl);
          const keyPem = await this.leerArchivo(this.credentials.keyUrl);
      
          return new Promise<TicketAcceso>((resolve, reject) => {
            const loginUrl = this.demo ? this.WSDL_LOGIN_URL_HOMO : this.WSDL_LOGIN_URL_PROD;

            createClient(loginUrl, {
              wsdl_options: {
                rejectUnauthorized: false // Solo para homologación
              }
            }, async (err: any, client: any) => {

              if (err) {
                console.error('❌ Error creando cliente SOAP:', err);
                return reject(
                  new ArcaError(
                    'No se pudo conectar con el servicio de autenticación de AFIP (WSAA).',
                    'SOAP_CLIENT_CREATION_ERROR',
                    `Error al crear cliente SOAP: ${this.getErrorMessage(err)}`,
                    err
                  )
                );
              }
      
              try {
                // ⏰ Fechas del ticket
                const uniqueId = Math.floor(Date.now() / 1000);
                const generationTime = new Date(Date.now() - 60 * 1000).toISOString();
                const expirationTime = new Date(Date.now() + 12 * 60 * 60 * 1000); // +12h
      
                // 📄 XML del ticket
                const xml = `
      <?xml version="1.0" encoding="UTF-8"?>
      <loginTicketRequest version="1.0">
        <header>
          <uniqueId>${uniqueId}</uniqueId>
          <generationTime>${generationTime}</generationTime>
          <expirationTime>${expirationTime.toISOString()}</expirationTime>
        </header>
        <service>wsfe</service>
      </loginTicketRequest>
                `.trim();
      
                // 🔐 Cargar certificado y clave con Forge
                let cert: forge.pki.Certificate;
                let key: forge.pki.PrivateKey;
      
                try {
                  cert = forge.pki.certificateFromPem(certPem);
                  key = forge.pki.privateKeyFromPem(keyPem);
                } catch (parseErr) {
                  return reject(
                    new ArcaError(
                      'No se pudo cargar el certificado o la clave privada. Verifique que los archivos sean válidos.',
                      'CERT_PARSE_ERROR',
                      `Error al parsear PEM: ${this.getErrorMessage(parseErr)}`,
                      parseErr
                    )
                  );
                }
      
                // ✅ Validar que el certificado fue emitido por AFIP
                const issuer = cert.issuer.attributes.map(attr => `${attr.shortName}=${attr.value}`).join(', ');

                console.log("Issuer:", issuer);
 
                if (!issuer.includes('O=AFIP') && !issuer.includes('O=ARCA')) {
                  return reject(
                    new ArcaError(
                      'El certificado no fue emitido por una Autoridad de Certificación de ARCA.',
                      'CERT_NOT_TRUSTED',
                      `Issuer no válido: ${issuer}`,
                      null
                    )
                  );
                }
      
                // 🛡️ Crear PKCS#7 firmado
                const p7 = forge.pkcs7.createSignedData();
                p7.content = forge.util.createBuffer(xml, 'utf8');
                p7.addCertificate(cert);
      
                p7.addSigner({
                  key: key,
                  certificate: cert,
                  digestAlgorithm: forge.pki.oids['sha256'],
                  authenticatedAttributes: [
                    { type: forge.pki.oids['contentType'], value: forge.pki.oids['data'] },
                    { type: forge.pki.oids['messageDigest'] },
                    {
                      type: forge.pki.oids['signingTime'],
                      value: (() => {
                        const d = new Date();
                        return `${d.getUTCFullYear()}${
                          String(d.getUTCMonth() + 1).padStart(2, '0')
                        }${String(d.getUTCDate()).padStart(2, '0')}${
                          String(d.getUTCHours()).padStart(2, '0')
                        }${String(d.getUTCMinutes()).padStart(2, '0')}${
                          String(d.getUTCSeconds()).padStart(2, '0')
                        }Z`;
                      })()
                    }
                  ]
                });
      
                // Firmar (sin detached)
                p7.sign({ detached: false });
      
                // ✅ Convertir a DER y luego a Base64 usando forge (seguro)
                const derBytes = forge.asn1.toDer(p7.toAsn1()).getBytes();
                const base64Cms = forge.util.encode64(derBytes); // ✅ Evita problemas con Buffer
      
                // 📡 Llamar al servicio loginCms
                client['loginCms']({ in0: base64Cms }, (err: any, result: any) => {
                  if (err) {
                    console.error('❌ Error en loginCms:', err);
                    return reject(
                      new ArcaError(
                        'Error de autenticación. No se pudo obtener el ticket de acceso.',
                        'LOGIN_CMS_ERROR',
                        `loginCms falló: ${err.message || err.toString() || err}`,
                        err
                      )
                    );
                  }
      
                  try {
                    const taXml = result.loginCmsReturn;
      
                    const tokenMatch = taXml.match(/<token>([\s\S]*?)<\/token>/);
                    const signMatch = taXml.match(/<sign>([\s\S]*?)<\/sign>/);
      
                    const token = tokenMatch ? tokenMatch[1].trim() : null;
                    const sign = signMatch ? signMatch[1].trim() : null;
      
                    if (!token || !sign) {
                      return reject(
                        new ArcaError(
                          'Respuesta inválida del servicio de autenticación. Token o firma faltantes.',
                          'INVALID_TA_RESPONSE',
                          `TA recibido: ${taXml?.substring(0, 500)}...`,
                          null
                        )
                      );
                    }
      
                    resolve({
                      token,
                      sign,
                      expirationTime
                    });
                  } catch (parseError) {
                    const errorMsg = this.getErrorMessage(parseError);
                    reject(
                      new ArcaError(
                        'No se pudo procesar la respuesta de autenticación.',
                        'PARSE_TA_ERROR',
                        `Error al parsear TA: ${errorMsg}`,
                        parseError
                      )
                    );
                  }
                });
              } catch (signError) {
                const errorMsg = this.getErrorMessage(signError);
                console.error('❌ Error al firmar el CMS:', errorMsg);
                reject(
                  new ArcaError(
                    'Error al firmar la solicitud de autenticación. Verifique el certificado y la clave.',
                    'SIGN_CMS_ERROR',
                    errorMsg,
                    signError
                  )
                );
              }
            });
          });
        } catch (error) {
          const errorMsg = this.getErrorMessage(error);
          console.error('❌ Error en getTicketAcceso:', errorMsg);
          throw new ArcaError(
            'Error inesperado al obtener el ticket de acceso.',
            'GET_TICKET_ACCESO_ERROR',
            errorMsg,
            error
          );
        }
    }

    // 👉 Función de ayuda 
    private isErrorMessage(error: unknown): error is { message: string } {
        return (
            typeof error === 'object' &&
            error !== null &&
            'message' in error &&
            typeof (error as { message: string }).message === 'string'
        );
    }

    private getErrorMessage(error: unknown): string {
        if (error instanceof Error) return error.message;
        if (typeof error === 'string') return error;
        return 'Error desconocido';
      }

    /**
     * Verifica si el ticket de acceso actual ha expirado.
     * @returns true si el ticket ha expirado o no existe, false en caso contrario.
     */
    private isTicketExpired(): boolean {
        if (!this.ticketAcceso) return true;
        return new Date() > this.ticketAcceso.expirationTime;
    }

    /**
     * Asegura que exista un ticket de acceso válido, renovándolo si es necesario.
     * @returns Promise con el ticket de acceso válido.
     */
    private async ensureValidTicket(): Promise<TicketAcceso> {
        console.log("Verificando ticket de acceso...");
        if (this.isTicketExpired()) {
            this.ticketAcceso = await this.getTicketAcceso();
        }

        console.log("Ticket de acceso válido:", this.ticketAcceso);
        return this.ticketAcceso!;
    }

    /**
     * Inicializa el cliente SOAP para el servicio WSFE si aún no está creado.
     * @returns Promise con el cliente SOAP WSFE.
     */
    private async initWsfeClient(): Promise<any> {
        if (!this.wsfeClient) {
            const wsdlUrl = this.demo ? this.WSDL_URL_HOMO : this.WSDL_URL_PROD;
            return new Promise((resolve, reject) => {
                createClient(wsdlUrl, {}, (err, client) => {
                    if (err) return reject(err);
                    this.wsfeClient = client;
                    resolve(client);
                });
            });
        }
        return this.wsfeClient;
    }

    /**
     * Método base para realizar llamadas a los métodos del servicio WSFE.
     * @param method Nombre del método WSFE a invocar.
     * @param params Parámetros específicos del método.
     * @returns Promise con la respuesta ArcaResponse.
     */
    private async callWsfe(method: string, params: any): Promise<ArcaResponse> {
        try {
            const ticket = await this.ensureValidTicket();
            const client = await this.initWsfeClient();

            const auth = {
                Token: ticket.token,
                Sign: ticket.sign,
                Cuit: this.credentials.cuit.toString()
            };
            const fullParams = {
                ...params,
                Auth: auth
            };

            console.log("✅ auth", auth);
            console.log("✅ fullParams", fullParams )

            return new Promise((resolve, reject) => {
                client[method](fullParams, (err: any, result: any) => {
                    if (err) {
                        // ❌ No devuelvas un objeto { success: false }, ¡lanza un ArcaError!
                        return reject(
                            new ArcaError(
                            'Error de comunicación con el servicio de AFIP.',
                            'WSFE_CALL_ERROR',
                            `Método: ${method}, Error: ${err.message || err}`,
                            err
                            )
                        );
                    } else {
                        // ✅ Si fue exitoso, procesa el resultado
                        const caeResult = result?.FECAESolicitarResult;
                        console.log("✅ caeResult", caeResult);

                        if (caeResult?.Errors) {
                          console.log(caeResult.Errors.Err)
                            const primerError = caeResult.Errors.Err?.[0];
                            const msg = primerError?.Mensaje || 'Error desconocido de ARCA';
                            return reject(
                                new ArcaError(
                                `ARCA rechazó la factura: ${msg}`,
                                'AFIP_REJECTED',
                                `Código: ${primerError?.Code}, Mensaje: ${msg}`,
                                caeResult.Errors
                                )
                            );
                        }

                        if (caeResult?.ResultGet?.FECAEDetResponse?.[0]?.Observaciones?.Obs) {
                            const obs = caeResult.ResultGet.FECAEDetResponse[0].Observaciones.Obs;
                            console.warn('Observaciones ARCA:', obs);
                            // Podrías querer lanzar advertencia, o dejar que siga
                        }

                        resolve({
                            success: true,
                            data: result
                        });
                    }
                });
            });
        } catch (error: any) {
            // Si ya es un ArcaError, relánzalo
            if (error instanceof ArcaError) throw error;

            throw new ArcaError(
            'Error interno al procesar la solicitud.',
            'INTERNAL_WSFE_ERROR',
            error.message,
            error
            );
        }
    }

    // === MÉTODOS DE FACTURACIÓN ELECTRÓNICA ===

    /**
     * Obtiene el último número de comprobante autorizado para un tipo y punto de venta específico.
     * @param tipoComprobante Código del tipo de comprobante.
     * @param puntoVenta Punto de venta.
     * @returns Promise con la respuesta ArcaResponse conteniendo el último número.
     */
    // async getUltimoComprobante(tipoComprobante: number, puntoVenta: number): Promise<ArcaResponse> {
    //     const params = {
    //         PtoVta: puntoVenta,
    //         CbteTipo: tipoComprobante
    //     };
    //     return this.callWsfe('FECompUltimoAutorizado', params);
    // }

    /**
     * Crea y autoriza una nueva factura electrónica.
     * @param factura Datos de la factura a crear.
     * @returns Promise con la respuesta ArcaResponse conteniendo el CAE.
     */
    async crearFactura(factura: FacturaElectronica): Promise<ArcaResponse> {
        const params = {
            FeCAEReq: {
                FeCabReq: {
                    CantReg: 1,
                    PtoVta: factura.puntoVenta,
                    CbteTipo: factura.tipoComprobante
                },
                FeDetReq: {
                    FECAEDetRequest: {
                        Concepto: factura.concepto,
                        DocTipo: factura.tipoDocumento,
                        DocNro: factura.nroDocumento,
                       CbteDesde: factura.cbteDesde,
                        CbteHasta: factura.cbteHasta,
                        ImpTotal: factura.impTotal,
                        ImpTotConc: factura.impTotConc,
                        ImpNeto: factura.impNeto,
                        ImpOpEx: factura.impOpEx,
                        ImpIVA: factura.impIVA,
                        ImpTrib: factura.impTrib,
                        FchServDesde: factura.fechaServicioDesde,
                        FchServHasta: factura.fechaServicioHasta,
                        FchVtoPago: factura.fechaVtoPago,
                        MonId: factura.monId,
                        MonCotiz: factura.monCotiz,
                        CbtesAsoc: factura.cbtesAsoc,
                        Tributos: factura.tributos,
                        Iva: factura.iva
                    }
                }
            }
        };
        return this.callWsfe('FECAESolicitar', params);


    }

    /**
     * Consulta los datos de un comprobante previamente autorizado.
     * @param tipoComprobante Tipo de comprobante.
     * @param puntoVenta Punto de venta.
     * @param numeroComprobante Número de comprobante.
     * @returns Promise con la respuesta ArcaResponse conteniendo los datos del comprobante.
     */
    // async consultarComprobante(tipoComprobante: number, puntoVenta: number, numeroComprobante: number): Promise<ArcaResponse> {
    //     const params = {
    //         FeCompConsReq: {
    //             PtoVta: puntoVenta,
    //             CbteTipo: tipoComprobante,
    //             CbteNro: numeroComprobante
    //         }
    //     };
    //     return this.callWsfe('FECompConsultar', params);
    // }

    // // === MÉTODOS DE CONFIGURACIÓN ===

    // /**
    //  * Obtiene la lista de puntos de venta habilitados para el contribuyente.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getPuntosVenta(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetPtosVenta', {});
    // }

    // /**
    //  * Obtiene la lista de tipos de comprobante disponibles.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getTiposComprobante(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetTiposCbte', {});
    // }

    // /**
    //  * Obtiene la lista de tipos de documento disponibles.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getTiposDocumento(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetTiposDoc', {});
    // }

    // /**
    //  * Obtiene la lista de tipos de concepto disponibles.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getTiposConcepto(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetTiposConcepto', {});
    // }

    // /**
    //  * Obtiene la lista de tipos de moneda disponibles.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getTiposMoneda(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetTiposMonedas', {});
    // }

    // /**
    //  * Obtiene la lista de tipos de IVA disponibles.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getTiposIVA(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetTiposIva', {});
    // }

    // /**
    //  * Obtiene la lista de tipos de tributo disponibles.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getTiposTributo(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetTiposTributos', {});
    // }

    // /**
    //  * Obtiene la lista de alícuotas de IVA disponibles.
    //  * @returns Promise con la respuesta ArcaResponse.
    //  */
    // async getAlicuotasIVA(): Promise<ArcaResponse> {
    //     return this.callWsfe('FEParamGetTiposIva', {});
    // }

    // === MÉTODOS DE VALIDACIÓN ===

    /**
     * Valida los datos de una factura sin emitirla realmente.
     * @param factura Datos de la factura a validar.
     * @returns Promise con la respuesta ArcaResponse indicando si los datos son válidos.
     */
    // async validarFactura(factura: FacturaElectronica): Promise<ArcaResponse> {
    //     const params = {
    //         FeCAEReq: {
    //             FeCabReq: {
    //                 CantReg: 1,
    //                 PtoVta: factura.puntoVenta,
    //                 CbteTipo: factura.tipoComprobante
    //             },
    //             FeDetReq: {
    //                 FECAEDetRequest: {
    //                     Concepto: factura.concepto,
    //                     DocTipo: factura.tipoDocumento,
    //                     DocNro: factura.nroDocumento,
    //                     CbteDesde: factura.cbteDesde,
    //                     CbteHasta: factura.cbteHasta,
    //                     ImpTotal: factura.impTotal,
    //                     ImpTotConc: factura.impTotConc,
    //                     ImpNeto: factura.impNeto,
    //                     ImpOpEx: factura.impOpEx,
    //                     ImpIVA: factura.impIVA,
    //                     ImpTrib: factura.impTrib,
    //                     FchServDesde: factura.fechaServicioDesde,
    //                     FchServHasta: factura.fechaServicioHasta,
    //                     FchVtoPago: factura.fechaVtoPago,
    //                     MonId: factura.monId,
    //                     MonCotiz: factura.monCotiz,
    //                     CbtesAsoc: factura.cbtesAsoc,
    //                     Tributos: factura.tributos,
    //                     Iva: factura.iva
    //                 }
    //             }
    //         }
    //     };
    //     return this.callWsfe('FECAESolicitar', { ...params, soloValidar: true });
    // }

    // === MÉTODOS DE UTILIDAD ===

    /**
     * Formatea un importe a 4 decimales como lo requiere AFIP.
     * @param importe Importe a formatear.
     * @returns Importe formateado con 4 decimales.
     */
    static formatImporte(importe: number): number {
        return Math.round(importe * 10000) / 10000;
    }

    /**
     * Genera el próximo número consecutivo de comprobante disponible.
     * @param tipoComprobante Tipo de comprobante.
     * @param puntoVenta Punto de venta.
     * @returns Promise con el próximo número de comprobante.
     */
    // async getNextComprobante(tipoComprobante: number, puntoVenta: number): Promise<number> {
    //     const response = await this.getUltimoComprobante(tipoComprobante, puntoVenta);
    //     if (response.success && response.data?.FECompUltimoAutorizadoResult?.CbteNro) {
    //         return response.data.FECompUltimoAutorizadoResult.CbteNro + 1;
    //     }
    //     throw new Error('No se pudo obtener el próximo número de comprobante');
    // }
}

// === FUNCIONES HELPER ===

/**
 * Crea una instancia del cliente Arca.
 * @param credentials Credenciales para autenticación con AFIP.
 * @param demo Si es true, utiliza los endpoints de homologación; de lo contrario, producción.
 * @returns Promise con la instancia del cliente ArcaClient.
 */
export async function createArcaClient(credentials: ArcaCredentials, demo: boolean = false): Promise<ArcaClient> {
    const client = new ArcaClient(credentials, demo);
    return client;
}

// === CONSTANTES DE TIPOS ===

/** Tipos de comprobante reconocidos por AFIP */
export const ARCA_TIPOS_COMPROBANTE = {
    FACTURA_A: 1,
    NOTA_DEBITO_A: 2,
    NOTA_CREDITO_A: 3,
    FACTURA_B: 6,
    NOTA_DEBITO_B: 7,
    NOTA_CREDITO_B: 8,
    FACTURA_C: 11,
    NOTA_DEBITO_C: 12,
    NOTA_CREDITO_C: 13
};

/** Tipos de documento reconocidos por AFIP */
export const ARCA_TIPOS_DOCUMENTO = {
    CUIT: 80,
    CUIL: 86,
    CDI: 87,
    LE: 89,
    LC: 90,
    CI_EXTRANJERA: 91,
    DNI: 96
};

/** Tipos de concepto para facturación */
export const ARCA_CONCEPTOS = {
    PRODUCTOS: 1,
    SERVICIOS: 2,
    PRODUCTOS_Y_SERVICIOS: 3
};

/** Códigos de moneda */
export const ARCA_MONEDAS = {
    PESO_ARGENTINO: 'PES',
    DOLAR_ESTADOUNIDENSE: 'DOL'
};

/** Alícuotas de IVA reconocidas por AFIP */
export const ARCA_ALICUOTAS_IVA = {
    NO_GRAVADO: 1,
    EXENTO: 2,
    IVA_0: 3,
    IVA_10_5: 4,
    IVA_21: 5,
    IVA_27: 6
};