// functions/src/padron/services/padron-a13.service.ts

import { createClient } from 'soap';
import { TicketAcceso } from '../../core/auth/wsaa.service';
import { SolicitudConsultaPadronA13, RespuestaConsultaPadronA13, DatosFiscales } from '../models/padron-a13.model';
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

export class PadronA13Service {
    private readonly WSDL_PADRON_A13_HOMO = 'https://awshomo.afip.gov.ar/sr-padron/webservices/personaServiceA13?WSDL';
    private readonly WSDL_PADRON_A13_PROD = 'https://aws.afip.gov.ar/sr-padron/webservices/personaServiceA13?WSDL';

    constructor(
        private readonly obtenerTA: () => Promise<TicketAcceso>,
        private readonly cuitRepresentada: string,
        private readonly esDemo: boolean = false
    ) { }

    private get wsdlUrl(): string {
        return this.esDemo ? this.WSDL_PADRON_A13_HOMO : this.WSDL_PADRON_A13_PROD;
    }

    async consultar(solicitud: SolicitudConsultaPadronA13): Promise<RespuestaConsultaPadronA13> {
        console.log(`🔍 [Padrón A13] Consultando para tipoDoc=${solicitud.tipoDocumento}, nroDoc=${solicitud.nroDocumento}`);

        try {
            // 1. Obtener TA
            const ta: TicketAcceso = await this.obtenerTA();

            // 2. Crear cliente SOAP
            const client = await createClientAsync(this.wsdlUrl, {
                wsdl_options: { rejectUnauthorized: false },
                forceSoap12Headers: false,
                debug: false
            });

            // 3. Preparar parámetros - ⚠️ idPersona como STRING
            const params = {
                token: ta.token,
                sign: ta.sign,
                cuitRepresentada: this.cuitRepresentada.replace(/-/g, ''),
                idPersona: solicitud.nroDocumento.toString() // ⚠️ STRING para evitar truncamiento
            };

            console.log('🔧 [Padrón A13] Parámetros:', JSON.stringify(params, null, 2));

            // 4. Llamar al método getPersona
            const result = await new Promise<any>((resolve, reject) => {
                client.getPersona(params, (err: any, res: any) => {
                    if (err) {
                        console.error('❌ [Padrón A13] Error SOAP:', err);

                        if (err.root?.Envelope?.Body?.Fault) {
                            const fault = err.root.Envelope.Body.Fault;
                            const faultString = fault.faultstring || fault.FaultString || 'Error desconocido';

                            if (faultString.includes('No existe persona')) {
                                return reject(new ArcaError(
                                    'Contribuyente no encontrado',
                                    'CONTRIBUYENTE_NO_ENCONTRADO',
                                    `No se encontró contribuyente con documento ${solicitud.nroDocumento}`
                                ));
                            }

                            if (faultString.includes('CUIT representada inválida')) {
                                return reject(new ArcaError(
                                    'CUIT representada inválida',
                                    'CUIT_REPRESENTADA_INVALIDA',
                                    'El CUIT de la empresa representada no es válido'
                                ));
                            }

                            if (faultString.includes('Token recibido es para el servicio')) {
                                return reject(new ArcaError(
                                    'Token de acceso incorrecto',
                                    'TOKEN_SERVICIO_INCORRECTO',
                                    'El TA fue generado para un servicio diferente'
                                ));
                            }

                            return reject(new ArcaError(
                                'Error SOAP en Padrón A13',
                                'PADRON_A13_SOAP_FAULT',
                                faultString
                            ));
                        }

                        return reject(new ArcaError(
                            'Error de conexión con Padrón A13',
                            'PADRON_A13_SOAP_ERROR',
                            err.message || 'Error desconocido',
                            err
                        ));
                    }

                    resolve(res);
                });
            });

            console.log('✅ [Padrón A13] Respuesta recibida');

            // 5. Mapear respuesta - ⚠️ Estructura CORRECTA: result.persona
            if (!result || !result.persona) {
                throw new ArcaError(
                    'Respuesta inválida del servicio Padrón A13',
                    'PADRON_A13_INVALID_RESPONSE',
                    'La respuesta no contiene los datos esperados'
                );
            }

            const persona = result.persona;

            // Extraer domicilio fiscal
            const domicilios = Array.isArray(persona.domicilio) ? persona.domicilio : [persona.domicilio];
            const domicilioFiscal = domicilios.find((d: any) => d?.tipoDomicilio === 'FISCAL') || domicilios[0];

            // Extraer actividades económicas
            const actividades = Array.isArray(persona.actividad) ? persona.actividad :
                (persona.actividad ? [persona.actividad] : []);

            // Extraer impuestos
            const impuestos = Array.isArray(persona.impuesto) ? persona.impuesto :
                (persona.impuesto ? [persona.impuesto] : []);

            // Construir objeto completo
            const datosFiscales: DatosFiscales = {
                idPersona: persona.idPersona || null,
                tipoPersona: persona.tipoPersona || 'DESCONOCIDO',
                tipoClave: persona.tipoClave || null,
                numeroDocumento: persona.numeroDocumento || solicitud.nroDocumento.toString(),
                apellido: persona.apellido || null,
                nombre: persona.nombre || null,
                razonSocial: persona.denominacion || persona.razonSocial ||
                    (persona.apellido && persona.nombre ? `${persona.apellido}, ${persona.nombre}` : null),
                estadoClave: persona.estadoClave || 'DESCONOCIDO',
                fechaInicioActividades: persona.fechaInicioActividades ?
                    new Date(persona.fechaInicioActividades) : null,
                fechaCierre: persona.fechaCierre ? new Date(persona.fechaCierre) : null,
                condicionIVA: persona.condicionIVA || null,
                tipoContribuyente: persona.tipoContribuyente || null,
                domicilioFiscal: domicilioFiscal ? {
                    tipoDomicilio: domicilioFiscal.tipoDomicilio || 'FISCAL',
                    direccion: domicilioFiscal.direccion || null,
                    localidad: domicilioFiscal.localidad || null,
                    codPostal: domicilioFiscal.codPostal || null,
                    provincia: domicilioFiscal.provincia || null,
                    pais: domicilioFiscal.pais || null,
                    departamento: domicilioFiscal.departamento || null,
                    codLocalidad: domicilioFiscal.codLocalidad || null
                } : null,
                actividades: actividades.map((act: any) => ({
                    codigo: act.codigo || null,
                    descripcion: act.descripcion || null,
                    orden: act.orden || null,
                    periodoDesde: act.periodoDesde ? new Date(act.periodoDesde) : null,
                    periodoHasta: act.periodoHasta ? new Date(act.periodoHasta) : null
                })),
                impuestos: impuestos.map((imp: any) => ({
                    codigo: imp.codigo || null,
                    descripcion: imp.descripcion || null,
                    periodoDesde: imp.periodoDesde ? new Date(imp.periodoDesde) : null,
                    periodoHasta: imp.periodoHasta ? new Date(imp.periodoHasta) : null
                }))
            };

            console.log('✅ [Padrón A13] Datos fiscales mapeados');

            return {
                success: true,
                data: datosFiscales,
                error: null,
                details: null
            };

        } catch (error) {
            console.error('🔥 [Padrón A13] Error en consulta:', error);

            if (error instanceof ArcaError) {
                return {
                    success: false,
                    data: null,
                    error: error.message,
                    details: `${error.code}: ${error.details}`
                };
            }

            return {
                success: false,
                data: null,
                error: 'Error desconocido al consultar Padrón A13',
                details: (error as Error).message
            };
        }
    }
}