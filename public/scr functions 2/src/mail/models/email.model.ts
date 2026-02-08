//  functions/src/mail/models/email.model.ts

/**
 * Datos para enviar un email
 */
export interface EmailData {
    destinatario: string;
    nombreUsuario: string;
    nombreEmpresa: string;
    enlace: string;
    asunto?: string;
    html?: string;
}

/**
 * Configuración del transporte de email
 */
export interface MailConfig {
    host: string;
    port: number;
    secure: boolean;
    auth: {
        user: string;
        pass: string;
    };
}