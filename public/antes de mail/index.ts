/**
 * Responsabilidad: implementación de index dentro de public/antes de mail.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// functions/src/index.ts
import { onRequest } from "firebase-functions/v2/https";
import { TicketService } from "./arca/ticket.Service"
import { Request, Response } from "express";

import { WsfeService } from "./arca/wsfe.service";
// import { ArcaCredentials } from "./arca/modelos";
// import { ArcaError } from "./arca/errores"; // Ajusta según tu estructura


export const emiteFactura = onRequest({ cors: true }, (req: Request, res: Response) => {

  // Validar método HTTP
  if (req.method !== "POST") {
    res.status(405).json({ error: "Método no permitido" });
    return; // ✅ return sin valor → Promise<void>
  }

  const { credenciales, factura, demo = false } = req.body;


  if (!credenciales || !factura) {
    res.status(400).json({ error: "Faltan credentials o factura" });
  }

  if (!credenciales.certUrl || !credenciales.keyUrl) {
    res.status(400).json({ error: "credenciales: faltan certUrl o keyUrl" });
  }

  // ✅ Manejamos async dentro sin que la función principal devuelva una promesa
  (async () => {

    try {

      //? 1. Crear cliente Arca
      const ticket = new TicketService(credenciales, demo);
      const wsfe = new WsfeService(ticket, demo);

      const resultado = await wsfe.emitir(factura);

      return resultado;

    } catch (error: any) {

      // Errores comunes


      res.status(500).json({
        success: false,
        error: "Error al procesar la factura",
        message: error.message,
        code: error.code,
        details: error.details
      });

      return { success: false, error: error.message };
    }
  })();
});
