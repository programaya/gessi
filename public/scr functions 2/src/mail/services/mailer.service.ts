// functions/src/mail/services/mailer.service.ts

import * as nodemailer from 'nodemailer';
import { EmailData, MailConfig } from '../models/email.model';
import { ArcaError } from '../../core/errors/arca-error';

/**
 * Servicio para enviar correos electrónicos
 */
export class MailerService {
    private transporter: nodemailer.Transporter;

    constructor(private readonly config: MailConfig) {
        console.log('📧 Configurando transporter de nodemailer...');

        this.transporter = nodemailer.createTransport({
            host: config.host,
            port: config.port,
            secure: config.secure,
            auth: {
                user: config.auth.user,
                pass: config.auth.pass
            }
        });
    }

    /**
     * Envía un email
     */
    async sendEmail(to: string, subject: string, html: string): Promise<void> {
        try {
            const mailOptions = {
                from: this.config.auth.user,
                to,
                subject,
                html
            };

            await this.transporter.sendMail(mailOptions);
            console.log('✅ Correo enviado con éxito a:', to);
        } catch (error: any) {
            console.error('🔥 Error al enviar correo:', error);
            throw new ArcaError(
                'Error al enviar correo electrónico',
                'EMAIL_SEND_ERROR',
                error.message,
                error
            );
        }
    }

    /**
     * Genera HTML para invitación de equipo
     */
    generarHtmlInvitacion(data: EmailData): string {
        return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invitación a unirte al equipo</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f9f9f9; color: #333;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #eee;">
    <h2 style="font-size: 1.2em; color: #333;">Hola ${data.nombreUsuario}</h2>
    <p>${data.nombreEmpresa} te está invitando a que te unas a su equipo.</p>

    <p>Si deseas unirte, haz clic en el siguiente botón:</p>

    <div style="text-align: center; margin: 20px 0;">
      <a href="${data.enlace}" target="_blank" style="
        display: inline-block;
        padding: 10px 20px;
        background-color: #007bff;
        color: #ffffff;
        text-decoration: none;
        border-radius: 4px;
        font-size: 16px;
      ">Aceptar Invitación</a>
    </div>

    <p>Si el botón no funciona, puedes usar este enlace:</p>
    <p><a href="${data.enlace}" target="_blank">${data.enlace}</a></p>

    <p>Saludos,<br>
    <strong>${data.nombreEmpresa}</strong><br>
    Administración</p>

    <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;" />
    <small style="color: #999;">Este correo fue enviado por ${data.nombreEmpresa}. Si no lo esperabas, puedes ignorarlo.</small>
  </div>
</body>
</html>
    `;
    }
}