import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';

//Db 
//import { IndexedDbService } from '../DBase/indexedDB/stock/stock.indexedDb.service';

@Component({
    selector: 'app-starter',
    imports: [RouterLink, MatCardModule, MatButtonModule],
    templateUrl: './starter.component.html',
    styleUrl: './starter.component.scss'
})
export class StarterComponent {

    items: any[] = []; // prueba

    tabla: any = 'tabla'

    constructor(
 //       private indexedDbService: IndexedDbService
    ) { }
    

  // addItem(valor: any) {
  //   this.indexedDbService
  //     .addItem('tabla', valor) //({ 'tabla', valor })
  //     .subscribe((key) => {
  //       console.log('key: ', key);
  //     });
  // }

}

// src/app/components/synced-item-list/synced-item-list.component.ts
// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { DataSyncService } from '../../services/data-sync.service';

// interface SyncItem {
//   id: string;
//   nombre: string;
//   descripcion: string;
//   cantidad: number;
//   updatedAt?: any;
//   _pendingSync?: boolean;
//   _deletedLocal?: boolean;
// }

// @Component({
//   selector: 'app-synced-item-list',
//   templateUrl: './synced-item-list.component.html',
//   styleUrls: ['./synced-item-list.component.css'],
//   standalone: true,
//   imports: [CommonModule, FormsModule]
// })
// export class SyncedItemListComponent implements OnInit {
//   items: SyncItem[] = [];
//   newItem: Partial<SyncItem> = { nombre: '', descripcion: '', cantidad: 0 };
//   selectedItemId: string | null = null;

//   constructor(private dataSyncService: DataSyncService) { }

//   ngOnInit(): void {
//     // Suscríbete a los items de IndexedDB para ver la UI
//     this.dataSyncService.getOfflineItems().subscribe({
//       next: (data) => {
//         this.items = data;
//         console.log('UI Items actualizados desde IndexedDB:', this.items);
//       },
//       error: (err) => console.error('Error al observar items offline:', err)
//     });
//   }

//   addItem(): void {
//     this.dataSyncService.upsertOfflineItem(this.newItem).subscribe({
//       next: (item) => {
//         console.log('Item añadido/actualizado localmente:', item.id);
//         this.newItem = { nombre: '', descripcion: '', cantidad: 0 };
//         this.selectedItemId = null;
//         // La UI se actualizará automáticamente por la suscripción a getOfflineItems
//       },
//       error: (err) => console.error('Fallo al añadir item:', err)
//     });
//   }

//   editItem(item: SyncItem): void {
//     this.selectedItemId = item.id;
//     this.newItem = { ...item };
//   }

//   deleteItem(id: string | undefined): void {
//     if (!id) return;
//     this.dataSyncService.deleteOfflineItem(id).subscribe({
//       next: (success) => {
//         if (success) {
//           console.log('Item marcado para eliminación:', id);
//           // La UI se actualizará automáticamente
//         }
//       },
//       error: (err) => console.error('Fallo al eliminar item:', err)
//     });
//   }

//   // Helper para mostrar si un item está pendiente de sincronización
//   getSyncStatus(item: SyncItem): string {
//     if (item._deletedLocal) return 'Pendiente de eliminar (Offline)';
//     if (item._pendingSync) return 'Pendiente de sincronizar (Offline)';
//     return 'Sincronizado';
//   }
// }