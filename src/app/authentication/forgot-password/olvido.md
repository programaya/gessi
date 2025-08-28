A partir de **Angular 19**, el enfoque para integrar **Firebase Authentication** (incluyendo el restablecimiento de contraseña) sigue siendo muy similar al de versiones anteriores, ya que Angular mantiene su arquitectura basada en servicios, componentes y módulos, y Firebase sigue proporcionando una API consistente.

A continuación, te muestro cómo implementar el **restablecimiento de contraseña con Firebase Authentication** en una aplicación Angular 19.

---

### ✅ **Requisitos previos**

1. Tener una cuenta en [Firebase Console](https://console.firebase.google.com/)
2. Crear un proyecto y habilitar **Authentication > Email/Password**
3. Instalar Firebase en tu proyecto Angular

```bash
ng new mi-app
cd mi-app
npm install firebase
```

---

### 🔧 Paso 1: Configurar Firebase en tu proyecto

Crea un archivo de configuración de Firebase, por ejemplo `src/environments/firebase.config.ts`:

```ts
// src/environments/firebase.config.ts
export const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROYECTO",
  storageBucket: "TU_PROYECTO.appspot.com",
  messagingSenderId: "ID_DEL_MENSAJERO",
  appId: "TU_APP_ID"
};
```

> Puedes obtener estos datos en Firebase Console > Project Settings > General > Your apps.

---

### 🔧 Paso 2: Inicializar Firebase en tu app

En `src/app/app.module.ts` o usando el nuevo enfoque sin módulos (si usas standalone components), te muestro ambas opciones.

#### Opción A: Con módulo (tradicional)

```ts
// app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';

import { AppComponent } from './app.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';

import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { firebaseConfig } from '../environments/firebase.config';

@NgModule({
  declarations: [
    AppComponent,
    ResetPasswordComponent
  ],
  imports: [
    BrowserModule,
    ReactiveFormsModule,
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth())
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

#### Opción B: Con standalone components (recomendado en nuevas versiones de Angular)

```ts
// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { AppComponent } from './app/app.component';
import { firebaseConfig } from './environments/firebase.config';

bootstrapApplication(AppComponent, {
  providers: [
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideAuth(() => getAuth())
  ]
}).catch(err => console.error(err));
```

> Asegúrate de que `AppComponent` tenga el decorador `@Component(...)` con `standalone: true`.

---

### 📄 Paso 3: Crear el componente para restablecer contraseña

```bash
ng generate component reset-password
```

#### `reset-password.component.ts`

```ts
// reset-password.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { ToastService } from '../toast.service'; // Opcional: para notificaciones

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent {
  resetForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private toastService: ToastService
  ) {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  async onSubmit() {
    if (this.resetForm.invalid) return;

    const email = this.resetForm.value.email;
    const auth = getAuth();

    this.loading = true;
    try {
      await sendPasswordResetEmail(auth, email);
      this.toastService.show('¡Correo de restablecimiento enviado!', 'success');
      this.resetForm.reset();
    } catch (error: any) {
      let message = 'Error al enviar el correo.';
      switch (error.code) {
        case 'auth/user-not-found':
          message = 'No existe un usuario con ese correo.';
          break;
        case 'auth/invalid-email':
          message = 'Correo inválido.';
          break;
        default:
          message = error.message;
      }
      this.toastService.show(message, 'error');
    } finally {
      this.loading = false;
    }
  }
}
```

#### `reset-password.component.html`

```html
<div class="container mt-5">
  <div class="card p-4" style="max-width: 400px; margin: 0 auto;">
    <h3>Restablecer Contraseña</h3>
    <form [formGroup]="resetForm" (ngSubmit)="onSubmit()">
      <div class="mb-3">
        <label for="email">Correo electrónico</label>
        <input
          type="email"
          id="email"
          formControlName="email"
          class="form-control"
          placeholder="tu@correo.com"
        />
        <div *ngIf="resetForm.get('email')?.invalid && resetForm.get('email')?.touched" class="text-danger">
          Correo válido requerido.
        </div>
      </div>

      <button
        type="submit"
        class="btn btn-primary w-100"
        [disabled]="loading"
      >
        {{ loading ? 'Enviando...' : 'Enviar enlace' }}
      </button>
    </form>
  </div>
</div>
```

---

### ✅ Paso 4: (Opcional) Servicio de notificaciones (Toast)

Puedes crear un simple `ToastService` para mostrar mensajes:

```ts
// toast.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  show(message: string, type: 'success' | 'error' | 'info') {
    // Aquí podrías usar un toast real (como ngx-toastr) o un alert básico
    console[type](message);
    alert(`${type.toUpperCase()}: ${message}`);
  }
}
```

---

### 🚀 Paso 5: Probar

1. Ejecuta tu app: `ng serve`
2. Ve a la página del componente `ResetPasswordComponent`
3. Ingresa un correo registrado en Firebase
4. Revisa el correo: Firebase enviará un enlace para restablecer la contraseña

---

### 🔐 Notas importantes

- El enlace de restablecimiento se envía automáticamente por Firebase.
- El usuario **no necesita estar autenticado** para solicitar el restablecimiento.
- Puedes personalizar el correo de restablecimiento en Firebase Console > Authentication > Templates.

---

### 📦 Paquetes recomendados

Si quieres mejorar la experiencia:

```bash
npm install ngx-toastr  # para notificaciones bonitas
npm install bootstrap   # para estilos rápidos
```

---

### ✅ Conclusión

En **Angular 19**, el proceso de restablecer contraseña con Firebase **no cambia significativamente** respecto a versiones anteriores. Lo más destacado es el uso de:

- `@angular/fire` para integración oficial.
- `sendPasswordResetEmail()` de Firebase Auth.
- Reactive Forms para validación.
- Posible uso de `standalone components` si estás en una app moderna.

¿Quieres que te genere también la página de login o el manejo del enlace de restablecimiento (cuando el usuario hace clic en el correo)?