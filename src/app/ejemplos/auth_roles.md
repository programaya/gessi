ejemplo completo de cómo integrar Firebase Authentication con Custom Claims para usar junto con el servicio ImprovedSyncService. Este ejemplo incluye:

* Autenticación con Firebase Auth.
* Asignación de roles (admin-central, employee-local) mediante Custom Claims .
* Uso de esos claims en las reglas de seguridad de Firestore .
* Un componente básico en Angular que usa el rol del usuario.

# 📁 Estructura del Ejemplo
1. ✅ Modelo: Usuario y Roles
2. 🔐 Autenticación con Firebase Auth
3. 🧾 Asignar Custom Claims desde Cloud Functions
4. 🛡️ Firestore Rules basadas en los Claims
5. 📄 Componente de Angular: Uso del Rol del Usuario

## ✅ Modelo: Usuario y Roles
user.model.ts
```ts
export interface User {
  uid: string;
  email: string | null;
  displayName?: string | null;
  role: 'admin-central' | 'employee-local';
  branchId: string; // Sucursal a la que pertenece (ej: "branch_001")
}
```

## 🔐 Autenticación con Firebase Auth
Usamos AngularFireAuth para autenticar al usuario y obtener sus datos.

auth.service.ts
```ts
import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { map } from 'rxjs/operators';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private afAuth: AngularFireAuth) {}

  /**
   * Obtiene el usuario actual con su rol y branchId desde custom claims
   */
  getCurrentUser(): Promise<User | null> {
    return new Promise((resolve, reject) => {
      this.afAuth.idTokenResult.pipe(
        map(tokenResult => {
          if (!tokenResult) return null;

          const claims = tokenResult.claims;
          return {
            uid: tokenResult.user?.uid || '',
            email: tokenResult.user?.email || null,
            displayName: tokenResult.user?.displayName || null,
            role: claims['role'] as 'admin-central' | 'employee-local',
            branchId: claims['branchId'] as string
          };
        })
      ).subscribe(user => resolve(user), err => reject(err));
    });
  }

  login(email: string, password: string): Promise<void> {
    return this.afAuth.signInWithEmailAndPassword(email, password).then(() => {});
  }

  logout(): Promise<void> {
    return this.afAuth.signOut();
  }
}
```

## 🧾 Asignar Custom Claims desde Cloud Functions
Usamos una función en Firebase Cloud Functions para asignar role y branchId como custom claims .

functions/index.js
```ts
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.setRoleAndBranch = functions.auth.user().onCreate(async (user) => {
  const userId = user.uid;
  const email = user.email;

  // Lógica simple: si es correo de administrador → rol central
  if (email && email.includes('@admin')) {
    await admin.auth().setCustomUserClaims(userId, {
      role: 'admin-central',
      branchId: 'central_branch'
    });
    console.log(`Usuario ${userId} marcado como admin-central`);
  } else {
    await admin.auth().setCustomUserClaims(userId, {
      role: 'employee-local',
      branchId: 'default_branch' // Puede ser dinámico según lógica de negocio
    });
    console.log(`Usuario ${userId} marcado como employee-local`);
  }
});
```

Despliega esta función con:

```ts
cd functions
npm run build
firebase deploy --only functions
```

## 🛡️ Firestore Rules basadas en los Claims
Estas reglas permiten:

* Solo usuarios autenticados pueden leer.
* Usuarios con rol admin-central pueden crear y actualizar cualquier sucursal.
* Usuarios employee-local solo pueden modificar documentos de su propia sucursal.

firestore.rules
```ts
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Colección GLOBAL (solo admins centrales)
    match /products/{productId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null 
                            && request.auth.token.role == 'admin-central';
      allow delete: if request.auth != null 
                    && request.auth.token.role == 'admin-central';
    }

    // Colecciones por SUCURSAL
    match /branches/{branchId}/products/{productId} {
      allow read: if request.auth != null;

      allow create: if request.auth != null 
                      && (request.auth.token.role == 'admin-central' || request.auth.token.role == 'employee-local')
                      && request.auth.token.branchId == branchId;

      allow update: if request.auth != null 
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.auth.token.branchId == branchId
                      && request.resource.data._branchId == branchId;

      allow delete: if request.auth != null 
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.auth.token.branchId == branchId;
    }
  }
}
```

Despliega las reglas con:

```ts
firebase deploy --only firestore:rules
```

## 📄 Componente de Angular: Uso del Rol del Usuario
Este componente muestra cómo obtener el rol del usuario y sincronizar solo productos locales o globales según sea necesario.

sync-products.component.ts
```ts
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { ImprovedSyncService, SyncOptions } from '../services/improved-sync.service';

@Component({
  selector: 'app-sync-products',
  templateUrl: './sync-products.component.html'
})
export class SyncProductsComponent implements OnInit {

  user: any;
  syncResult: any;
  isSyncing = false;

  constructor(
    private authService: AuthService,
    private syncService: ImprovedSyncService
  ) {}

  ngOnInit(): void {
    this.authService.getCurrentUser().then(user => {
      this.user = user;
      console.log('Usuario logueado:', this.user);
    });
  }

  syncGlobalProducts() {
    const collectionName = 'products';
    const options: SyncOptions = {
      isGlobal: true,
      role: this.user?.role
    };

    this.startSync(collectionName, options);
  }

  syncLocalProducts() {
    const collectionName = 'products';
    const options: SyncOptions = {
      isGlobal: false,
      role: this.user?.role
    };

    this.startSync(collectionName, options);
  }

  private startSync(collectionName: string, options: SyncOptions): void {
    this.isSyncing = true;
    this.syncService.performFullSync(collectionName, options).subscribe(result => {
      this.syncResult = result;
      this.isSyncing = false;
      console.log('✅ Sincronización completada:', result);
    });
  }
}
```

sync-products.component.html
```ts
<div>
  <h2>🔄 Sincronización de Productos</h2>

  <div *ngIf="user">
    <p>👤 Usuario: {{ user.email }}</p>
    <p>🔐 Rol: {{ user.role }}</p>
    <p>🏢 Sucursal: {{ user.branchId }}</p>
  </div>

  <button (click)="syncLocalProducts()" [disabled]="isSyncing">
    {{ isSyncing ? 'Sincronizando...' : 'Sincronizar Productos Locales' }}
  </button>

  <button (click)="syncGlobalProducts()" [disabled]="isSyncing" *ngIf="user?.role === 'admin-central'">
    {{ isSyncing ? 'Sincronizando...' : 'Sincronizar Productos Globales' }}
  </button>

  <div *ngIf="syncResult" style="margin-top: 20px;">
    <h3>📊 Resultado:</h3>
    <p>📤 Subidos: {{ syncResult.uploaded }}</p>
    <p>📥 Descargados: {{ syncResult.downloaded }}</p>
    <p>⚠️ Conflictos: {{ syncResult.conflicts }}</p>
    <p>❌ Errores: {{ syncResult.errors.length === 0 ? 'Ninguno' : syncResult.errors.join(', ') }}</p>
    <p>🕒 Última sincronización: {{ syncResult.lastSyncTime }}</p>
  </div>
</div>
```

## 📌 Resumen del Flujo Completo
|PASO|ACCIÓN|
|---|---|
|1|El usuario se autentica con Firebase Auth
|2|Se le asignan role y branchId vía Cloud Functions
|3|Se obtienen los claims del usuario para control de acceso
|4|Se usan los claims en las reglas de Firestore
|5|Se sincronizan colecciones según rol y sucursal
