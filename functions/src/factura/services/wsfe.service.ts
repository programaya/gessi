// functions/src/factura/services/wsfe.service.ts
import { createClient } from 'soap';
import { TicketAcceso } from '../../core/auth/wsaa.service';
import { FacturaElectronica, ArcaResponse } from '../models/factura.model';
import { ArcaError } from '../../core/errors/arca-error';

const createClientAsync = (url: string, options: any = {}): Promise<any> => {
    return new Promise((resolve, reject) => {
        createClient(url, options, (err: Error | null, client: any) => {
            if (err) {
                reject(err);
            } else {
                resolve(client);
            }
        });
    });
};

export class WsfeService {
    private readonly WSDL_WSFE_HOMO = 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL';
    private readonly WSDL_WSFE_PROD = 'https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL';

    constructor(
        private readonly obtenerTA: () => Promise<TicketAcceso>,
        private readonly cuitRepresentada: string,
        private readonly esDemo: boolean = false
    ) { }

    private get wsdlUrl(): string {
        return this.esDemo ? this.WSDL_WSFE_HOMO : this.WSDL_WSFE_PROD;
    }

    async emitir(factura: FacturaElectronica): Promise<ArcaResponse> {
        try {
            // 1. Obtener TA
            const ta = await this.obtenerTA();

            // 2. Crear cliente SOAP
            const client = await createClientAsync(this.wsdlUrl, {
                wsdl_options: { rejectUnauthorized: false },
                forceSoap12Headers: false,
                debug: false,
                soapDebug: false
            });

            // 3. Autenticación
            const auth = {
                Token: ta.token,
                Sign: ta.sign,
                Cuit: this.cuitRepresentada.replace(/-/g, '')
            };

            // 4. Preparar request
            const feCAEReq = {
                FeCabReq: {
                    CantReg: 1,
                    PtoVta: factura.puntoVenta,
                    CbteTipo: factura.tipoComprobante
                },
                FeDetReq: {
                    FECAEDetRequest: {
                        Concepto: factura.concepto,
                        DocTipo: factura.tipoDocumento,
                        DocNro: factura.nroDocumento.toString(), // ⚠️ STRING para evitar truncamiento
                        CbteDesde: factura.cbteDesde,
                        CbteHasta: factura.cbteHasta,
                        CbteFch: factura.cbteFecha,
                        ImpTotal: factura.impTotal,
                        ImpTotConc: factura.impTotConc,
                        ImpNeto: factura.impNeto,
                        ImpOpEx: factura.impOpEx,
                        ImpIVA: factura.impIVA,
                        ImpTrib: factura.impTrib,
                        FchServDesde: factura.fchServDesde || '',
                        FchServHasta: factura.fchServHasta || '',
                        FchVtoPago: factura.fchVtoPago || '',
                        MonId: factura.monId || 'PES',
                        MonCotiz: factura.monCotiz || 1.0,
                        CanMisMonExt: factura.CanMisMonExt || 'S',
                        CondicionIVAReceptorId: factura.CondIVAReceptorId,
                        CondicionIVAReceptorDesc: factura.CondIVAReceptorDesc,

                        // Campos opcionales
                        CbtesAsoc: factura.cbtesAsoc?.length ? factura.cbtesAsoc : [],
                        Tributos: factura.tributos?.length ? factura.tributos : [],
                        Iva: factura.iva?.length ? factura.iva : [],
                        Opcionales: factura.opcionales?.length ? factura.opcionales : [],
                        Compradores: factura.compradores?.length ? factura.compradores : [],
                        PeriodoAsoc: factura.PeriodoAsoc?.length ? factura.PeriodoAsoc : [],
                        Actividades: factura.actividades?.length ? factura.actividades : []
                    }
                }
            };

            console.log('🔧 [WSFE] Auth:', JSON.stringify(auth, null, 2));
            console.log('🔧 [WSFE] FeCAEReq:', JSON.stringify(feCAEReq, null, 2));

            // 5. Llamar al método FECAESolicitar
            const result = await new Promise<any>((resolve, reject) => {
                client.FECAESolicitar({ Auth: auth, FeCAEReq: feCAEReq }, (err: any, res: any) => {
                    if (err) {
                        console.error('❌ [WSFE] Error SOAP:', err);
                        return reject(new ArcaError(
                            'Error de conexión con WSFE',
                            'WSFE_SOAP_ERROR',
                            err.message || 'Error desconocido',
                            err
                        ));
                    }

                    if (res && res.Fault) {
                        const fault = res.Fault;
                        return reject(new ArcaError(
                            'Error SOAP en WSFE',
                            'WSFE_SOAP_FAULT',
                            `${fault.faultcode} - ${fault.faultstring}`
                        ));
                    }

                    if (!res || !res.FECAESolicitarResult) {
                        return reject(new ArcaError(
                            'Respuesta inválida del servicio WSFE',
                            'WSFE_INVALID_RESPONSE',
                            JSON.stringify(res)
                        ));
                    }

                    resolve(res.FECAESolicitarResult);
                });
            });

            console.log('📩 Respuesta completa de AFIP:', JSON.stringify(result, null, 2));

            // 6. Extraer detalle del comprobante
            const detalle = result.FeDetResp?.FECAEDetResponse?.[0];

            if (!detalle) {
                throw new ArcaError(
                    'No se recibió respuesta del comprobante',
                    'WSFE_NO_DETALLE',
                    'No se encontró FECAEDetResponse en la respuesta'
                );
            }

            // 7. Errores globales
            if (result.Errors && result.Errors.Err) {
                const errs = Array.isArray(result.Errors.Err) ? result.Errors.Err : [result.Errors.Err];
                const first = errs[0];
                throw new ArcaError(
                    'Error global',
                    `AFIP_ERROR_${first.Code}`,
                    `${first.Code} - ${first.Msg}`
                );
            }

            // 8. Eventos (informativos)
            const eventos: string[] = [];
            if (result.Events && result.Events.Evt) {
                const evts = Array.isArray(result.Events.Evt) ? result.Events.Evt : [result.Events.Evt];
                eventos.push(...evts.map((e: any) => e.Msg || 'Evento sin mensaje'));
            }

            // 9. Observaciones
            const observaciones: string[] = [];
            if (detalle.Observaciones && detalle.Observaciones.Obs) {
                const obsList = Array.isArray(detalle.Observaciones.Obs)
                    ? detalle.Observaciones.Obs
                    : [detalle.Observaciones.Obs];
                observaciones.push(...obsList.map((o: any) => `${o.Code || o.CodObs}: ${o.Msg || o.Detalle}`));
            }

            // 10. Resultado del comprobante
            switch (detalle.Resultado) {
                case 'A': // Aprobado
                    const cae = detalle.CAE;
                    const vto = this.parseAFIPDate(detalle.CAEFchVto);
                    const cbteNumero = detalle.CbteDesde;

                    return {
                        success: true,
                        cae,
                        caeFechaVencimiento: vto,
                        numero: cbteNumero,
                        puntoVenta: factura.puntoVenta,
                        tipoComprobante: factura.tipoComprobante,
                        message: 'Factura emitida con éxito',
                        observaciones: observaciones.length > 0 ? observaciones : undefined,
                        eventos: eventos.length > 0 ? eventos : undefined
                    };

                case 'R': // Rechazado
                    const motivoRechazo = observaciones.length > 0
                        ? observaciones[0]
                        : 'Rechazo sin motivo detallado';

                    throw new ArcaError(
                        'Factura rechazada',
                        'CAE_RECHAZADA',
                        motivoRechazo
                    );

                case 'P': // Aprobado con observaciones
                    const caeParcial = detalle.CAE;
                    const vtoParcial = this.parseAFIPDate(detalle.CAEFchVto);
                    const cbteNumParcial = detalle.CbteDesde;

                    console.warn('⚠️ Factura aprobada con observaciones:', observaciones);

                    return {
                        success: true,
                        cae: caeParcial,
                        caeFechaVencimiento: vtoParcial,
                        numero: cbteNumParcial,
                        puntoVenta: factura.puntoVenta,
                        tipoComprobante: factura.tipoComprobante,
                        message: 'Factura emitida con observaciones',
                        observaciones,
                        eventos: eventos.length > 0 ? eventos : undefined
                    };

                default:
                    throw new ArcaError(
                        'Resultado desconocido del WSFE',
                        'WSFE_RESULTADO_DESCONOCIDO',
                        `${detalle.Resultado}`
                    );
            }
        } catch (error) {
            if (error instanceof ArcaError) throw error;

            console.error('🚨 [WSFE] Error inesperado:', error);
            throw new ArcaError(
                'Error interno al emitir factura',
                'INTERNAL_ERROR',
                error instanceof Error ? error.message : String(error),
                error
            );
        }
    }

    /**
     * Convierte fecha AFIP (AAAAMMDD) a Date
     */
    private parseAFIPDate(afipDate: string | number): Date {
        const str = String(afipDate).padStart(8, '0');
        const year = parseInt(str.substring(0, 4), 10);
        const month = parseInt(str.substring(4, 6), 10) - 1;
        const day = parseInt(str.substring(6, 8), 10);
        return new Date(year, month, day);
    }
}