// functions/src/factura/emiteFactura.ts

import { onRequest } from 'firebase-functions/v2/https';
import { TicketService } from './arca/ticket.Service'
import { Request, Response } from 'express';

import { WsfeService } from './arca/wsfe.service';
// import { ArcaCredentials } from './arca/modelos';
// import { ArcaError } from './arca/errores'; // Ajusta según tu estructura


export const emiteFactura = onRequest({ cors: true }, (req: Request, res: Response) => {
  console.log('📩 Llamada recibida a emiteFactura');


  // Validar método HTTP
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido' });
    return; // ✅ return sin valor → Promise<void>
  }

  const { credenciales, factura, demo = false } = req.body;


  if (!credenciales || !factura) {
    console.warn('❌ Faltan datos en el cuerpo');
    res.status(400).json({ error: 'Faltan credentials o factura' });
  }

  if (!credenciales.certUrl || !credenciales.keyUrl) {
    console.warn('❌ Faltan certUrl o keyUrl', credenciales);
    res.status(400).json({ error: 'credenciales: faltan certUrl o keyUrl' });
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
      console.error('🔥 Error en emitirFactura:', error.details);

      // Errores comunes
      if (error.code === 'ENOENT') {
        console.error('❌ Archivo no encontrado en Storage');
      }

      res.status(500).json({
        success: false,
        error: 'Error al procesar la factura',
        message: error.message,
        code: error.code,
        details: error.details
      });

      return { success: false, error: error.message };
    }
  })();
});
