// functions/src/factura/http/emitir-factura.function.ts
import { onRequest } from 'firebase-functions/v2/https';
import { Request, Response } from 'express';
import { WSAAService } from '../../core/auth/wsaa.service';
import { WsfeService } from '../services/wsfe.service';
import { FacturaElectronica } from '../models/factura.model';
import { ArcaError } from '../../core/errors/arca-error';

export const emiteFactura = onRequest({ cors: true },
    async (req: Request, res: Response) => {
        console.log('📩 Llamada recibida a emiteFactura');

        if (req.method !== 'POST') {
            res.status(405).json({ error: 'Método no permitido' });
            return;
        }

        const { credenciales, factura, demo = false } = req.body;

        if (!credenciales || !factura) {
            console.warn('❌ Faltan datos en el cuerpo');
            res.status(400).json({ error: 'Faltan credenciales o factura' });
            return;
        }

        if (!credenciales.certUrl || !credenciales.keyUrl || !credenciales.cuit) {
            console.warn('❌ Faltan certUrl, keyUrl o cuit', credenciales);
            res.status(400).json({ error: 'credenciales: faltan certUrl, keyUrl o cuit' });
            return;
        }

        try {
            // 1. Crear servicio WSAA para WSFE
            const wsaaService = new WSAAService(
                {
                    certUrl: credenciales.certUrl,
                    keyUrl: credenciales.keyUrl,
                    cuit: credenciales.cuit.toString()
                },
                'wsfe',
                demo
            );

            // 2. Crear servicio WSFE
            const wsfeService = new WsfeService(
                () => wsaaService.obtener(),
                credenciales.cuit.toString(),
                demo
            );

            // 3. Emitir factura
            const resultado = await wsfeService.emitir(factura as FacturaElectronica);

            // 4. Responder
            res.status(200).json({
                success: true,
                data: resultado
            });

        } catch (error) {
            console.error('🔥 Error en emiteFactura:', error);

            if (error instanceof ArcaError) {
                res.status(500).json({
                    success: false,
                    error: 'Error al procesar la factura',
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