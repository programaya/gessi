import { Component, OnInit } from '@angular/core';
import {
  ImprovedSyncService,
  SyncItem,
  SyncResult,
  SyncOptions
} from '../services/improved-sync.service';

@Component({
  selector: 'app-sync-example',
  templateUrl: './sync-example.component.html',
  styleUrls: ['./sync-example.component.css']
})
export class SyncExampleComponent implements OnInit {

  syncResult: SyncResult | null = null;
  conflictedItems: SyncItem[] = [];
  isSyncing = false;

  constructor(private syncService: ImprovedSyncService) {}

  ngOnInit(): void {
    // Opcional: Cargar datos iniciales si es necesario
    console.log('Componente listo para sincronizar');
  }

  // ===================================================================
  // ## Funciones de UI
  // ===================================================================

  /**
   * Sincroniza una colección local (por ejemplo, "orders") con su sucursal correspondiente
   */
  syncLocalCollection(): void {
    const collectionName = 'orders';
    const options: SyncOptions = {
      role: 'employee-local', // Rol del usuario actual
      isGlobal: false         // Colección específica de sucursal
    };
    this.startSync(collectionName, options);
  }

  /**
   * Sincroniza una colección global (por ejemplo, "products")
   */
  syncGlobalCollection(): void {
    const collectionName = 'products';
    const options: SyncOptions = {
      role: 'admin-central', // Rol que puede acceder a esta colección
      isGlobal: true         // Colección compartida entre todas las sucursales
    };
    this.startSync(collectionName, options);
  }

  /**
   * Obtiene los elementos en conflicto y los muestra al usuario
   */
  loadConflictedItems(): void {
    const collectionName = 'orders';
    this.syncService.getConflictedItems(collectionName).subscribe(items => {
      this.conflictedItems = items;
      console.log('⚠️ Elementos en conflicto:', this.conflictedItems);
    });
  }

  /**
   * Resuelve manualmente un conflicto
   * @param itemId ID del elemento a resolver
   */
  resolveConflict(itemId: string): void {
    const collectionName = 'orders';
    const resolvedData: Partial<SyncItem> = {
      name: 'Elemento resuelto',
      _conflicted: false
    };

    this.syncService.resolveConflictManually(itemId, resolvedData as SyncItem, collectionName)
      .subscribe(() => {
        console.log(`✅ Conflicto resuelto para item ${itemId}`);
        this.loadConflictedItems(); // Actualizar lista de conflictos
      });
  }

  // ===================================================================
  // ## Lógica Interna
  // ===================================================================

  private startSync(collectionName: string, options: SyncOptions): void {
    this.isSyncing = true;
    this.syncService.performFullSync(collectionName, options).subscribe(result => {
      this.syncResult = result;
      this.isSyncing = false;
      console.log('📊 Resultado de sincronización:', result);
      this.loadConflictedItems();
    });
  }
}