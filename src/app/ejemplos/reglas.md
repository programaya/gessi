Para que el servicio de sincronización bidireccional funcione correctamente con Firebase Firestore , es fundamental tener reglas de seguridad bien definidas. Estas reglas deben:

* Garantizar la sincronización offline-first .
* Proteger los datos contra escrituras no autorizadas.
* Permitir acceso a ciertas colecciones según el rol del usuario (ej: admin-central o employee-local).
* Soportar estructura de metadatos como _deviceId, _branchId, _localVersion, etc.

# ✅ Objetivo
Definir las reglas de Firestore Security Rules para una colección como products (u otra tabla) que permita:

|Accion|Regla|
|---|---|
|✅ Leer y escribir solo si el usuario está autenticado|request.auth != null
|✅ Escribir en productos globales solo para admins|request.auth.token.role == 'admin-central'
|✅ Escribir en productos locales solo por su sucursal|request.resource.data._branchId == request.auth.token.branchId
|✅ Mantener consistencia en campos obligatorios|Validar campos como id, createdAt, updatedAt
|✅ Evitar borrados accidentales|Requerir marcaje de estado (_deletedRemote)

## 🛠️ Estructura de Datos Ejemplo
Colección:

```ts

/products/{productId}
/branches/{branchId}/products/{productId}
```
Cada producto tiene estos campos:
```ts
{
  id: "prod_001",
  name: "Camiseta",
  price: 29.99,
  stock: 50,

  _deviceId: "device_abc123",
  _branchId: "branch_001",
  _localVersion: 1,
  _remoteVersion: 1,
  _pendingSync: false,
  createdAt: timestamp(),
  updatedAt: timestamp()
}
```

## 📄 Archivo: firestore.rules
Este archivo va en tu proyecto Firebase, dentro de la carpeta raíz o subido con:

### ✅ Reglas Generales
```ts
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Colecciones globales: /products
    match /products/{productId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.token.role == 'admin-central';
      allow update: if request.auth != null 
                    && request.auth.token.role == 'admin-central'
                    && request.resource.data.id == productId
                    && request.resource.data.createdAt is timestamp
                    && request.resource.data.updatedAt is timestamp
                    && request.resource.data._deviceId is string
                    && request.resource.data._localVersion is int;

      allow delete: if request.auth != null && request.auth.token.role == 'admin-central';
    }

    // Colecciones específicas por sucursal: /branches/{branchId}/products
    match /branches/{branchId}/products/{productId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null 
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.resource.data._branchId == branchId;

      allow update: if request.auth != null
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.resource.data._branchId == branchId
                      && request.resource.data.id == productId
                      && request.resource.data.updatedAt >= request.resource.data.createdAt
                      && request.resource.data._localVersion > 0;

      allow delete: if request.auth != null
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.resource.data._branchId == branchId;
    }
  }
}
```

## 🔐 Autenticación con Custom Claims
Para usar request.auth.token.role y request.auth.token.branchId, necesitas configurar Custom Claims en Firebase Authentication desde el backend o mediante Cloud Functions.

### 🧾 Ejemplo: Asignar claims a un usuario
```ts
// En una función de Cloud Functions
await admin.auth().setCustomUserClaims(userId, {
  role: 'employee-local',
  branchId: 'branch_001'
});
```
Esto permite validar permisos en las reglas de Firestore.

## 🧪 Validaciones Importantes
Las siguientes condiciones son clave para mantener la integridad:
```ts
request.resource.data.id == productId
request.resource.data._branchId == branchId
request.resource.data.createdAt is timestamp
request.resource.data.updatedAt is timestamp
request.resource.data._deviceId is string
request.resource.data._localVersion is int
```
Estas validaciones impiden inconsistencias al sincronizar entre IndexedDB y Firestore. 

## 🔄 Sugerencia: Usar campo _deletedRemote en lugar de borrar
En lugar de eliminar documentos físicamente, puedes usar un campo como:
```ts
_deletedRemote: true
```
Y modificar tus reglas para permitirlo:

```ts
allow update: if request.auth != null
                && request.resource.data._deletedRemote == true
                && request.resource.data._branchId == branchId;
```
Esto permite manejar borrados sin perder datos permanentemente (como una "papelera").

## 📁 Colecciones y Documentos Recomendados

```ts
Firestore
│
├── products                  ← Colección global (solo accesible por admins)
│   └── prod_001            ← Producto compartido
│
└── branches
    ├── branch_001
    │   └── products        ← Productos locales de esta sucursal
    │       └── prod_001
    │
    └── branch_002
        └── products        ← Productos locales de otra sucursal
```

# 🧩 ¿Cómo se usan estas reglas?
Cuando un dispositivo intenta crear o actualizar un documento, debe cumplir con las condiciones:

## ✅ Crear producto localmente en una sucursal
```ts
const product: SyncItem = {
  id: 'prod_001',
  name: 'Zapatillas',
  price: 79.99,
  stock: 100,

  _deviceId: deviceId,
  _branchId: branchId,
  _localVersion: 1,
  _pendingSync: true,
  createdAt: Timestamp.fromDate(new Date()),
  updatedAt: Timestamp.fromDate(new Date())
};

this.dbService.insert('products', product);
```
Al sincronizar con Firestore, se envía a /branches/{branchId}/products/prod_001.

# 🧱 Modelo Final de Reglas (firestore.rules)
```ts
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Colección GLOBAL: solo administradores pueden modificar
    match /products/{productId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null 
                      && request.auth.token.role == 'admin-central';
      allow update: if request.auth != null 
                      && request.auth.token.role == 'admin-central'
                      && request.resource.data.id == productId
                      && request.resource.data.updatedAt >= request.resource.data.createdAt
                      && request.resource.data._deviceId is string
                      && request.resource.data._localVersion is int;

      allow delete: if request.auth != null 
                      && request.auth.token.role == 'admin-central';
    }

    // Colección LOCAL: ramificada por sucursal
    match /branches/{branchId}/products/{productId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null 
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.resource.data._branchId == branchId;
      allow update: if request.auth != null 
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.resource.data._branchId == branchId
                      && request.resource.data.id == productId
                      && request.resource.data.updatedAt >= request.resource.data.createdAt
                      && request.resource.data._localVersion > request.resource.data._remoteVersion;

      allow delete: if request.auth != null 
                      && request.auth.token.role in ['admin-central', 'employee-local']
                      && request.resource.data._branchId == branchId;
    }
  }
}
```

## 📋 Campos Obligatorios
Es recomendable validar siempre en las reglas que los siguientes campos existen y tienen el tipo correcto:

|Campo|Tipo|Regla|
|---|---|---|
|id|string|request.resource.data.id == productId
|createdAt|timestamp|request.resource.data.createdAt is timestamp
|updatedAt|timestamp|request.resource.data.updatedAt is timestamp
|_deviceId|string|request.resource.data._deviceId is string
|_branchId|string|request.resource.data._branchId == branchId
|_localVersion|integer|request.resource.data._localVersion is int
|_remoteVersion|integer|opcional, pero útil para conflictos

## 🧰 Opcional: Usar Validaciones Dinámicas
Puedes también añadir validaciones avanzadas:

```ts
function isValidProduct(data) {
  return data.name is string
         && data.price is number
         && data.stock is number
         && data._deviceId is string
         && data._branchId is string
         && data._localVersion is int;
}
```
Y luego usarla así:

```ts
match /branches/{branchId}/products/{productId} {
  allow create: if isValidProduct(request.resource.data);
}
```

# ✅ Conclusión
Con estas reglas:

* Solo usuarios autenticados pueden acceder.
* Los empleados solo pueden modificar productos de su propia sucursal.
* Los admins centrales pueden trabajar tanto en tablas globales como locales.
* Se mantienen metadatos consistentes para evitar errores de sincronización.
