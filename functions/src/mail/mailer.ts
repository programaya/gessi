/**
 * Responsabilidad: implementación de mailer dentro de functions/src/mail.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// functions/src/mail/mailer.ts

import * as nodemailer from "nodemailer";

// Cargar .env.local solo si estás en emulador o desarrollo
// if (process.env.FUNCTIONS_EMULATOR === 'true' || process.env.NODE_ENV !== 'production') {
//   require('dotenv').config({ path: './.env.local' });
// }


/** Obtiene credenciales del entorno en cada invocación, sin persistirlas en código. */
export const sendEmail = async (to: string, subject: string, html: string) => {
  const user = process.env.MAIL_USER;
  const password = process.env.MAIL_PASSWORD;
  if (!user || !password) throw new Error("Falta configurar las credenciales de correo.");
  const transporter = nodemailer.createTransport({
    host: "mail.programaya.com", port: 465, secure: true, auth: { user, pass: password },
  });
  const mailOptions = {
    from: user,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

