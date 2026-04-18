Para enviar un email desde **Angular 19** usando la casilla `noreply@programaya.com`, **no debes hacerlo directamente desde el frontend** (es decir, desde Angular), ya que:

- Revelar credenciales de correo en el frontend es **peligroso**.
- No puedes enviar correos directamente desde el navegador sin un backend seguro.
- Es mejor usar un **Cloud Function** de Firebase (como tu ejemplo anterior) o un backend propio.

### ✅ Lo correcto: Usar una Cloud Function de Firebase

Ya tienes una Cloud Function que envía correos. Lo que puedes hacer es:

1. Llamar a la función desde Angular con `httpsCallable`.
2. Pasarle los datos necesarios: destinatario, enlace, adminEmail, etc.
3. Dejar que la función envíe el correo desde `noreply@programaya.com`.

---

### Paso 1: Asegúrate de que tu función `sendEmail` esté usando `noreply@programaya.com` como remitente

Revisa tu archivo `functions/src/mailer.ts` y asegúrate de que esté configurado así:

```ts
// functions/src/mailer.ts
import * as nodemailer from 'nodemailer';

const transporter = nodemailer.createTransporter({
  host: 'mail.programaya.com',
  port: 465,
  secure: true, // SSL
  auth: {
    user: 'noreply@programaya.com',
    pass: process.env.MAIL_PASSWORD, // Guarda la contraseña en Firebase config
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  const mailOptions = {
    from: 'noreply@programaya.com', // ← Remitente
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};
```

Y asegúrate de haber guardado la contraseña en Firebase:

```bash
firebase functions:config:set mail.password="tucontraseñadeemail"
```

---

### Paso 2: Desde Angular, llama a la función

Instala las dependencias:

```bash
npm install firebase @angular/fire
```

En tu componente Angular:

```ts
import { AngularFireFunctions } from '@angular/fire/compat/functions';

@Component({...})
export class MiComponente {
  constructor(private functions: AngularFireFunctions) {}

  async enviarInvitacion(destinatario: string, enlace: string, adminEmail: string) {
    const enviarEmail = this.functions.httpsCallable('enviarEmail');
    try {
      const result = await enviarEmail({
        destinatario,
        enlace,
        adminEmail,
        empresaId: '12345'
      });
      console.log(result);
    } catch (error) {
      console.error('Error al enviar el correo:', error);
    }
  }
}
```

---

### Paso 3: Asegúrate de que tu Cloud Function use el correo correcto

Tu Cloud Function actual está bien, solo asegúrate de que `sendEmail` use `noreply@programaya.com` como `from`.

---

### ✅ Resultado:

- El correo se enviará **desde `noreply@programaya.com`**.
- Todo es seguro, ya que no expones credenciales en el frontend.
- Angular llama a la función, y la función envía el correo por ti.

---

¿Quieres que te ayude a subir la función a Firebase y probarla?