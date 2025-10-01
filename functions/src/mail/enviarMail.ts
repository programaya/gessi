import { onCall } from 'firebase-functions/v2/https';
import { sendEmail } from './mailer';

export const enviarEmail = onCall(async (request) => {
  const { destinatario, nombreUsuario, nombreEmpresa, enlace } = request.data;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invitación a unirte al equipo</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f9f9f9; color: #333;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px; border-radius: 6px; border: 1px solid #eee;">
    <h2 style="font-size: 1.2em; color: #333;">Hola ${nombreUsuario}</h2>
    <p>${nombreEmpresa} te está invitando a que te unas a su equipo.</p>

    <p>Si deseas unirte, haz clic en el siguiente botón:</p>

    <div style="text-align: center; margin: 20px 0;">
      <a href="${enlace}" target="_blank" style="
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
    <p><a href="${enlace}" target="_blank">${enlace}</a></p>

    <p>Saludos,<br>
    <strong>${nombreEmpresa}</strong><br>
    Administración</p>

    <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;" />
    <small style="color: #999;">Este correo fue enviado por ${nombreEmpresa}. Si no lo esperabas, puedes ignorarlo.</small>
  </div>
</body>
</html>
  `;

  await sendEmail(destinatario, `Invitación de ${nombreEmpresa}`, html);
  return { success: true };
});