// functions/src/factura/arca/padron.service.ts

import { createClient } from "soap";
import {
  TicketAcceso, // Puedes mantenerlo si lo necesitas para tipado interno, pero no se pasa externamente ahora
  SolicitudConsultaPadronA13,
  RespuestaConsultaPadronA13,
  DatosFiscales,
} from "./modelos";
import { ArcaError } from "./errores";
// Importar el nuevo servicio
import { TicketPadronService } from "./ticketPadron.service"; // Asegúrate de la ruta correcta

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

export class ConsultaPadronA13Service {
  // URLs CORRECTAS para Padrón A13 de AFIP - SIN ESPACIOS
  private readonly WSDL_PADRON_A13_HOMO = "https://awshomo.afip.gov.ar/sr-padron/webservices/personaServiceA13?WSDL"; // Quitado espacio
  private readonly WSDL_PADRON_A13_PROD = "https://aws.afip.gov.ar/sr-padron/webservices/personaServiceA13?WSDL"; // Quitado espacio

  // Cambiamos la inyección de dependencia
  constructor(
    private ticketPadronService: TicketPadronService, // Ahora inyecta TicketPadronService
    private esDemo: boolean = false
  ) { }

  private get wsdlUrl(): string {
    return this.esDemo ? this.WSDL_PADRON_A13_HOMO : this.WSDL_PADRON_A13_PROD;
  }

  async consultar(solicitud: SolicitudConsultaPadronA13): Promise<RespuestaConsultaPadronA13> {
    console.log(`🔍 Consultando Padrón A13 para ${solicitud.tipoDocumento}-${solicitud.nroDocumento} (Demo: ${this.esDemo})`);

    try {
      // 1. Obtener el Token de Autorización (TA) del servicio WSAA ESPECÍFICO para Padrón A13
      const ta: TicketAcceso = await this.ticketPadronService.obtener(); // Llama al nuevo servicio

      // 2. Crear cliente SOAP para Padrón A13
      const client = await createClientAsync(this.wsdlUrl, {
        wsdl_options: { rejectUnauthorized: false },
        forceSoap12Headers: false,
        debug: false,
        soapDebug: false,
      });

      // 3. Preparar parámetros para la llamada SOAP
      // El servicio Padrón A13 requiere estos parámetros específicos:
      const params = {
        token: ta.token,
        sign: ta.sign,
        // Corregido: Usar el CUIT del ticketPadronService
        cuitRepresentada: Number(this.ticketPadronService["cuit"]), // Accedemos al cuit del servicio inyectado
        idPersona: Number(solicitud.nroDocumento),
      };

      console.log("🔧 [Padrón A13] Parámetros de consulta:", JSON.stringify(params, null, 2));

      // 4. Llamar al método getPersona del servicio SOAP
      const result = await new Promise<any>((resolve, reject) => {
        client.getPersona(params, (err: any, res: any) => {
          if (err) {
            console.error("❌ [Padrón A13] Error de conexión SOAP:", err);

            // Manejar errores específicos de AFIP
            if (err.root && err.root.Envelope && err.root.Envelope.Body && err.root.Envelope.Body.Fault) {
              const fault = err.root.Envelope.Body.Fault;
              const faultString = fault.faultstring || fault.FaultString || "Error desconocido";

              // Errores comunes de AFIP
              if (faultString.includes("No existe persona")) {
                return reject(new ArcaError(
                  "Contribuyente no encontrado",
                  "CONTRIBUYENTE_NO_ENCONTRADO",
                  `No se encontró ningún contribuyente con el CUIT/CUIL ${solicitud.nroDocumento}`
                ));
              }

              if (faultString.includes("CUIT representada inválida")) {
                return reject(new ArcaError(
                  "CUIT representada inválida",
                  "CUIT_REPRESENTADA_INVALIDA",
                  "El CUIT de la empresa representada no es válido"
                ));
              }

              return reject(new ArcaError(
                "Error SOAP en Padrón A13",
                "PADRON_A13_SOAP_FAULT",
                faultString
              ));
            }

            return reject(new ArcaError(
              "Error de conexión con Padrón A13",
              "PADRON_A13_SOAP_ERROR",
              err.message || "Error desconocido en SOAP Padrón A13",
              err
            ));
          }

          resolve(res);
        });
      });

      console.log("📩 Respuesta completa de Padrón A13:", JSON.stringify(result, null, 2));

      // 5. Mapear la respuesta SOAP al modelo DatosFiscales
      if (!result || !result.personaReturn || !result.personaReturn.persona) {
        throw new ArcaError(
          "Respuesta inválida del servicio Padrón A13",
          "PADRON_A13_INVALID_RESPONSE",
          "La respuesta no contiene los datos esperados"
        );
      }

      const persona = result.personaReturn.persona;

      // Obtener domicilio fiscal (tipoDomicilio = "FISCAL")
      const domicilioFiscal = persona.domicilio?.find((d: any) => d.tipoDomicilio === "FISCAL") ||
        persona.domicilio?.[0] || undefined;

      const datosFiscales: DatosFiscales = {
        cuit: Number(persona.idPersona),
        razonSocial: persona.denominacion || `${persona.apellido || ""} ${persona.nombre || ""}`.trim(),
        nombre: persona.nombre || null,
        apellido: persona.apellido || null,
        tipoPersona: persona.tipoPersona || "DESCONOCIDO",
        estado: persona.estadoClave || "DESCONOCIDO",
        condicionIVA: persona.condicionIVA || "DESCONOCIDA",
        domicilioFiscal: domicilioFiscal ? {
          direccion: domicilioFiscal.direccion || "",
          localidad: domicilioFiscal.localidad || "",
          provincia: domicilioFiscal.provincia || "",
          codPostal: domicilioFiscal.codPostal || domicilioFiscal.cp || "",
        } : undefined,
        fechaInicioActividades: persona.fechaInicioActividades ?
          new Date(persona.fechaInicioActividades) : undefined,
      };

      console.log(`✅ Datos fiscales obtenidos para CUIT ${datosFiscales.cuit}`);
      return {
        success: true,
        data: datosFiscales,
      };
    } catch (error) {
      if (error instanceof ArcaError) {
        throw error;
      }
      console.error("🚨 Error inesperado consultando Padrón A13:", error);
      throw new ArcaError(
        "Error interno al consultar Padrón A13",
        "INTERNAL_ERROR",
        error instanceof Error ? error.message : String(error),
        error
      );
    }
  }
}