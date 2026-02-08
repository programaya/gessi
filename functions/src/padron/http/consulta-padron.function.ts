// functions/src/padron/http/consulta-padron.functions.ts

import { onRequest } from 'firebase-functions/v2/https';
import { Request, Response } from 'express';
import { WSAAService } from '../../core/auth/wsaa.service';
import { PadronA13Service } from '../services/padron-a13.service';
import { SolicitudConsultaPadronA13 } from '../models/padron-a13.model';
import { ArcaError } from '../../core/errors/arca-error';

export const obtieneDatosFiscales = onRequest(
  {
    // Quitamos la opción cors: true para manejarlo manualmente
  },
  async (req: Request, res: Response) => {
    console.log('📩 Llamada recibida a obtieneDatosFiscales');

    // Manejo manual del preflight OPTIONS
    if (req.method === 'OPTIONS') {
      console.log('OptionsResolver OPTIONS recibida');
      res.set('Access-Control-Allow-Origin', 'http://localhost:4200'); // Origen permitido
      res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS'); // Métodos permitidos
      res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization'); // Cabeceras permitidas
      res.set('Access-Control-Max-Age', '3600'); // Cachear la respuesta del preflight por 1 hora
      res.status(204).send(''); // No Content para OPTIONS
      return;
    }

    // Aseguramos que sea POST
    if (req.method !== 'POST') {
      res.status(405).setHeader('Allow', 'POST').json({ error: 'Método no permitido' });
      return;
    }

    // Agregamos la cabecera Allow para POST también
    res.set('Access-Control-Allow-Origin', 'http://localhost:4200');

    // El resto del código permanece igual
    const { credenciales, solicitud, demo = false } = req.body;

    if (!credenciales || !solicitud) {
      console.warn('❌ Faltan datos en el cuerpo');
      res.status(400).json({ error: 'Faltan credenciales o solicitud' });
      return;
    }

    if (!credenciales.certUrl || !credenciales.keyUrl || !credenciales.cuit || !credenciales.pathCuenta) {
      console.warn('❌ Faltan credenciales: certUrl, keyUrl, cuit o pathCuenta', credenciales);
      res.status(400).json({ error: 'credenciales: faltan certUrl, keyUrl, cuit o pathCuenta' });
      return;
    }

    if (solicitud.tipoDocumento === undefined || solicitud.nroDocumento === undefined) {
      console.warn('❌ Faltan tipoDocumento o nroDocumento', solicitud);
      res.status(400).json({ error: 'solicitud: faltan tipoDocumento o nroDocumento' });
      return;
    }

    try {
      const wsaaService = new WSAAService(
        {
          certUrl: credenciales.certUrl,
          keyUrl: credenciales.keyUrl,
          cuit: credenciales.cuit.toString(),
          pathCuenta: credenciales.pathCuenta // Asegúrate de que sea string
        },
        'ws_sr_padron_a13',
        demo
      );

      const padronService = new PadronA13Service(
        () => wsaaService.obtener(),
        credenciales.cuit.toString(),
        demo
      );

      const respuesta = await padronService.consultar(solicitud as SolicitudConsultaPadronA13);

      if (respuesta.success && respuesta.data) {
        res.status(200).json({
          success: true,
          datosFiscales: respuesta.data
        });
      } else {
        res.status(400).json({
          success: false,
          error: respuesta.error || 'Error desconocido',
          details: respuesta.details
        });
      }
    } catch (error) {
      console.error('🔥 Error en obtieneDatosFiscales:', error);

      if (error instanceof ArcaError) {
        res.status(500).json({
          success: false,
          error: 'Error al procesar la solicitud',
          message: error.message,
          code: error.code,
          details: error.details
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
        message: (error as Error).message || 'Error desconocido'
      });
    }
  });