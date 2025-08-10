import { onRequest } from 'firebase-functions/v2/https';
import { Request, Response } from 'express';
import { ArcaService } from './arca/arcaService'; // Ajusta la ruta según tu proyecto
import { ArcaError } from './arca/errores'; // Ajusta según tu estructura

export const emiteFactura = onRequest({ cors: true }, (req: Request, res: Response) => {
  // ✅ No uses async en la función principal si no es necesario, o maneja bien el void
  console.log('📩 Llamada recibida a emiteFactura', {
    tieneCredenciales: !!req.body.credenciales,
    tieneFactura: !!req.body.factura,
    method: req.method,
    url: req.url,
  });

  // Validar método HTTP
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido' });
    return; // ✅ return sin valor → Promise<void>
  }

  const { credenciales, factura, demo = false } = req.body;

  if (!credenciales || !factura) {
    console.warn('❌ Faltan datos en el cuerpo');
    res.status(400).json({ 
      error: 'Faltan credenciales o factura en el cuerpo de la solicitud' 
    });
    return;
  }

  if (!credenciales.certUrl || !credenciales.keyUrl) {
    console.warn('❌ Faltan certUrl o keyUrl', credenciales);
    res.status(400).json({ 
      error: 'credenciales: faltan certUrl o keyUrl' 
    });
    return;
  }

  // ✅ Manejamos async dentro sin que la función principal devuelva una promesa
  (async () => {
    try {
      const arca = new ArcaService(credenciales, demo);
      const ticketAcceso = await arca.obtener();

      res.status(200).json({ 
        success: true, 
        token: ticketAcceso.token 
      });
    } catch (error) {
      if (error instanceof ArcaError) {
        console.error('ArcaError:', error.toJSON?.() || error);
        res.status(500).json({ 
          success: false, 
          error: error.toJSON?.() || { message: error.message, code: 'ARCA_ERROR' } 
        });
      } else {
        console.error('Unexpected error:', error);
        res.status(500).json({ 
          success: false, 
          error: { message: 'Error interno del servidor' } 
        });
      }
    }
  })();

  // ✅ Importante: no hagas return de nada
  return;
});