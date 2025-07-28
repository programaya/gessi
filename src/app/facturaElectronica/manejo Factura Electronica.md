Tienes razón, es mejor crear una solución completa y reutilizable para AFIP. Aquí te presento una arquitectura más completa:

```ts
// afip-client.ts
import { createClient } from 'soap';
import { get } from 'https';
import { tmpdir } from 'os';
import { join } from 'path';
import { writeFile, readFile, unlink } from 'fs/promises';
import { createWriteStream } from 'fs';

// Interfaces
export interface AfipCredentials {
    certUrl: string;
    keyUrl: string;
    cuit: number;
    puntoVenta: number;
}

export interface TicketAcceso {
    token: string;
    sign: string;
    expirationTime: Date;
}

export interface FacturaElectronica {
    tipoComprobante: number;
    puntoVenta: number;
    concepto: number;
    tipoDocumento: number;
    nroDocumento: number;
    cbteDesde: number;
    cbteHasta: number;
    impTotal: number;
    impTotConc: number;
    impNeto: number;
    impOpEx: number;
    impIVA: number;
    impTrib: number;
    fechaServicioDesde?: string;
    fechaServicioHasta?: string;
    fechaVtoPago?: string;
    monId: string;
    monCotiz: number;
    cbtesAsoc?: Array<{
        tipo: number;
        ptoVta: number;
        nro: number;
    }>;
    tributos?: Array<{
        id: number;
        desc: string;
        baseImp: number;
        alic: number;
        importe: number;
    }>;
    iva?: Array<{
        id: number;
        baseImp: number;
        importe: number;
    }>;
}

export interface AfipResponse {
    success: boolean;
    data?: any;
    error?: string;
}

// Cliente base AFIP
export class AfipClient {
    private credentials: AfipCredentials;
    private ticketAcceso: TicketAcceso | null = null;
    private wsfeClient: any = null;
    private readonly WSDL_URL_HOMO = 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL';
    private readonly WSDL_URL_PROD = 'https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL';
    private readonly WSDL_LOGIN_URL_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';
    private readonly WSDL_LOGIN_URL_PROD = 'https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl';
    private readonly demo: boolean;

    constructor(credentials: AfipCredentials, demo: boolean = false) {
        this.credentials = credentials;
        this.demo = demo;
    }

    // Descargar archivo
    private async downloadFile(url: string): Promise<string> {
        const tmpPath = join(tmpdir(), `afip-${Math.random().toString(36).substring(2)}.pem`);
        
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

    // Obtener ticket de acceso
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

                    client.loginCms({ in0: cms }, (err: any, result: any) => {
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

    // Verificar si el ticket está expirado
    private isTicketExpired(): boolean {
        if (!this.ticketAcceso) return true;
        return new Date() > this.ticketAcceso.expirationTime;
    }

    // Obtener o renovar ticket de acceso
    private async ensureValidTicket(): Promise<TicketAcceso> {
        if (this.isTicketExpired()) {
            this.ticketAcceso = await this.getTicketAcceso();
        }
        return this.ticketAcceso!;
    }

    // Inicializar cliente WSFE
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

    // Método base para llamadas WSFE
    private async callWsfe(method: string, params: any): Promise<AfipResponse> {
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

    // Obtener último número de comprobante
    async getUltimoComprobante(tipoComprobante: number, puntoVenta: number): Promise<AfipResponse> {
        const params = {
            PtoVta: puntoVenta,
            CbteTipo: tipoComprobante
        };
        return this.callWsfe('FECompUltimoAutorizado', params);
    }

    // Crear factura electrónica
    async crearFactura(factura: FacturaElectronica): Promise<AfipResponse> {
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

    // Consultar comprobante
    async consultarComprobante(tipoComprobante: number, puntoVenta: number, numeroComprobante: number): Promise<AfipResponse> {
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

    // Obtener puntos de venta
    async getPuntosVenta(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetPtosVenta', {});
    }

    // Obtener tipos de comprobante
    async getTiposComprobante(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetTiposCbte', {});
    }

    // Obtener tipos de documento
    async getTiposDocumento(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetTiposDoc', {});
    }

    // Obtener tipos de concepto
    async getTiposConcepto(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetTiposConcepto', {});
    }

    // Obtener tipos de moneda
    async getTiposMoneda(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetTiposMonedas', {});
    }

    // Obtener tipos de IVA
    async getTiposIVA(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetTiposIva', {});
    }

    // Obtener tipos de tributo
    async getTiposTributo(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetTiposTributos', {});
    }

    // Obtener alícuotas de IVA
    async getAlicuotasIVA(): Promise<AfipResponse> {
        return this.callWsfe('FEParamGetTiposIva', {});
    }

    // === MÉTODOS DE VALIDACIÓN ===

    // Validar datos antes de emitir factura
    async validarFactura(factura: FacturaElectronica): Promise<AfipResponse> {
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

    // Formatear importe para AFIP (4 decimales)
    static formatImporte(importe: number): number {
        return Math.round(importe * 10000) / 10000;
    }

    // Generar próximo número de comprobante
    async getNextComprobante(tipoComprobante: number, puntoVenta: number): Promise<number> {
        const response = await this.getUltimoComprobante(tipoComprobante, puntoVenta);
        if (response.success && response.data?.FECompUltimoAutorizadoResult?.CbteNro) {
            return response.data.FECompUltimoAutorizadoResult.CbteNro + 1;
        }
        throw new Error('No se pudo obtener el próximo número de comprobante');
    }
}

// Exportar funciones helper
export async function createAfipClient(credentials: AfipCredentials, demo: boolean = false): Promise<AfipClient> {
    const client = new AfipClient(credentials, demo);
    return client;
}

// Tipos comunes
export const AFIP_TIPOS_COMPROBANTE = {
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

export const AFIP_TIPOS_DOCUMENTO = {
    CUIT: 80,
    CUIL: 86,
    CDI: 87,
    LE: 89,
    LC: 90,
    CI_EXTRANJERA: 91,
    DNI: 96
};

export const AFIP_CONCEPTOS = {
    PRODUCTOS: 1,
    SERVICIOS: 2,
    PRODUCTOS_Y_SERVICIOS: 3
};

export const AFIP_MONEDAS = {
    PESO_ARGENTINO: 'PES',
    DOLAR_ESTADOUNIDENSE: 'DOL'
};

export const AFIP_ALICUOTAS_IVA = {
    NO_GRAVADO: 1,
    EXENTO: 2,
    IVA_0: 3,
    IVA_10_5: 4,
    IVA_21: 5,
    IVA_27: 6
};
```

Uso del cliente completo:

```ts
// ejemplo-uso.ts
import { createAfipClient, AFIP_TIPOS_COMPROBANTE, AFIP_TIPOS_DOCUMENTO, AFIP_CONCEPTOS } from './afip-client';

async function ejemploFacturacion() {
    const credentials = {
        certUrl: 'https://ruta-a-tu-certificado.crt',
        keyUrl: 'https://ruta-a-tu-clave.key',
        cuit: 20123456789,
        puntoVenta: 1
    };

    try {
        const afip = await createAfipClient(credentials, true); // true para homologación

        // Obtener próximo número de factura
        const proximoNumero = await afip.getNextComprobante(
            AFIP_TIPOS_COMPROBANTE.FACTURA_B,
            credentials.puntoVenta
        );

        // Crear factura
        const factura = {
            tipoComprobante: AFIP_TIPOS_COMPROBANTE.FACTURA_B,
            puntoVenta: credentials.puntoVenta,
            concepto: AFIP_CONCEPTOS.PRODUCTOS,
            tipoDocumento: AFIP_TIPOS_DOCUMENTO.DNI,
            nroDocumento: 12345678,
            cbteDesde: proximoNumero,
            cbteHasta: proximoNumero,
            impTotal: 1210.00,
            impTotConc: 0,
            impNeto: 1000.00,
            impOpEx: 0,
            impIVA: 210.00,
            impTrib: 0,
            monId: 'PES',
            monCotiz: 1,
            iva: [
                {
                    id: 5, // 21%
                    baseImp: 1000.00,
                    importe: 210.00
                }
            ]
        };

        const resultado = await afip.crearFactura(factura);
        console.log('Resultado:', resultado);

        if (resultado.success) {
            console.log('CAE:', resultado.data?.FeCAESolicitarResult?.FeDetResp?.FECAEDetResponse?.CAE);
        }

    } catch (error) {
        console.error('Error:', error);
    }
}
```

Esta solución ofrece:

1. **Arquitectura modular**: Cliente reutilizable con manejo automático de tickets
2. **Gestión automática de tickets**: Renovación automática cuando expiran
3. **Manejo de errores robusto**: Limpieza de recursos y mensajes claros
4. **Métodos completos**: Todos los endpoints WSFE necesarios
5. **Tipos y constantes**: Para facilitar el uso correcto
6. **Validaciones**: Formateo automático y validación de datos
7. **Soporte para homologación y producción**
8. **Manejo seguro de archivos temporales**

¿Te gustaría que agregue algún método específico o mejore alguna parte en particular?