Perfecto. Vamos a mejorar tu variable `html` para que:

1. **Use el formato que mencionaste** (nombre del usuario, nombre de la empresa, etc.).
2. **Sea simple y evite ser marcado como spam** (evitando contenido sospechoso, exceso de enlaces, etc.).

---

### ✅ HTML mejorado, simple y anti-spam:

```ts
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
```

---

### ✅ Variables que necesitas pasar:

```ts
const { destinatario, nombreUsuario, nombreEmpresa, enlace, adminEmail } = data;
```

---

### ✅ Tips para evitar que sea marcado como spam:

- ✅ **Evita mayúsculas excesivas o frases como "¡Haz clic ahora!"** → Ya está controlado.
- ✅ **Evita emojis y signos de exclamación excesivos** → Evitados.
- ✅ **Incluye un enlace de "no deseado" o aviso de origen legítimo** → Agregado.
- ✅ **Evita contenido sospechoso o phishing** → Todo en contexto de invitación.
- ✅ **Usa un `from` verificado** → `noreply@programaya.com` debe estar verificado en tu proveedor de correo.

---

### 🧠 Ejemplo completo en tu Cloud Function:

```ts
export const enviarEmail = functions.https.onCall(async (data, context) => {
  const { destinatario, nombreUsuario, nombreEmpresa, enlace, adminEmail } = data;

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
```

---

✅ **Listo**: Tu correo ahora es más profesional, más amigable y tiene menos probabilidades de ser marcado como spam. ¿Quieres que lo adapte también para que sea responsive o que se vea bien en móviles?