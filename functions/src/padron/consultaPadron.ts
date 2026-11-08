/**
 * Responsabilidad: implementación de consultaPadron dentro de functions/src/padron.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// functions/src/padron/consultaPadron.ts

import { onRequest } from "firebase-functions/v2/https";
import { Request, Response } from "express";
// Importar nuevos elementos, incluyendo el nuevo servicio
import { ConsultaPadronA13Service } from "../factura/arca/padron.service";
import { TicketPadronService } from "../factura/arca/ticketPadron.service"; // Importar el nuevo servicio
import { SolicitudConsultaPadronA13, RespuestaConsultaPadronA13 } from "../factura/arca/modelos";
import { ArcaError } from "../factura/arca/errores";

export const obtieneDatosFiscales = onRequest({ cors: true },
  async (req: Request, res: Response) => {

    if (req.method !== "POST") {
      res.status(405).json({ error: "Método no permitido" });
      return;
    }

    const { credenciales, solicitud, demo = false } = req.body;

    if (!credenciales || !solicitud) {
      res.status(400).json({ error: "Faltan credenciales o solicitud" });
      return;
    }

    // Validar credenciales mínimas para WSAA (requerido para obtener TA)
    if (
      !credenciales.certUrl ||
      !credenciales.keyUrl ||
      !credenciales.cuit
    ) {
      res.status(400).json({
        error: "credenciales: faltan certUrl, keyUrl o cuit",
      });
      return;
    }

    if (
      solicitud.tipoDocumento === undefined ||
      solicitud.nroDocumento === undefined
    ) {
      res.status(400).json({
        error: "solicitud: faltan tipoDocumento o nroDocumento",
      });
      return;
    }

    try {
      // 1. Crear el servicio de ticket ESPECÍFICO para Padrón A13
      const ticketPadronService = new TicketPadronService(credenciales, demo); // Usar el nuevo servicio
      // 2. Crear el servicio de consulta pasando el servicio de ticket adecuado
      const consultaPadronService = new ConsultaPadronA13Service(
        ticketPadronService, // Inyectar TicketPadronService
        demo
      );

      // 3. Llamar al servicio para obtener datos
      const respuestaPadron: RespuestaConsultaPadronA13 =
        await consultaPadronService.consultar(
          solicitud as SolicitudConsultaPadronA13
        );

      // 4. Responder con éxito o error según la respuesta del servicio
      if (respuestaPadron.success && respuestaPadron.data) {
        res.status(200).json({
          success: true,
          datosFiscales: respuestaPadron.data,
        });
      } else {
        // Manejar el caso donde el servicio devolvió un error específico
        res.status(400).json({
          success: false,
          error:
            respuestaPadron.error ||
            "Error desconocido al consultar Padrón A13",
          details: respuestaPadron.details,
        });
      }
    } catch (error) {

      // Manejar ArcaError de forma específica
      if (error instanceof ArcaError) {
        res.status(500).json({
          success: false,
          error: "Error al procesar la solicitud de datos fiscales",
          message: error.message,
          code: error.code,
          details: error.details,
        });
        return;
      }

      // Manejo de error general
      res.status(500).json({
        success: false,
        error: "Error interno del servidor",
        message: (error as Error).message || "Error desconocido",
      });
    }
  });