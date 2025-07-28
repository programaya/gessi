import { createClient } from 'soap';
import { get } from 'https';
import { tmpdir } from 'os';
import { join } from 'path';
import { readFile, unlink } from 'fs/promises';
import { createWriteStream } from 'fs';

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

    /**
     * Constructor del cliente Arca.
     * @param credentials Credenciales para autenticación con AFIP.
     * @param demo Si es true, utiliza los endpoints de homologación; de lo contrario, producción.
     */
    constructor(credentials: ArcaCredentials, demo: boolean = false) {
        this.credentials = credentials;
        this.demo = demo;
    }

    /**
     * Descarga un archivo desde una URL y lo guarda temporalmente.
     * @param url URL del archivo a descargar.
     * @returns Ruta del archivo temporal donde se guardó.
     */
    private async downloadFile(url: string): Promise<string> {
        const tmpPath = join(tmpdir(), `arca-${Math.random().toString(36).substring(2)}.pem`);
        return new Promise<string>((resolve, reject) => {
            const fileStream = createWriteStream(tmpPath);
            get(url, (response) => {
                response.pipe(fileStream);
                fileStream.on('finish', () => {
                    resolve(tmpPath);
                });
                fileStream.on('error', (err) => {
                    reject(err);
                });
            }).on('error', (err) => {
                reject(err);
            });
        });
    }

    /**
     * Obtiene un nuevo Ticket de Acceso (TA) del servicio WSAA de AFIP.
     * @returns Promise con el nuevo ticket de acceso.
     */
    private async getTicketAcceso(): Promise<TicketAcceso> {
        const certPath = await this.downloadFile(this.credentials.certUrl);
        const keyPath = await this.downloadFile(this.credentials.keyUrl);
        try {
            const cert = await readFile(certPath, 'utf8');
            const key = await readFile(keyPath, 'utf8');
            // Eliminar archivos temporales
            await unlink(certPath);
            await unlink(keyPath);

            return new Promise((resolve, reject) => {
                const loginUrl = this.demo ? this.WSDL_LOGIN_URL_HOMO : this.WSDL_LOGIN_URL_PROD;
                createClient(loginUrl, {
                    wsdl_options: {
                        cert: cert,
                        key: key,
                        rejectUnauthorized: false
                    }
                }, (err, client) => {
                    if (err) return reject(err);
                    const uniqueId = Math.floor(Date.now() / 1000);
                    const generationTime = new Date(Date.now() - 60 * 1000).toISOString();
                    const expirationTime = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
                    const cms = `
<?xml version="1.0" encoding="UTF-8"?>
<loginTicketRequest version="1.0">
<header>
<uniqueId>${uniqueId}</uniqueId>
<generationTime>${generationTime}</generationTime>
<expirationTime>${expirationTime}</expirationTime>
</header>
<service>wsfe</service>
</loginTicketRequest>
                    `.trim();
                    client['loginCms']({ in0: cms }, (err: any, result: any) => {
                        if (err) return reject(err);
                        const taXml = result.loginCmsReturn;
                        const tokenMatch = taXml.match(/<token>([\s\S]*?)<\/token>/);
                        const signMatch = taXml.match(/<sign>([\s\S]*?)<\/sign>/);
                        const token = tokenMatch ? tokenMatch[1] : null;
                        const sign = signMatch ? signMatch[1] : null;
                        if (!token || !sign) {
                            return reject(new Error("No se pudieron extraer token o sign del TA"));
                        }
                        resolve({
                            token,
                            sign,
                            expirationTime: new Date(expirationTime)
                        });
                    });
                });
            });
        } catch (error) {
            // Limpiar archivos temporales en caso de error
            try {
                await unlink(certPath);
                await unlink(keyPath);
            } catch (e) {
                // Ignorar errores al limpiar
            }
            throw error;
        }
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
        if (this.isTicketExpired()) {
            this.ticketAcceso = await this.getTicketAcceso();
        }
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
            return new Promise((resolve, reject) => {
                client[method](fullParams, (err: any, result: any) => {
                    if (err) {
                        resolve({
                            success: false,
                            error: err.message || 'Error en llamada WSFE'
                        });
                    } else {
                        resolve({
                            success: true,
                            data: result
                        });
                    }
                });
            });
        } catch (error: any) {
            return {
                success: false,
                error: error.message || 'Error desconocido'
            };
        }
    }

    // === MÉTODOS DE FACTURACIÓN ELECTRÓNICA ===

    /**
     * Obtiene el último número de comprobante autorizado para un tipo y punto de venta específico.
     * @param tipoComprobante Código del tipo de comprobante.
     * @param puntoVenta Punto de venta.
     * @returns Promise con la respuesta ArcaResponse conteniendo el último número.
     */
    async getUltimoComprobante(tipoComprobante: number, puntoVenta: number): Promise<ArcaResponse> {
        const params = {
            PtoVta: puntoVenta,
            CbteTipo: tipoComprobante
        };
        return this.callWsfe('FECompUltimoAutorizado', params);
    }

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
    async consultarComprobante(tipoComprobante: number, puntoVenta: number, numeroComprobante: number): Promise<ArcaResponse> {
        const params = {
            FeCompConsReq: {
                PtoVta: puntoVenta,
                CbteTipo: tipoComprobante,
                CbteNro: numeroComprobante
            }
        };
        return this.callWsfe('FECompConsultar', params);
    }

    // === MÉTODOS DE CONFIGURACIÓN ===

    /**
     * Obtiene la lista de puntos de venta habilitados para el contribuyente.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getPuntosVenta(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetPtosVenta', {});
    }

    /**
     * Obtiene la lista de tipos de comprobante disponibles.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getTiposComprobante(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetTiposCbte', {});
    }

    /**
     * Obtiene la lista de tipos de documento disponibles.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getTiposDocumento(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetTiposDoc', {});
    }

    /**
     * Obtiene la lista de tipos de concepto disponibles.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getTiposConcepto(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetTiposConcepto', {});
    }

    /**
     * Obtiene la lista de tipos de moneda disponibles.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getTiposMoneda(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetTiposMonedas', {});
    }

    /**
     * Obtiene la lista de tipos de IVA disponibles.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getTiposIVA(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetTiposIva', {});
    }

    /**
     * Obtiene la lista de tipos de tributo disponibles.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getTiposTributo(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetTiposTributos', {});
    }

    /**
     * Obtiene la lista de alícuotas de IVA disponibles.
     * @returns Promise con la respuesta ArcaResponse.
     */
    async getAlicuotasIVA(): Promise<ArcaResponse> {
        return this.callWsfe('FEParamGetTiposIva', {});
    }

    // === MÉTODOS DE VALIDACIÓN ===

    /**
     * Valida los datos de una factura sin emitirla realmente.
     * @param factura Datos de la factura a validar.
     * @returns Promise con la respuesta ArcaResponse indicando si los datos son válidos.
     */
    async validarFactura(factura: FacturaElectronica): Promise<ArcaResponse> {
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
        return this.callWsfe('FECAESolicitar', { ...params, soloValidar: true });
    }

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
    async getNextComprobante(tipoComprobante: number, puntoVenta: number): Promise<number> {
        const response = await this.getUltimoComprobante(tipoComprobante, puntoVenta);
        if (response.success && response.data?.FECompUltimoAutorizadoResult?.CbteNro) {
            return response.data.FECompUltimoAutorizadoResult.CbteNro + 1;
        }
        throw new Error('No se pudo obtener el próximo número de comprobante');
    }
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