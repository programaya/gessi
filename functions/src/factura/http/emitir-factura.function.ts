// functions/src/factura/http/emitir-factura.function.ts
import { onRequest } from 'firebase-functions/v2/https';
import { Request, Response } from 'express';
import { WSAAService } from '../../core/auth/wsaa.service';
import { WsfeService } from '../services/wsfe.service';
import { FacturaElectronica } from '../models/factura.model';
import { ArcaError } from '../../core/errors/arca-error';

export const emiteFactura = onRequest(
    {
        // Quitamos la opción cors: true para manejarlo manualmente
    },
    async (req: Request, res: Response) => {
        console.log('📩 Llamada recibida a emiteFactura');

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

        const { credenciales, factura, demo = false } = req.body;

        if (!credenciales || !factura) {
            console.warn('❌ Faltan datos en el cuerpo');
            res.status(400).json({ error: 'Faltan credenciales o factura' });
            return;
        }

        if (!credenciales.certUrl || !credenciales.keyUrl || !credenciales.cuit || !credenciales.pathCuenta) {
            console.warn('❌ Faltan credenciales: certUrl, keyUrl, cuit o pathCuenta', credenciales);
            res.status(400).json({ error: 'credenciales: faltan certUrl, keyUrl, cuit o pathCuenta' });
            return;
        }

        try {
            const wsaaService = new WSAAService(
                {
                    certUrl: credenciales.certUrl,
                    keyUrl: credenciales.keyUrl,
                    cuit: credenciales.cuit.toString(),
                    pathCuenta: credenciales.pathCuenta // <-- Añadir esta línea
                },
                'wsfe',
                demo
            );

            const wsfeService = new WsfeService(
                () => wsaaService.obtener(),
                credenciales.cuit.toString(),
                demo
            );

            const resultado = await wsfeService.emitir(factura as FacturaElectronica);

            res.status(200).json({
                success: true,
                resultado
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