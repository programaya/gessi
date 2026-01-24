// functions/src/factura/arca/padron.service.ts

import { createClient } from "soap";
import {
  TicketAcceso,
  SolicitudConsultaPadronA13,
  RespuestaConsultaPadronA13,
  DatosFiscales
} from "./modelos";
import { ArcaError } from "./errores";
import { TicketService } from "./ticket.Service"; // Importamos TicketService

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
  // URLs oficiales de AFIP para WSCDCP13 (VERIFICAR ESTAS URLS CON LA DOCUMENTACIÓN OFICIAL DE AFIP)
  // Las URLs son hipotéticas, deben verificarse en la documentación oficial de AFIP para WSCDCP13
  private readonly WSDL_WSCDCP13_HOMO = "https://awshomo.afip.gov.ar/WSCDCP13/service.asmx?WSDL"; // URL HOMOLOGACIÓN - VERIFICAR
  private readonly WSDL_WSCDCP13_PROD = "https://aws.afip.gov.ar/WSCDCP13/service.asmx?WSDL";   // URL PRODUCCIÓN - VERIFICAR

  constructor(
    private ticketService: TicketService, // Recibe TicketService para obtener el TA
    private esDemo: boolean = false
  ) { }

  private get wsdlUrl(): string {
    return this.esDemo ? this.WSDL_WSCDCP13_HOMO : this.WSDL_WSCDCP13_PROD;
  }

  async consultar(solicitud: SolicitudConsultaPadronA13): Promise<RespuestaConsultaPadronA13> {
    console.log(`🔍 Consultando Padrón A13 para ${solicitud.tipoDocumento}-${solicitud.nroDocumento} (Demo: ${this.esDemo})`);

    try {
      // 1. Obtener el Token de Autorización (TA) del servicio WSAA
      const ta: TicketAcceso = await this.ticketService.obtener(); // Asume que TicketService tiene un método "obtener"

      // 2. Crear cliente SOAP para WSCDCP13
      const client = await createClientAsync(this.wsdlUrl, {
        wsdl_options: { rejectUnauthorized: false }, // Necesario por certificados auto-firmados
        forceSoap12Headers: false,
        debug: true,      // Activa logs generales
        soapDebug: true   // Muestra XML de request/response
      });

      // 3. Autenticación (Auth) requerida por WSCDCP13 (similar a otros servicios AFIP)
      const auth = {
        Token: ta.token,
        Sign: ta.sign,
        Cuit: Number(this.ticketService["cuit"]) // Asegura que sea número (esto depende de cómo expongas el CUIT en TicketService)
      };

      // 4. Preparar parámetros para la llamada SOAP específica de WSCDCP13
      // El nombre del método y la estructura del request deben verificarse en el WSDL de WSCDCP13
      // Hipotéticamente, podría ser algo como "consultarDatosContribuyente"
      const params = {
        auth: auth, // Autenticación
        docTipo: solicitud.tipoDocumento, // Tipo de documento
        docNro: Number(solicitud.nroDocumento) // Número de documento
      };

      // 5. Llamar al método específico del servicio SOAP WSCDCP13
      // El nombre del método (ej. "consultarDatosContribuyente") debe verificarse en el WSDL real
      const methodName = "consultarDatosContribuyente"; // <-- CAMBIAR SEGÚN WSDL REAL
      if (!(methodName in client)) {
        throw new ArcaError(
          "Método no encontrado en el cliente SOAP",
          "SOAP_METHOD_NOT_FOUND",
          `El método "${methodName}" no existe en el cliente generado del WSDL de WSCDCP13.`
        );
      }

      console.log("🔧 [WSCDCP13] Auth:", JSON.stringify(auth, null, 2));
      console.log("🔧 [WSCDCP13] Params:", JSON.stringify(params, null, 2)); // Ajustar según estructura real del request

      const result = await new Promise<any>((resolve, reject) => {
        // Ajustar el nombre del método y la estructura de params según el WSDL
        client[methodName](params, (err: any, res: any) => {
          if (err) {
            console.error("❌ [WSCDCP13] Error de conexión SOAP:", err);
            return reject(new ArcaError(
              "Error de conexión con WSCDCP13",
              "WSCDCP13_SOAP_ERROR",
              err.message || "Error desconocido en SOAP WSCDCP13",
              err
            ));
          }

          // ✅ Validar si hay un Fault en la respuesta SOAP
          if (res && res.Fault) {
            const fault = res.Fault;
            return reject(new ArcaError(
              "Error SOAP en WSCDCP13",
              "WSCDCP13_SOAP_FAULT",
              `${fault.faultcode} - ${fault.faultstring}`
            ));
          }

          // Validar que la respuesta tenga la estructura esperada
          // La estructura de "res" y el nombre del campo de resultado dependen del WSDL
          const resultadoCampo = "consultarDatosContribuyenteResult"; // <-- CAMBIAR SEGÚN WSDL REAL
          if (!res || !res[resultadoCampo]) { // Ajustar nombre del campo de resultado
            return reject(new ArcaError(
              "Respuesta inválida del servicio WSCDCP13",
              "WSCDCP13_INVALID_RESPONSE",
              `${JSON.stringify(res)}`
            ));
          }

          resolve(res[resultadoCampo]); // Ajustar nombre del campo de resultado
        });
      });

      console.log("📩 Respuesta completa de WSCDCP13:", JSON.stringify(result, null, 2));

      // 6. Mapear la respuesta SOAP al modelo RespuestaConsultaPadronA13 y DatosFiscales
      // ESTA PARTE ES CRÍTICA Y DEBE AJUSTARSE EXACTAMENTE A LA ESTRUCTURA DE "result"
      // obtenida del WSDL real de WSCDCP13.
      // Ejemplo hipotético (muy probable que sea diferente):
      let datosFiscales: DatosFiscales | undefined = undefined;

      if (result && result.datosGenerales) { // Ajustar según respuesta real
        const datosGen = result.datosGenerales; // Ajustar según respuesta real
        const domicilioFiscalRaw = result.domicilioFiscal?.[0]; // Asumiendo es un array, tomar el primero o el designado

        datosFiscales = {
          cuit: Number(datosGen.idPersona || solicitud.nroDocumento), // Ajustar según respuesta real
          razonSocial: datosGen.razonSocial || datosGen.nombre || datosGen.denominacion || "", // Ajustar según respuesta real
          nombre: datosGen.nombre, // Puede ser nulo si es jurídica - Ajustar según respuesta real
          apellido: datosGen.apellido, // Puede ser nulo si es jurídica - Ajustar según respuesta real
          tipoPersona: datosGen.tipoPersona || datosGen.tipo_contribuyente || "DESCONOCIDO", // Ajustar según respuesta real
          estado: datosGen.estado || datosGen.situacion_actual || "DESCONOCIDO", // Ajustar según respuesta real
          condicionIVA: datosGen.condicionIVA || datosGen.condicion_iva || "DESCONOCIDA", // Ajustar según respuesta real
          domicilioFiscal: domicilioFiscalRaw ? { // Ajustar según respuesta real
            direccion: domicilioFiscalRaw.direccion || domicilioFiscalRaw.calle || "",
            localidad: domicilioFiscalRaw.localidad || "",
            provincia: domicilioFiscalRaw.provincia || "",
            codPostal: domicilioFiscalRaw.codigoPostal || domicilioFiscalRaw.cp || ""
          } : undefined,
          fechaInicioActividades: datosGen.fechaInicioActividades ? new Date(datosGen.fechaInicioActividades) : undefined // Formato puede variar - Ajustar según respuesta real
        };
      }

      if (!datosFiscales) {
        // Si no se encontraron datos o la respuesta fue negativa, verificar si hay errores o mensajes informativos en la respuesta
        // Por ejemplo, si el contribuyente no existe, podría haber un campo de error específico.
        // Supongamos que hay un campo "error" en la respuesta SOAP si no se encuentra.
        if (result && result.error) { // Ajustar según respuesta real
          throw new ArcaError(
            "Contribuyente no encontrado o error en la respuesta",
            "CONTRIBUYENTE_NO_ENCONTRADO",
            result.error // Ajustar según respuesta real
          );
        }
        // Si no hay datos ni error explícito, se considera un fallo general
        throw new ArcaError(
          "No se recibieron datos del contribuyente",
          "WSCDCP13_NO_DATA",
          "La respuesta del servicio no contenía datos válidos."
        );
      }


      console.log(`✅ Datos fiscales obtenidos para CUIT ${datosFiscales.cuit}`);
      return {
        success: true,
        data: datosFiscales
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