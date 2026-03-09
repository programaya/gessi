// functions/src/factura/arca/wsfe.service.ts

import { createClient } from 'soap';
import { FacturaElectronica, ArcaResponse } from './modelos';
import { ArcaError } from './errores';
import { TicketService } from './ticket.Service'

//import * as admin from 'firebase-admin'; // Asumiendo que ya estás usando admin SDK



/**
 * Crea un cliente SOAP de forma asíncrona.
 * @param url - URL del WSDL del servicio.
 * @param options - Opciones adicionales para el cliente SOAP.
 * @returns Cliente SOAP prometido.
 */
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

/**
 * Servicio para interactuar con el Web Service de Facturación Electrónica (WSFE) de AFIP.
 * Permite emitir facturas electrónicas (CAE) usando el método `FECAESolicitar`.
 */
export class WsfeService {
  // URLs oficiales de AFIP
  private readonly WSDL_WSFE_HOMO = 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL';
  private readonly WSDL_WSFE_PROD = 'https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL';

  /**
   * Constructor del servicio WSFE.
   * @param ticketService - Servicio encargado de obtener el TA (Token y Sign) desde WSAA.
   * @param esDemo - Si es `true`, usa el entorno de homologación (HOMO). Si es `false`, usa producción.
   */
  constructor(
    private ticketService: TicketService,
    private esDemo: boolean = false
  ) { }

  /**
   * Obtiene la URL del WSDL según el entorno (homologación o producción).
   */
  private get wsdlUrl(): string {
    return this.esDemo ? this.WSDL_WSFE_HOMO : this.WSDL_WSFE_PROD;
  }

  /**
   * Emite una factura electrónica y obtiene el CAE (Código de Autorización Electrónico).
   * @param factura - Objeto con los datos de la factura a emitir.
   * @returns Promesa con la respuesta estructurada (ArcaResponse).
   */
  async emitir(factura: FacturaElectronica): Promise<ArcaResponse> {
    try {
      // 1. Obtener el Token de Autorización (TA) del servicio WSAA
      const ta = await this.ticketService.obtener();

      // 2. Crear cliente SOAP con logging para depuración
      const client = await createClientAsync(this.wsdlUrl, {
        wsdl_options: { rejectUnauthorized: false }, // Necesario por certificados auto-firmados
        forceSoap12Headers: false,
        debug: true,      // Activa logs generales
        soapDebug: true   // Muestra XML de request/response
      });

      // 3. Autenticación (Auth) requerida por AFIP
      const auth = {
        Token: ta.token,
        Sign: ta.sign,
        Cuit: Number(this.ticketService['cuit']) // Asegura que sea número
      };

      // 4. Calcular CbteDesde y CbteHasta (AFIP espera 0 si no se conoce)
      const cbteDesde = factura.cbteDesde ? Number(factura.cbteDesde) : 0;
      const cbteHasta = factura.cbteHasta ? Number(factura.cbteHasta) : 0;

      // 5. Estructura correcta del request (FeCAEReq) según el WSDL de AFIP
      const feCAEReq = {
        FeCabReq: {
          CantReg: 1,
          PtoVta: Number(factura.puntoVenta),
          CbteTipo: Number(factura.tipoComprobante), // Ej: 6 = Factura B
        },
        FeDetReq: {
          FECAEDetRequest: {
            Concepto: Number(factura.concepto),           // 1=Producto, 2=Servicio, 3=Producto y Servicio
            DocTipo: Number(factura.tipoDocumento),       // 80=CUIL, 86=CUIT, 96=DNI, etc.
            DocNro: Number(factura.nroDocumento),
            CbteDesde: cbteDesde,
            CbteHasta: cbteHasta,
            CbteFch: factura.cbteFecha,                   // Formato AAAAMMDD
            ImpTotal: Number(factura.impTotal),           // Total con IVA
            ImpTotConc: Number(factura.impTotConc),       // Importe no gravado (exento)
            ImpNeto: Number(factura.impNeto),             // Base imponible
            ImpOpEx: Number(factura.impOpEx),             // Importe exento
            ImpIVA: Number(factura.impIVA),               // Total IVA
            ImpTrib: Number(factura.impTrib),             // Otros tributos
            FchServDesde: factura.fchServDesde || '',   // Solo para servicios
            FchServHasta: factura.fchServHasta || '',
            FchVtoPago: factura.fchVtoPago || '',
            MonId: factura.monId || 'PES',                // 'PES' = Pesos Argentinos
            MonCotiz: Number(factura.monCotiz) || 1.0,    // Cotización (1 para PES)
            CanMisMonExt: factura.CanMisMonExt || 'N',    // 'S' o 'N'
            CondicionIVAReceptorId: Number(factura.CondIVAReceptorId),

            // Estructura del campo IVA
            Iva: factura.iva && Array.isArray(factura.iva) && factura.iva.length > 0 ? {
              AlicIva: factura.iva.map(alicuota => ({
                Id: Number(alicuota.id), // Por ejemplo, 5 para 21%, 4 para 10.5%
                BaseImp: Number(alicuota.baseImp),
                Importe: Number(alicuota.importe)
              }))
            } : undefined, // Si no hay IVA, debería ser undefined o {} si AFIP lo requiere explícitamente, pero generalmente se omite si está vacío.


            // Campos opcionales (solo si tienen valor)
            CbtesAsoc: factura.cbtesAsoc?.length ? factura.cbtesAsoc : [],
            Tributos: factura.tributos?.length ? factura.tributos : [],
            Opcionales: factura.opcionales?.length ? factura.opcionales : [],
            Compradores: factura.compradores?.length ? factura.compradores : [],
            PeriodoAsoc: factura.PeriodoAsoc?.length ? factura.PeriodoAsoc : [],
            Actividades: factura.actividades?.length ? factura.actividades : []
          }
        }
      };

      // 🔍 Logs útiles para debugging
      console.log('🔧 [WSFE] Auth:', JSON.stringify(auth, null, 2));
      console.log('🔧 [WSFE] FeCAEReq:', JSON.stringify(feCAEReq, null, 2));

      // 6. Llamar al método FECAESolicitar del servicio SOAP
      const result = await new Promise<any>((resolve, reject) => {
        client.FECAESolicitar({ Auth: auth, FeCAEReq: feCAEReq }, (err: any, res: any) => {
          if (err) {
            console.error('❌ [WSFE] Error de conexión SOAP:', err);
            return reject(new ArcaError(
              'Error de conexión con WSFE',
              'WSFE_SOAP_ERROR',
              err.message || 'Error desconocido en SOAP',
              err
            ));
          }

          // ✅ Validar si hay un Fault en la respuesta
          if (res && res.Fault) {
            const fault = res.Fault;
            return reject(new ArcaError(
              'Error SOAP en WSFE',
              'WSFE_SOAP_FAULT',
              `${fault.faultcode} - ${fault.faultstring}`
            ));
          }

          // Validar que la respuesta tenga el resultado esperado
          if (!res || !res.FECAESolicitarResult) {
            return reject(new ArcaError(
              'Respuesta inválida del servicio WSFE',
              'WSFE_INVALID_RESPONSE',
              `${JSON.stringify(res)}`
            ));
          }

          resolve(res.FECAESolicitarResult);
        });
      });

      // 7. Extraer la respuesta del primer comprobante
      //     const caeResponse = result?.FeDetResp?.FECAEDetResponse?.[0];
      console.log("📩 Respuesta completa de AFIP:", JSON.stringify(result, null, 2));

      // === MANEJO DE LA RESPUESTA ===
      //     const cabecera = result.FeCabResp;
      const detalle = result.FeDetResp?.FECAEDetResponse?.[0];

      if (!detalle) {
        throw new ArcaError(
          'No se recibió respuesta del comprobante',
          'WSFE_NO_DETALLE',
          'No se encontró FECAEDetResponse en la respuesta'
        );
      }

      // if (!caeResponse) {
      //   throw new ArcaError(
      //     'No se recibió respuesta válida del comprobante',
      //     'WSFE_NO_CAE_RESPONSE',
      //     `${JSON.stringify(result)}`
      //   );
      // }

      // 8. Manejo de errores globales (nivel de lote)
      // if (result.Errors) {
      //   const errList = result.Errors.Err;
      //   if (errList) {
      //     const errorList = Array.isArray(errList) ? errList : [errList];
      //     const firstError = errorList[0];
      //     const afipCode = firstError.Code || firstError.ErrCode;
      //     const afipMsg = firstError.Msg || firstError.ErrMsg;

      //     throw new ArcaError(
      //       `Error global de AFIP: ${afipMsg}`,
      //       `AFIP_ERROR_${afipCode}`,
      //       afipMsg
      //     );
      //   }
      // }

      // 8. Errores globales (excluyentes) → Rechazo total
      if (result.Errors && result.Errors.Err) {
        const errs = Array.isArray(result.Errors.Err) ? result.Errors.Err : [result.Errors.Err];
        const first = errs[0];
        throw new ArcaError(
          `Error global`,
          `AFIP_ERROR_${first.Code}`,
          `${first.Code} - ${first.Msg}`
        );
      }

      // 9. Eventos (informativos)
      const eventos: string[] = [];
      if (result.Events && result.Events.Evt) {
        const evts = Array.isArray(result.Events.Evt) ? result.Events.Evt : [result.Events.Evt];
        eventos.push(...evts.map((e: any) => e.Msg || 'Evento sin mensaje'));
      }

      // 10. Observaciones (no excluyentes)
      const observaciones: string[] = [];
      if (detalle.Observaciones && detalle.Observaciones.Obs) {
        const obsList = Array.isArray(detalle.Observaciones.Obs)
          ? detalle.Observaciones.Obs
          : [detalle.Observaciones.Obs];
        observaciones.push(...obsList.map((o: any) => `${o.Code || o.CodObs}: ${o.Msg || o.Detalle}`));
      }

      // 11. Resultado del comprobante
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
            `Factura rechazada`,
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










      // 9. Manejo de errores por comprobante (Resultado !== 'A')
      // if (caeResponse.Resultado !== 'A') {
      //   const obsList = caeResponse.Observaciones?.Obs || [];
      //   const firstObs = Array.isArray(obsList) ? obsList[0] : obsList;

      //   const code = firstObs?.Code || firstObs?.CodObs || 'N/A';
      //   const detail = firstObs?.Detalle || 'Sin detalle';

      //   console.error("caeResponse", caeResponse)
      //   console.error("Resultado", caeResponse.Resultado)
      //   console.error("Observaciones", caeResponse.Observaciones)
      //   console.error("Obs", caeResponse.Observaciones.Obs)
      //   console.error("Obs[0]", caeResponse.Observaciones.Obs[0])
      //   console.error("Obs[0].Code", caeResponse.Observaciones.Obs[0].Code)
      //   console.error("Obs[0].Detalle", caeResponse.Observaciones.Obs[0].Detalle)
      //   console.error("Obs[0].CodObs", caeResponse.Observaciones.Obs[0].CodObs)
      //   console.error("detail", detail)



      //   throw new ArcaError(
      //     `Factura rechazada`,
      //     `CAE_RECHAZADA_${code}`,
      //     `${detail}`
      //   );
      // }

      // // 10. ✅ Éxito: Extraer datos del CAE
      // const cae = caeResponse.CAE;
      // const vto = this.parseAFIPDate(caeResponse.CAEFchVto);
      // const cbteNumero = caeResponse.CbteDesde;

      // return {
      //   success: true,
      //   cae,
      //   caeFechaVencimiento: vto,
      //   numero: cbteNumero,
      //   puntoVenta: factura.puntoVenta,
      //   tipoComprobante: factura.tipoComprobante,
      //   message: 'Factura emitida con éxito'
      // };

    } catch (error) {
      // Re-lanzar errores personalizados
      if (error instanceof ArcaError) throw error;

      // Registrar error inesperado
      console.error('🚨 [WSFE] Error inesperado en emitir():', error);
      throw new ArcaError(
        'Error interno al emitir factura',
        'INTERNAL_ERROR',
        error instanceof Error ? error.message : String(error),
        error
      );
    }
  }

  /**
   * Convierte una fecha en formato AFIP (AAAAMMDD como string o número) a un objeto Date.
   * @param afipDate - Fecha en formato AAAAMMDD.
   * @returns Objeto Date.
   */
  private parseAFIPDate(afipDate: string | number): Date {
    const str = String(afipDate).padStart(8, '0');
    const year = parseInt(str.substring(0, 4), 10);
    const month = parseInt(str.substring(4, 6), 10) - 1; // JS: Enero = 0
    const day = parseInt(str.substring(6, 8), 10);
    return new Date(year, month, day);
  }

  /**
   * Consulta el último número de comprobante autorizado para un punto de venta y tipo específico.
   * @param ptoVta - Punto de Venta.
   * @param cbteTipo - Tipo de Comprobante (e.g., 1 para Factura A).
   * @returns Promesa con el número del último comprobante autorizado (0 si es el primero).
   */
  async consultarUltimoComprobante(ptoVta: number, cbteTipo: number): Promise<number> {
    try {
      const ta = await this.ticketService.obtener();
      const client = await createClientAsync(this.wsdlUrl, {
        wsdl_options: { rejectUnauthorized: false },
        forceSoap12Headers: false,
        debug: true,
        soapDebug: true
      });

      const auth = {
        Token: ta.token,
        Sign: ta.sign,
        Cuit: Number(this.ticketService['cuit'])
      };

      const request = {
        Auth: auth,
        PtoVta: ptoVta,
        CbteTipo: cbteTipo
      };

      console.log('🔧 [WSFE] Consultando último autorizado - Auth:', JSON.stringify(auth));
      console.log('🔧 [WSFE] Consultando último autorizado - Request:', JSON.stringify(request));

      const result = await new Promise<any>((resolve, reject) => {
        client.FECompUltimoAutorizado(request, (err: any, res: any) => {
          if (err) {
            console.error('❌ [WSFE] Error consultando último autorizado:', err);
            return reject(new ArcaError(
              'Error de conexión consultando último comprobante',
              'WSFE_CONSULTA_ERROR',
              err.message || 'Error desconocido',
              err
            ));
          }

          if (res && res.Fault) {
            const fault = res.Fault;
            return reject(new ArcaError(
              'Error SOAP en FECompUltimoAutorizado',
              'WSFE_SOAP_FAULT',
              `${fault.faultcode} - ${fault.faultstring}`
            ));
          }

          if (!res || !res.FECompUltimoAutorizadoResult) {
            return reject(new ArcaError(
              'Respuesta inválida de FECompUltimoAutorizado',
              'WSFE_INVALID_RESPONSE',
              `${JSON.stringify(res)}`
            ));
          }

          resolve(res.FECompUltimoAutorizadoResult);
        });
      });

      console.log("📩 Respuesta de FECompUltimoAutorizado de AFIP:", JSON.stringify(result, null, 2));

      // Manejo de errores globales en la respuesta
      if (result.Errors && result.Errors.Err) {
        const errs = Array.isArray(result.Errors.Err) ? result.Errors.Err : [result.Errors.Err];
        const first = errs[0];
        throw new ArcaError(
          `Error de AFIP consultando último comprobante: ${first.Msg}`,
          `AFIP_ERROR_${first.Code}`,
          `${first.Code} - ${first.Msg}`
        );
      }

      // El número del último comprobante autorizado
      // El campo CbteNro puede no existir si no hay comprobantes registrados aún -> devuelve 0
      const ultimoNro = result.CbteNro || 0;
      console.log(`✅ Último comprobante autorizado para PtoVta ${ptoVta}, Tipo ${cbteTipo}: ${ultimoNro}`);
      return ultimoNro;

    } catch (error) {
      if (error instanceof ArcaError) throw error;
      console.error('🚨 [WSFE] Error inesperado en consultarUltimoComprobante():', error);
      throw new ArcaError(
        'Error interno consultando último comprobante',
        'INTERNAL_ERROR',
        error instanceof Error ? error.message : String(error),
        error
      );
    }
  }

}



