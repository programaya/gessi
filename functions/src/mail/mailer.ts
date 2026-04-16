// functions/src/mail/mailer.ts

import * as nodemailer from "nodemailer";

// Cargar .env.local solo si estás en emulador o desarrollo
// if (process.env.FUNCTIONS_EMULATOR === 'true' || process.env.NODE_ENV !== 'production') {
//   require('dotenv').config({ path: './.env.local' });
// }

console.log("📧 Configurando transporter de nodemailer...");

// Configurar el transporter de nodemailer
const transporter = nodemailer.createTransport({
  host: "mail.programaya.com",
  port: 465,
  secure: true,
  // auth: {
  //   user: process.env.MAIL_USER || 'noreply@programaya.com',
  //   pass: process.env.MAIL_PASSWORD,
  // },
  auth: {
    user: "noreply@programaya.com",
    pass: "Dani#1505",
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  const mailOptions = {
    from: process.env.MAIL_USER || "noreply@programaya.com",
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

