¡Perfecto! Ya tienes un **servicio avanzado de sincronización bidireccional** (`SyncService`) que puede tanto subir cambios locales al servidor como **descargar cambios del servidor a IndexedDB**.

Ahora quieres:

> **Incluir en el componente `Header` una opción automática o manual para sincronizar desde el servidor (Firestore) hacia la base local (IndexedDB)**.

---

## ✅ Objetivo

Añadir al `Header`:
1. Un botón o acción para **forzar la sincronización desde el servidor al local**.
2. Opcional: Sincronización automática cada X tiempo.

---

## 🧩 Paso 1: Asegurarte de tener las dependencias e importaciones correctas

En tu `header.component.ts`, asegúrate de tener esto:

```ts
import { Component, OnInit } from '@angular/core';
import { SyncService } from '../../services/sync.service'; // Ajusta según tu estructura
```

---

## 📢 Paso 2: En el Header, llamar al método `performFullSync()` con descarga automática

Tu servicio ya tiene esta funcionalidad integrada dentro de `performFullSync()`.  
Solo necesitas indicarle que se sincronice y **priorice la descarga desde Firestore → IndexedDB** si hay conflicto.

### 💡 Ejemplo: Llamar a `performFullSync()` para descargar solo lo nuevo

```ts
// header.component.ts
export class HeaderComponent implements OnInit {
  constructor(private syncService: SyncService) {}

  ngOnInit(): void {
    // Si quieres sincronizar automáticamente cada cierto tiempo
    setInterval(() => {
      this.syncFromServerToLocal('items'); // 'items' es el nombre de tu colección
    }, 300000); // Cada 5 minutos
  }

  // Método público para disparar desde el botón del template
  syncFromServerToLocal(collectionName: string): void {
    console.log(`📥 Forzando sincronización desde servidor a local para "${collectionName}"`);
    
    // Puedes cambiar la estrategia si prefieres que gane el servidor
    this.syncService.setConflictResolutionStrategy({
      strategy: 'server-wins'
    });

    this.syncService.performFullSync(collectionName).subscribe(result => {
      console.log('Sincronización completada:', result);
      alert(`Descargados: ${result.downloaded} elementos`);
    });
  }
}
```

---

## 🖼️ Paso 3: Botón en el template HTML

```html
<!-- header.component.html -->
<button (click)="syncFromServerToLocal('items')">
  📥 Sincronizar desde Servidor
</button>
```

---

## 🔁 Estrategias de Resolución de Conflictos

Como viste, puedes elegir qué hacer cuando haya conflictos durante la descarga:

| Estrategia              | ¿Qué hace?                                  | Uso recomendado                     |
|------------------------|---------------------------------------------|-------------------------------------|
| `'server-wins'`        | Gana la versión remota                      | Para priorizar datos del servidor   |
| `'client-wins'`        | Gana la versión local                       | Datos locales son más importantes   |
| `'timestamp-wins'`     | Gana la más reciente                        | Por defecto                         |
| `'manual'`             | Deja el conflicto sin resolver              | Revisión manual por usuario         |

Ejemplo:

```ts
this.syncService.setConflictResolutionStrategy({
  strategy: 'server-wins'
});
```

---

## 📊 Opcional: Mostrar estado de sincronización

Puedes mostrar estadísticas usando `getSyncStats()`:

```ts
this.syncService.getSyncStats('items').subscribe(stats => {
  console.log('Estado de sincronización:', stats);
  // Mostrar en UI: items pendientes, últimas sincro, etc.
});
```

---

## ✅ Conclusión

Con este código:

✅ Tienes un botón en el `Header` que permite **sincronizar desde el servidor (Firestore) al local (IndexedDB)**.  
✅ Puedes controlar cómo se resuelven los conflictos.  
✅ Puedes activarlo manualmente o programarlo periódicamente.  
✅ Todo esto usa tu `SyncService` actual, sin modificarlo.

---

## 🚀 Bonus: Feedback visual (opcional)

Si usas algo como `ngx-toastr`, podrías mostrar notificaciones:

```ts
constructor(private toastr: ToastrService) {}

syncFromServerToLocal(collectionName: string): void {
  this.syncService.performFullSync(collectionName).subscribe(result => {
    if (result.downloaded > 0 || result.uploaded > 0) {
      this.toastr.info(`${result.downloaded} nuevos / ${result.uploaded} subidos`);
    }
  });
}
```

---

¿Quieres que te genere un ejemplo completo con feedback visual o adaptado a tu proyecto específico?  
Puedo ayudarte a crear un componente `SyncStatusComponent` también, si deseas. ¡Dime cómo lo prefieres!