// functions/src/padron/http/consulta-padron.functions.ts

import { onRequest } from 'firebase-functions/v2/https';
import { Request, Response } from 'express';
import { WSAAService } from '../../core/auth/wsaa.service';
import { PadronA13Service } from '../services/padron-a13.service';
import { SolicitudConsultaPadronA13 } from '../models/padron-a13.model';
import { ArcaError } from '../../core/errors/arca-error';

export const obtieneDatosFiscales = onRequest({ cors: true },
  async (req: Request, res: Response) => {
    console.log('📩 Llamada recibida a obtieneDatosFiscales');

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Método no permitido' });
      return;
    }

    const { credenciales, solicitud, demo = false } = req.body;

    if (!credenciales || !solicitud) {
      console.warn('❌ Faltan datos en el cuerpo');
      res.status(400).json({ error: 'Faltan credenciales o solicitud' });
      return;
    }

    if (!credenciales.certUrl || !credenciales.keyUrl || !credenciales.cuit) {
      console.warn('❌ Faltan certUrl, keyUrl o cuit', credenciales);
      res.status(400).json({ error: 'credenciales: faltan certUrl, keyUrl o cuit' });
      return;
    }

    if (solicitud.tipoDocumento === undefined || solicitud.nroDocumento === undefined) {
      console.warn('❌ Faltan tipoDocumento o nroDocumento', solicitud);
      res.status(400).json({ error: 'solicitud: faltan tipoDocumento o nroDocumento' });
      return;
    }

    try {
      // 1. Crear servicio WSAA para Padrón A13
      const wsaaService = new WSAAService(
        {
          certUrl: credenciales.certUrl,
          keyUrl: credenciales.keyUrl,
          cuit: credenciales.cuit.toString()
        },
        'ws_sr_padron_a13',
        demo
      );

      // 2. Crear servicio de consulta Padrón A13
      const padronService = new PadronA13Service(
        () => wsaaService.obtener(),
        credenciales.cuit.toString(),
        demo
      );

      // 3. Consultar
      const respuesta = await padronService.consultar(solicitud as SolicitudConsultaPadronA13);

      // 4. Responder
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