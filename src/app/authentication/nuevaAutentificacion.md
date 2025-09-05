¡Claro! A continuación, te muestro un ejemplo práctico y actualizado para **Angular 19** (asumiendo que usas la versión más reciente del ecosistema Angular + Firebase) de cómo implementar:

1. **Invitación de usuarios** por parte del administrador.
2. **Aceptación de la invitación** por parte del usuario invitado.
3. **Identificación diaria** (autenticación normal) para operar en la app.

Vamos a usar:
- **Angular 19**
- **Firebase 10+** (con modular SDK)
- **Firestore**
- **Firebase Authentication**
- **Firebase Cloud Functions** (para enviar emails y validar invitaciones)

---

## 🧱 1. Estructura de Datos en Firestore

### Colección: `invitaciones/{empresaId}/{token}`
```ts
{
  email: "usuario@empresa.com",
  empresaId: "abc123",
  rol: "editor",
  fechaExpiracion: Timestamp, // 7 días
  estado: "pendiente" // "aceptada", "expirada"
}
```

---

## 📨 2. Enviar Invitación (desde el Admin)

### `invitacion.service.ts`
```ts
import { Injectable } from '@angular/core';
import { Firestore, collection, addDoc, doc, getDoc } from '@angular/fire/firestore';
import { sendEmailViaFunction } from './cloud-functions.service'; // ver más abajo

@Injectable({ providedIn: 'root' })
export class InvitacionService {
  constructor(private firestore: Firestore) {}

  async enviarInvitacion(email: string, empresaId: string, rol: string, adminEmail: string) {
    const invitacionesRef = collection(this.firestore, `empresas/${empresaId}/invitaciones`);
    
    // Generar token único
    const token = this.generarToken();

    await addDoc(invitacionesRef, {
      email,
      empresaId,
      rol,
      estado: 'pendiente',
      fechaExpiracion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 días
      token
    });

    // Llamar a Cloud Function para enviar email
    await sendEmailViaFunction('invitacion', {
      destinatario: email,
      enlace: `https://tuapp.com/aceptar-invite?token=${token}`,
      adminEmail,
      empresaId
    });
  }

  private generarToken(): string {
    return Math.random().toString(36).substring(2);
  }
}
```

---

## ☁️ 3. Cloud Function: Enviar Email (Node.js)

```ts
// functions/src/index.ts
import * as functions from 'firebase-functions';
import { sendEmail } from './mailer'; // usa SendGrid, Gmail, etc.

export const enviarEmail = functions.https.onCall(async (data, context) => {
  const { destinatario, enlace, adminEmail, empresaId } = data;

  const html = `
    <h2>¡Has sido invitado a unirte a una empresa!</h2>
    <p>El administrador ${adminEmail} te ha invitado a colaborar.</p>
    <a href="${enlace}" target="_blank">Aceptar invitación</a>
  `;

  await sendEmail(destinatario, 'Invitación a colaborar', html);
  return { success: true };
});
```

> Usa una Firebase Extension como **SendGrid** o implementa tu propio `sendEmail`.

---

## 🔗 4. Página: `Aceptar Invitación` (`aceptar-invite.component.ts`)

```ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Firestore, doc, getDoc, setDoc } from '@angular/fire/firestore';
import { Auth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from '@angular/fire/auth';

@Component({
  selector: 'app-aceptar-invite',
  template: `
    <div *ngIf="estado === 'cargando'">Cargando...</div>
    <div *ngIf="estado === 'exito'">
      ¡Bienvenido! Ya eres miembro de la empresa.
    </div>
    <div *ngIf="estado === 'error'">
      {{ mensajeError }}
    </div>
  `
})
export class AceptarInviteComponent implements OnInit {
  estado: 'cargando' | 'exito' | 'error' = 'cargando';
  mensajeError = '';

  constructor(
    private route: ActivatedRoute,
    private firestore: Firestore,
    private auth: Auth
  ) {}

  async ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.error('Token no válido');
      return;
    }

    try {
      // 1. Validar token en Firestore
      const invitacion = await this.validarToken(token);
      if (!invitacion) {
        this.error('Invitación inválida o expirada');
        return;
      }

      const { email, empresaId, rol } = invitacion;

      // 2. Verificar si el usuario ya está autenticado
      onAuthStateChanged(this.auth, async (user) => {
        if (user) {
          // Usuario ya está logueado: verificar que el correo coincida
          if (user.email !== email) {
            this.error('Debes iniciar sesión con el correo: ' + email);
            return;
          }
          await this.unirseAEmpresa(user.uid, empresaId, rol, token);
        } else {
          // Forzar login con Google o email
          await signInWithPopup(this.auth, new GoogleAuthProvider());
          const currentUser = this.auth.currentUser;
          if (currentUser?.email === email) {
            await this.unirseAEmpresa(currentUser.uid, empresaId, rol, token);
          } else {
            this.error('Debes usar el correo con el que fuiste invitado.');
          }
        }
      });

    } catch (err) {
      this.error('Error al procesar la invitación.');
    }
  }

  private async validarToken(token: string) {
    const snapshot = await getDoc(doc(this.firestore, 'invitaciones'));
    // Buscar token en todas las subcolecciones... (mejor: índice compuesto o Cloud Function)
    // Mejor: tener una colección raíz `invitaciones` o usar Cloud Function para búsquedas
    // Por simplicidad, asumimos que tienes una forma de buscar por token
    // Puedes usar una Cloud Function para esto
    return { email: 'user@empresa.com', empresaId: 'abc123', rol: 'editor' }; // ejemplo
  }

  private async unirseAEmpresa(uid: string, empresaId: string, rol: string, token: string) {
    // Añadir usuario a miembros
    await setDoc(doc(this.firestore, `miembros/${empresaId}/${uid}`), {
      rol,
      estado: 'activo',
      fechaIngreso: new Date(),
      email: this.auth.currentUser?.email
    });

    // Marcar invitación como aceptada
    // await updateDoc(doc(...), { estado: 'aceptada' });

    this.estado = 'exito';
  }

  private error(mensaje: string) {
    this.mensajeError = mensaje;
    this.estado = 'error';
  }
}
```

---

## 🔐 5. Identificación Diaria: Login Normal

Los usuarios invitados **no necesitan un flujo especial diario**. Simplemente:

### `login.component.ts`
```ts
import { Component } from '@angular/core';
import { Auth, signInWithPopup, GoogleAuthProvider } from '@angular/fire/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  template: `
    <button (click)="loginConGoogle()">Iniciar sesión con Google</button>
  `
})
export class LoginComponent {
  constructor(private auth: Auth, private router: Router) {}

  async loginConGoogle() {
    try {
      await signInWithPopup(this.auth, new GoogleAuthProvider());
      // Redirigir a dashboard
      this.router.navigate(['/dashboard']);
    } catch (error) {
      console.error('Error en login', error);
    }
  }
}
```

---

## 🏢 6. Al Iniciar Sesión: Cargar Empresa

### `auth.service.ts`
```ts
import { Injectable } from '@angular/core';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  usuarioActual: any = null;

  constructor(
    private auth: Auth,
    private firestore: Firestore,
    private router: Router
  ) {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        this.usuarioActual = user;
        const empresas = await this.obtenerEmpresasDelUsuario(user.uid);
        if (empresas.length > 0) {
          // Puedes guardar empresa activa en localStorage
          const empresaId = empresas[0].id; // o elegir
          localStorage.setItem('empresaId', empresaId);
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/sin-acceso']);
        }
      } else {
        this.router.navigate(['/login']);
      }
    });
  }

  async obtenerEmpresasDelUsuario(uid: string) {
    const q = query(
      collection(this.firestore, 'miembros'),
      where('__name__', '==', uid) // búsqueda compleja: mejor índice o Cloud Function
    );
    // Mejor: tener una colección `usuarios/{uid}/empresas` para búsquedas rápidas
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.ref.parent.parent?.id, ...d.data() }));
  }
}
```

> 💡 **Recomendación**: Para búsquedas rápidas, crea una colección `usuarios/{uid}/empresas` que liste todas las empresas del usuario.

---

## ✅ Resumen del Flujo Diario

1. **Usuario abre la app** → `Login con Google`.
2. Firebase autentica y dispara `onAuthStateChanged`.
3. La app busca en `miembros` o `usuarios/{uid}/empresas` qué empresas tiene.
4. Selecciona una (o muestra selector).
5. Carga datos de Firestore y Drive bajo ese contexto.

---

## 🧩 Mejoras Recomendadas

- Usa **índices en Firestore** para búsquedas por token o email.
- Guarda `empresaId` en `localStorage` o `signal` global.
- Implementa **selector de empresa** si el usuario pertenece a más de una.
- Usa **interceptors HTTP** para incluir `empresaId` en todas las peticiones.
- Para Drive: usa **Cloud Functions** que operen con service account.

---

¿Quieres que te genere el código de una **Cloud Function para buscar por token** o el **interceptor de empresaId**?