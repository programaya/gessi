// functions/src/factura/arca/wsfe.service.ts
import {createClient} from "soap";
import {FacturaElectronica, ArcaResponse} from "./modelos";
import {ArcaError} from "./errores";
import {TicketService} from "./ticket.Service";

/**
 * Crea un cliente SOAP de forma asíncrona.
 * @param {string} url - URL del WSDL del servicio.
 * @param {Record<string, unknown>} options - Opciones adicionales.
 * @return {Promise<unknown>} Cliente SOAP prometido.
 */
function createSoapClient(
  url: string,
  options: Record<string, unknown> = {}
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    createClient(url, options, (err, client) => {
      if (err) {
        reject(err);
      } else {
        resolve(client);
      }
    });
  });
}

/**
 * Servicio para interactuar con WSFE de AFIP.
 */
export class WsfeService {
  private readonly WSDL_WSFE_HOMO =
    "https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL";
  private readonly WSDL_WSFE_PROD =
    "https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL";

  /**
   * Constructor del servicio WSFE.
   * @param {TicketService} ticketService - Servicio para obtener TA.
   * @param {boolean} esDemo - Entorno de homologación o producción.
   * @return {void}
   */
  constructor(
    private ticketService: TicketService,
    private esDemo: boolean = false
  ) {}

  /**
   * Obtiene la URL del WSDL según el entorno.
   * @return {string} URL del WSDL.
   */
  private get wsdlUrl(): string {
    return this.esDemo ? this.WSDL_WSFE_HOMO : this.WSDL_WSFE_PROD;
  }

  /**
   * Emite una factura electrónica y obtiene el CAE.
   * @param {FacturaElectronica} factura - Datos de la factura.
   * @return {Promise<ArcaResponse>} Respuesta estructurada.
   */
  async emitir(factura: FacturaElectronica): Promise<ArcaResponse> {
    try {
      const ta = await this.ticketService.obtener();
      const client = await createSoapClient(this.wsdlUrl, {
        wsdl_options: {rejectUnauthorized: false},
        forceSoap12Headers: false,
        debug: true,
        soapDebug: true,
      });

      const auth = {
        Token: ta.token,
        Sign: ta.sign,
        Cuit: Number(this.ticketService.cuit),
      };

      // Preparar valores para evitar ternarios
      let cbteDesde = 0;
      if (factura.cbteDesde !== undefined) {
        cbteDesde = Number(factura.cbteDesde);
      }

      let cbteHasta = 0;
      if (factura.cbteHasta !== undefined) {
        cbteHasta = Number(factura.cbteHasta);
      }

      let monCotiz = 1.0;
      if (factura.monCotiz !== undefined) {
        monCotiz = Number(factura.monCotiz);
      }

      const feCAEReq = {
        FeCabReq: {
          CantReg: 1,
          PtoVta: Number(factura.puntoVenta),
          CbteTipo: Number(factura.tipoComprobante),
        },
        FeDetReq: {
          FECAEDetRequest: {
            Concepto: Number(factura.concepto),
            DocTipo: Number(factura.tipoDocumento),
            DocNro: Number(factura.nroDocumento),
            CbteDesde: cbteDesde,
            CbteHasta: cbteHasta,
            CbteFch: factura.cbteFecha,
            ImpTotal: Number(factura.impTotal),
            ImpTotConc: Number(factura.impTotConc),
            ImpNeto: Number(factura.impNeto),
            ImpOpEx: Number(factura.impOpEx),
            ImpTrib: Number(factura.impTrib),
            ImpIVA: Number(factura.impIVA),
            FchServDesde: factura.fchServDesde || "",
            FchServHasta: factura.fchServHasta || "",
            FchVtoPago: factura.fchVtoPago || "",
            MonId: factura.monId || "PES",
            MonCotiz: monCotiz,
            CanMisMonExt: factura.CanMisMonExt || "S",
            CondicionIVAReceptorId: Number(
              factura.CondIVAReceptorId
            ),
            CbtesAsoc: factura.cbtesAsoc || [],
            Tributos: factura.tributos || [],
            Iva: factura.iva || [],
            Opcionales: factura.opcionales || [],
            Compradores: factura.compradores || [],
            Actividades: factura.actividades || [],
          },
        },
      };

      const result = await new Promise<Record<string, unknown>>(
        (resolve, reject) => {
          const soapClient = client as Record<string, unknown>;
          soapClient.FECAESolicitar(
            {Auth: auth, FeCAEReq: feCAEReq},
            (err: Error | null, res: Record<string, unknown>) => {
              if (err) {
                reject(
                  new ArcaError(
                    "Error de conexión con WSFE",
                    "WSFE_SOAP_ERROR",
                    err.message || "Error desconocido en SOAP",
                    err
                  )
                );
                return;
              }

              const fault = (res as Record<string, unknown>).Fault;
              if (fault) {
                const f = fault as Record<string, unknown>;
                reject(
                  new ArcaError(
                    "Error SOAP en WSFE",
                    "WSFE_SOAP_FAULT",
                    `${f.faultcode} - ${f.faultstring}`
                  )
                );
                return;
              }

              const responseResult = (res as Record<string, unknown>)
                .FECAESolicitarResult;
              if (!responseResult) {
                reject(
                  new ArcaError(
                    "Respuesta inválida del servicio WSFE",
                    "WSFE_INVALID_RESPONSE",
                    JSON.stringify(res)
                  )
                );
                return;
              }

              resolve(responseResult);
            }
          );
        }
      );

      const feDetResp = (result as Record<string, unknown>).FeDetResp;
      if (!feDetResp) {
        throw new ArcaError(
          "No se recibió respuesta del comprobante",
          "WSFE_NO_DETALLE",
          "FeDetResp ausente en la respuesta"
        );
      }

      const detArray = (feDetResp as Record<string, unknown>)
        .FECAEDetResponse;
      if (!Array.isArray(detArray) || detArray.length === 0) {
        throw new ArcaError(
          "No se recibió respuesta del comprobante",
          "WSFE_NO_DETALLE",
          "FECAEDetResponse vacío o no es array"
        );
      }

      const detalle = detArray[0] as Record<string, unknown>;

      // Errores globales
      const errors = (result as Record<string, unknown>).Errors;
      if (errors && (errors as Record<string, unknown>).Err) {
        const errList = (errors as Record<string, unknown>).Err;
        const errs = Array.isArray(errList) ? errList : [errList];
        const first = errs[0] as Record<string, unknown>;
        throw new ArcaError(
          "Error global",
          `AFIP_ERROR_${first.Code}`,
          `${first.Code} - ${first.Msg}`
        );
      }

      // Eventos
      const eventos: string[] = [];
      const events = (result as Record<string, unknown>).Events;
      if (events && (events as Record<string, unknown>).Evt) {
        const evtList = (events as Record<string, unknown>).Evt;
        const evts = Array.isArray(evtList) ? evtList : [evtList];
        for (const e of evts) {
          const msg = (e as Record<string, unknown>).Msg;
          eventos.push(String(msg || "Evento sin mensaje"));
        }
      }

      // Observaciones
      const observaciones: string[] = [];
      const obsList = (detalle as Record<string, unknown>).Observaciones?.Obs;
      if (obsList) {
        const list = Array.isArray(obsList) ? obsList : [obsList];
        for (const o of list) {
          const code = (o as Record<string, unknown>).Code;
          const msg = (o as Record<string, unknown>).Msg;
          observaciones.push(`${code}: ${msg}`);
        }
      }

      const resultado = (detalle as Record<string, unknown>).Resultado as string;
      switch (resultado) {
        case "A":
          return {
            success: true,
            cae: (detalle as Record<string, unknown>).CAE as string,
          caeFechaVencimiento: this.parseAFIPDate(
            (detalle as Record<string, unknown>).CAEFchVto as string
          ),
          numero: (detalle as Record<string, unknown>).CbteDesde as number,
          puntoVenta: factura.puntoVenta,
          tipoComprobante: factura.tipoComprobante,
          message: "Factura emitida con éxito",
          observaciones: observaciones.length > 0 ? 
            observaciones : undefined,
          eventos: eventos.length > 0 ? eventos : undefined,
        };

      case "R":
        throw new ArcaError(
          "Factura rechazada",
          "CAE_RECHAZADA",
          observaciones.length > 0 ?
            observaciones[0] : "Rechazo sin motivo detallado"
        );

      case "P":
        console.warn(
          "⚠️ Factura aprobada con observaciones:",
          observaciones
        );
        return {
          success: true,
          cae: (detalle as Record<string, unknown>).CAE as string,
          caeFechaVencimiento: this.parseAFIPDate(
            (detalle as Record<string, unknown>).CAEFchVto as string
          ),
          numero: (detalle as Record<string, unknown>).CbteDesde as number,
          puntoVenta: factura.puntoVenta,
          tipoComprobante: factura.tipoComprobante,
          message: "Factura emitida con observaciones",
          observaciones,
          eventos: eventos.length > 0 ? eventos : undefined,
        };

      default:
        throw new ArcaError(
          "Resultado desconocido del WSFE",
          "WSFE_RESULTADO_DESCONOCIDO",
          String(resultado)
        );
      }
    } catch (error) {
      if (error instanceof ArcaError) {
        throw error;
      }
      throw new ArcaError(
        "Error interno al emitir factura",
        "INTERNAL_ERROR",
        error instanceof Error ? error.message : String(error),
        error
      );
    }
  }

  /**
   * Convierte fecha AAAAMMDD a Date.
   * @param {string | number} afipDate - Fecha en formato AAAAMMDD.
   * @return {Date} Objeto Date.
   */
  private parseAFIPDate(afipDate: string | number): Date {
    const str = String(afipDate).padStart(8, "0");
    const year = parseInt(str.substring(0, 4), 10);
    const month = parseInt(str.substring(4, 6), 10) - 1;
    const day = parseInt(str.substring(6, 8), 10);
    return new Date(year, month, day);
  }
}
