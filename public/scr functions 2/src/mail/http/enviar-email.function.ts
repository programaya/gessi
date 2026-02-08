// functions/src/mail/http/enviar-email.function.ts
import { onRequest } from 'firebase-functions/v2/https';
import { Request, Response } from 'express';
import { MailerService } from '../services/mailer.service';
import { EmailData } from '../models/email.model';
import { ArcaError } from '../../core/errors/arca-error';

// ⚠️ CONFIGURACIÓN DE EMAIL - DEBE MOVERSE A VARIABLES DE ENTORNO
const MAIL_CONFIG = {
    host: 'mail.programaya.com',
    port: 465,
    secure: true,
    auth: {
        user: 'noreply@programaya.com',
        pass: 'Dani#1505' // 🔴 ¡Mover a variable de entorno!
    }
};

export const enviarEmail = onRequest({ cors: true },
    async (req: Request, res: Response) => {
        console.log('📧 Llamada recibida a enviarEmail');

        if (req.method !== 'POST') {
            res.status(405).json({ error: 'Método no permitido. Solo POST.' });
            return;
        }

        const { destinatario, nombreUsuario, nombreEmpresa, enlace } = req.body;

        console.log('📧 Datos recibidos:', { destinatario, nombreUsuario, nombreEmpresa, enlace });

        if (!destinatario || !nombreUsuario || !nombreEmpresa || !enlace) {
            console.warn('❌ Datos incompletos:', { destinatario, nombreUsuario, nombreEmpresa, enlace });
            res.status(400).json({
                success: false,
                error: 'Faltan campos requeridos: destinatario, nombreUsuario, nombreEmpresa, enlace'
            });
            return;
        }

        try {
            // 1. Crear servicio de email
            const mailerService = new MailerService(MAIL_CONFIG);

            // 2. Generar HTML
            const emailData: EmailData = { destinatario, nombreUsuario, nombreEmpresa, enlace };
            const html = mailerService.generarHtmlInvitacion(emailData);
            const asunto = `Invitación de ${nombreEmpresa}`;

            // 3. Enviar email
            await mailerService.sendEmail(destinatario, asunto, html);

            // 4. Responder
            res.status(200).json({ success: true });

        } catch (error) {
            console.error('🔥 Error al enviar correo:', error);

            if (error instanceof ArcaError) {
                res.status(500).json({
                    success: false,
                    error: 'Error al enviar el correo',
                    message: error.message,
                    code: error.code,
                    details: error.details
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Error interno al enviar el correo',
                message: (error as Error).message || 'Error desconocido'
            });
        }
    });