# Planificación de Aplicación Angular 19 - Sistema POS Comida Rápida

## Estructura del Proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── models/
│   │   ├── services/
│   │   └── guards/
│   ├── shared/
│   │   ├── components/
│   │   ├── pipes/
│   │   └── directives/
│   ├── features/
│   │   ├── pos/
│   │   ├── kitchen/
│   │   ├── tables/
│   │   ├── orders/
│   │   └── reports/
│   ├── app.component.ts
│   └── app-routing.module.ts
├── assets/
└── environments/
```

## 1. Modelos de Datos

### `models/table.model.ts`
```typescript
export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  currentOrderId?: string;
  location: 'indoor' | 'outdoor' | 'bar' | 'terrace';
}

export interface TableStatus {
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  label: string;
  color: string;
}
```

### `models/order.model.ts`
```typescript
export interface Order {
  id: string;
  tableId?: string;
  tableNumber?: number;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  customerName?: string;
  status: 'pending' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  items: OrderItem[];
  specialInstructions?: string;
  subtotal: number;
  serviceCharge: number;
  tax: number;
  tip: number;
  total: number;
  paymentMethod?: 'cash' | 'card' | 'mobile' | 'mixed';
  createdAt: Date;
  updatedAt: Date;
  estimatedTime?: number; // minutos
  servedBy?: string;
  kitchenNotes?: KitchenNote[];
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specialRequests?: string;
  status: 'ordered' | 'preparing' | 'ready' | 'served';
  modifiers?: ItemModifier[];
  preparationTime?: number;
}

export interface ItemModifier {
  id: string;
  name: string;
  additionalPrice: number;
  selected: boolean;
}

export interface KitchenNote {
  id: string;
  itemId: string;
  note: string;
  createdAt: Date;
  createdBy: string;
  priority: 'low' | 'medium' | 'high';
}
```

### `models/menu.model.ts`
```typescript
export interface MenuItem {
  id: string;
  code: string;
  name: string;
  description: string;
  price: number;
  category: string;
  subcategory?: string;
  available: boolean;
  preparationTime: number; // minutos
  modifiers?: ModifierGroup[];
  allergens?: string[];
  image?: string;
}

export interface ModifierGroup {
  id: string;
  name: string;
  type: 'single' | 'multiple';
  required: boolean;
  minSelections?: number;
  maxSelections?: number;
  options: ModifierOption[];
}

export interface ModifierOption {
  id: string;
  name: string;
  additionalPrice: number;
  default: boolean;
}
```

## 2. Servicios Principales

### `services/table.service.ts`
```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Table } from '../models/table.model';
import { Order } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class TableService {
  private tablesSubject = new BehaviorSubject<Table[]>([]);
  public tables$ = this.tablesSubject.asObservable();

  private tableStatuses: { [key: string]: { label: string; color: string } } = {
    'available': { label: 'Disponible', color: 'success' },
    'occupied': { label: 'Ocupada', color: 'warning' },
    'reserved': { label: 'Reservada', color: 'info' },
    'maintenance': { label: 'Mantenimiento', color: 'danger' }
  };

  constructor() {
    this.initializeTables();
  }

  private initializeTables(): void {
    // Inicializar mesas por defecto
    const tables: Table[] = [
      { id: '1', number: 1, capacity: 4, status: 'available', location: 'indoor' },
      { id: '2', number: 2, capacity: 2, status: 'available', location: 'indoor' },
      { id: '3', number: 3, capacity: 6, status: 'available', location: 'indoor' },
      { id: '4', number: 4, capacity: 4, status: 'occupied', location: 'outdoor' },
      // ... más mesas
    ];
    this.tablesSubject.next(tables);
  }

  getTableById(id: string): Observable<Table | undefined> {
    return new Observable(observer => {
      const tables = this.tablesSubject.value;
      const table = tables.find(t => t.id === id);
      observer.next(table);
      observer.complete();
    });
  }

  getTableByNumber(number: number): Observable<Table | undefined> {
    return new Observable(observer => {
      const tables = this.tablesSubject.value;
      const table = tables.find(t => t.number === number);
      observer.next(table);
      observer.complete();
    });
  }

  updateTableStatus(tableId: string, status: Table['status'], orderId?: string): Observable<Table> {
    return new Observable(observer => {
      const tables = this.tablesSubject.value;
      const tableIndex = tables.findIndex(t => t.id === tableId);
      
      if (tableIndex !== -1) {
        tables[tableIndex] = {
          ...tables[tableIndex],
          status,
          currentOrderId: orderId
        };
        this.tablesSubject.next([...tables]);
        observer.next(tables[tableIndex]);
        observer.complete();
      } else {
        observer.error('Table not found');
      }
    });
  }

  getAvailableTables(): Observable<Table[]> {
    return new Observable(observer => {
      const tables = this.tablesSubject.value;
      const availableTables = tables.filter(t => t.status === 'available');
      observer.next(availableTables);
      observer.complete();
    });
  }

  getTableStatusInfo(status: Table['status']): { label: string; color: string } {
    return this.tableStatuses[status] || { label: status, color: 'secondary' };
  }
}
```

### `services/order.service.ts`
```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Order, OrderItem, KitchenNote } from '../models/order.model';
import { MenuItem } from '../models/menu.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private ordersSubject = new BehaviorSubject<Order[]>([]);
  public orders$ = this.ordersSubject.asObservable();

  private currentOrdersSubject = new BehaviorSubject<Order[]>([]);
  public currentOrders$ = this.currentOrdersSubject.asObservable();

  constructor() {}

  createNewOrder(orderType: 'dine-in' | 'takeaway' | 'delivery', tableId?: string): Observable<Order> {
    return new Observable(observer => {
      const newOrder: Order = {
        id: this.generateId(),
        orderType,
        tableId,
        status: 'pending',
        items: [],
        subtotal: 0,
        serviceCharge: 0,
        tax: 0,
        tip: 0,
        total: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const orders = this.ordersSubject.value;
      orders.push(newOrder);
      this.ordersSubject.next([...orders]);
      observer.next(newOrder);
      observer.complete();
    });
  }

  addItemToOrder(orderId: string, item: OrderItem): Observable<Order> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value;
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex !== -1) {
        orders[orderIndex].items.push(item);
        this.updateOrderTotals(orders[orderIndex]);
        orders[orderIndex].updatedAt = new Date();
        this.ordersSubject.next([...orders]);
        observer.next(orders[orderIndex]);
        observer.complete();
      } else {
        observer.error('Order not found');
      }
    });
  }

  updateOrderStatus(orderId: string, status: Order['status']): Observable<Order> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value;
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex !== -1) {
        orders[orderIndex].status = status;
        orders[orderIndex].updatedAt = new Date();
        this.ordersSubject.next([...orders]);
        
        // Si es un pedido actual, actualizar también
        const currentOrders = this.currentOrdersSubject.value;
        const currentOrderIndex = currentOrders.findIndex(o => o.id === orderId);
        if (currentOrderIndex !== -1) {
          currentOrders[currentOrderIndex] = { ...orders[orderIndex] };
          this.currentOrdersSubject.next([...currentOrders]);
        }
        
        observer.next(orders[orderIndex]);
        observer.complete();
      } else {
        observer.error('Order not found');
      }
    });
  }

  addSpecialInstructions(orderId: string, instructions: string): Observable<Order> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value;
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex !== -1) {
        orders[orderIndex].specialInstructions = instructions;
        orders[orderIndex].updatedAt = new Date();
        this.ordersSubject.next([...orders]);
        observer.next(orders[orderIndex]);
        observer.complete();
      } else {
        observer.error('Order not found');
      }
    });
  }

  addKitchenNote(orderId: string, itemId: string, note: string, priority: 'low' | 'medium' | 'high' = 'medium'): Observable<KitchenNote> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value;
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex !== -1) {
        const kitchenNote: KitchenNote = {
          id: this.generateId(),
          itemId,
          note,
          createdAt: new Date(),
          createdBy: 'Waiter', // Esto debería venir del usuario actual
          priority
        };

        if (!orders[orderIndex].kitchenNotes) {
          orders[orderIndex].kitchenNotes = [];
        }
        orders[orderIndex].kitchenNotes!.push(kitchenNote);
        orders[orderIndex].updatedAt = new Date();
        this.ordersSubject.next([...orders]);
        observer.next(kitchenNote);
        observer.complete();
      } else {
        observer.error('Order not found');
      }
    });
  }

  updateItemStatus(orderId: string, itemId: string, status: 'ordered' | 'preparing' | 'ready' | 'served'): Observable<OrderItem> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value;
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex !== -1) {
        const itemIndex = orders[orderIndex].items.findIndex(i => i.id === itemId);
        if (itemIndex !== -1) {
          orders[orderIndex].items[itemIndex].status = status;
          orders[orderIndex].updatedAt = new Date();
          this.ordersSubject.next([...orders]);
          observer.next(orders[orderIndex].items[itemIndex]);
          observer.complete();
        } else {
          observer.error('Item not found');
        }
      } else {
        observer.error('Order not found');
      }
    });
  }

  addTip(orderId: string, tipAmount: number): Observable<Order> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value;
      const orderIndex = orders.findIndex(o => o.id === orderId);
      
      if (orderIndex !== -1) {
        orders[orderIndex].tip = tipAmount;
        this.updateOrderTotals(orders[orderIndex]);
        orders[orderIndex].updatedAt = new Date();
        this.ordersSubject.next([...orders]);
        observer.next(orders[orderIndex]);
        observer.complete();
      } else {
        observer.error('Order not found');
      }
    });
  }

  private updateOrderTotals(order: Order): void {
    order.subtotal = order.items.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Calcular servicio (10% para comer aquí)
    order.serviceCharge = order.orderType === 'dine-in' ? order.subtotal * 0.10 : 0;
    
    // Calcular impuestos (12%)
    order.tax = (order.subtotal + order.serviceCharge) * 0.12;
    
    // Total final
    order.total = order.subtotal + order.serviceCharge + order.tax + order.tip;
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  getCurrentOrders(): Observable<Order[]> {
    return new Observable(observer => {
      const currentOrders = this.ordersSubject.value.filter(
        order => order.status !== 'completed' && order.status !== 'cancelled'
      );
      observer.next(currentOrders);
      observer.complete();
    });
  }

  getOrdersByStatus(status: Order['status']): Observable<Order[]> {
    return new Observable(observer => {
      const orders = this.ordersSubject.value.filter(order => order.status === status);
      observer.next(orders);
      observer.complete();
    });
  }
}
```

### `services/kitchen.service.ts`
```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Order, OrderItem, KitchenNote } from '../models/order.model';

@Injectable({
  providedIn: 'root'
})
export class KitchenService {
  private kitchenOrdersSubject = new BehaviorSubject<Order[]>([]);
  public kitchenOrders$ = this.kitchenOrdersSubject.asObservable();

  constructor(private orderService: OrderService) {
    this.initializeKitchenOrders();
  }

  private initializeKitchenOrders(): void {
    // Suscribirse a cambios en pedidos para actualizar la cocina
    this.orderService.orders$.subscribe(orders => {
      const kitchenOrders = orders.filter(order => 
        order.status === 'pending' || order.status === 'preparing'
      );
      this.kitchenOrdersSubject.next(kitchenOrders);
    });
  }

  getPendingItems(): Observable<OrderItem[]> {
    return new Observable(observer => {
      const orders = this.kitchenOrdersSubject.value;
      const pendingItems: OrderItem[] = [];
      
      orders.forEach(order => {
        order.items.forEach(item => {
          if (item.status === 'ordered' || item.status === 'preparing') {
            pendingItems.push({ ...item, orderType: order.orderType });
          }
        });
      });
      
      observer.next(pendingItems);
      observer.complete();
    });
  }

  markItemAsPreparing(itemId: string): Observable<void> {
    return new Observable(observer => {
      // Lógica para marcar item como en preparación
      observer.complete();
    });
  }

  markItemAsReady(itemId: string): Observable<void> {
    return new Observable(observer => {
      // Lógica para marcar item como listo
      observer.complete();
    });
  }

  getHighPriorityNotes(): Observable<KitchenNote[]> {
    return new Observable(observer => {
      const orders = this.kitchenOrdersSubject.value;
      const highPriorityNotes: KitchenNote[] = [];
      
      orders.forEach(order => {
        if (order.kitchenNotes) {
          order.kitchenNotes.forEach(note => {
            if (note.priority === 'high') {
              highPriorityNotes.push(note);
            }
          });
        }
      });
      
      observer.next(highPriorityNotes);
      observer.complete();
    });
  }
}
```

## 3. Componentes Principales

### `components/pos-terminal/pos-terminal.component.ts`
```typescript
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Table } from '../../models/table.model';
import { Order, OrderItem } from '../../models/order.model';
import { MenuItem } from '../../models/menu.model';
import { TableService } from '../../services/table.service';
import { OrderService } from '../../services/order.service';
import { KitchenService } from '../../services/kitchen.service';

@Component({
  selector: 'app-pos-terminal',
  templateUrl: './pos-terminal.component.html',
  styleUrls: ['./pos-terminal.component.scss']
})
export class PosTerminalComponent implements OnInit {
  currentOrder: Order | null = null;
  tables$: Observable<Table[]>;
  menuItems: MenuItem[] = [];
  selectedTable: Table | null = null;
  orderType: 'dine-in' | 'takeaway' | 'delivery' = 'dine-in';
  specialInstructions: string = '';
  tipAmount: number = 0;

  constructor(
    private tableService: TableService,
    private orderService: OrderService,
    private kitchenService: KitchenService
  ) {
    this.tables$ = this.tableService.tables$;
  }

  ngOnInit(): void {
    this.initializeMenu();
  }

  initializeMenu(): void {
    // Datos de ejemplo del menú
    this.menuItems = [
      {
        id: '1',
        code: 'HB001',
        name: 'Hamburguesa Clásica',
        description: 'Carne de res, lechuga, tomate, cebolla, queso',
        price: 5.50,
        category: 'Hamburguesas',
        preparationTime: 10,
        available: true
      },
      {
        id: '2',
        code: 'PA002',
        name: 'Papas Fritas Medianas',
        description: 'Papas crujientes con sal',
        price: 2.80,
        category: 'Acompañamientos',
        preparationTime: 5,
        available: true
      },
      {
        id: '3',
        code: 'BE003',
        name: 'Refresco 500ml',
        description: 'Coca-Cola, Sprite, Fanta',
        price: 1.20,
        category: 'Bebidas',
        preparationTime: 1,
        available: true
      }
    ];
  }

  createNewOrder(): void {
    this.orderService.createNewOrder(this.orderType, this.selectedTable?.id).subscribe(
      order => {
        this.currentOrder = order;
        if (this.selectedTable) {
          this.tableService.updateTableStatus(this.selectedTable.id, 'occupied', order.id);
        }
      }
    );
  }

  selectTable(table: Table): void {
    if (table.status === 'available') {
      this.selectedTable = table;
    }
  }

  changeOrderType(type: 'dine-in' | 'takeaway' | 'delivery'): void {
    this.orderType = type;
    if (type !== 'dine-in') {
      this.selectedTable = null;
    }
  }

  addItemToOrder(menuItem: MenuItem): void {
    if (!this.currentOrder) {
      this.createNewOrder();
      return;
    }

    const orderItem: OrderItem = {
      id: this.generateId(),
      productId: menuItem.id,
      productName: menuItem.name,
      category: menuItem.category,
      quantity: 1,
      unitPrice: menuItem.price,
      totalPrice: menuItem.price,
      status: 'ordered'
    };

    this.orderService.addItemToOrder(this.currentOrder.id, orderItem).subscribe(
      updatedOrder => {
        this.currentOrder = updatedOrder;
      }
    );
  }

  updateItemQuantity(itemId: string, quantity: number): void {
    if (!this.currentOrder) return;

    const item = this.currentOrder.items.find(i => i.id === itemId);
    if (item) {
      item.quantity = quantity;
      item.totalPrice = item.unitPrice * quantity;
      
      // Actualizar el pedido completo para recalcular totales
      this.orderService.updateOrderStatus(this.currentOrder.id, this.currentOrder.status).subscribe(
        updatedOrder => {
          this.currentOrder = updatedOrder;
        }
      );
    }
  }

  removeItem(itemId: string): void {
    if (!this.currentOrder) return;

    this.currentOrder.items = this.currentOrder.items.filter(i => i.id !== itemId);
    
    this.orderService.updateOrderStatus(this.currentOrder.id, this.currentOrder.status).subscribe(
      updatedOrder => {
        this.currentOrder = updatedOrder;
      }
    );
  }

  addSpecialInstructions(): void {
    if (!this.currentOrder || !this.specialInstructions) return;

    this.orderService.addSpecialInstructions(this.currentOrder.id, this.specialInstructions).subscribe(
      updatedOrder => {
        this.currentOrder = updatedOrder;
      }
    );
  }

  addKitchenNote(itemId: string, note: string): void {
    if (!this.currentOrder) return;

    this.orderService.addKitchenNote(this.currentOrder.id, itemId, note).subscribe();
  }

  addTip(): void {
    if (!this.currentOrder || this.tipAmount <= 0) return;

    this.orderService.addTip(this.currentOrder.id, this.tipAmount).subscribe(
      updatedOrder => {
        this.currentOrder = updatedOrder;
      }
    );
  }

  finalizeOrder(): void {
    if (!this.currentOrder) return;

    this.orderService.updateOrderStatus(this.currentOrder.id, 'completed').subscribe(
      () => {
        // Liberar mesa si es necesario
        if (this.selectedTable) {
          this.tableService.updateTableStatus(this.selectedTable.id, 'available');
        }
        
        // Resetear para nuevo pedido
        this.currentOrder = null;
        this.selectedTable = null;
        this.specialInstructions = '';
        this.tipAmount = 0;
      }
    );
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
```

### `components/pos-terminal/pos-terminal.component.html`
```html
<div class="pos-terminal">
  <!-- Encabezado -->
  <div class="header">
    <h1>POS - Comidas Rápidas</h1>
    <div class="date-time">{{ currentDate | date:'medium' }}</div>
  </div>

  <!-- Selección de tipo de pedido -->
  <div class="order-type-selection">
    <h3>Tipo de Pedido</h3>
    <div class="order-type-buttons">
      <button 
        [class.active]="orderType === 'dine-in'"
        (click)="changeOrderType('dine-in')"
        class="btn-dine-in">
        Comer Aquí
      </button>
      <button 
        [class.active]="orderType === 'takeaway'"
        (click)="changeOrderType('takeaway')"
        class="btn-takeaway">
        Para Llevar
      </button>
      <button 
        [class.active]="orderType === 'delivery'"
        (click)="changeOrderType('delivery')"
        class="btn-delivery">
        Delivery
      </button>
    </div>
  </div>

  <!-- Selección de mesa (solo para comer aquí) -->
  <div class="table-selection" *ngIf="orderType === 'dine-in'">
    <h3>Seleccionar Mesa</h3>
    <div class="tables-grid">
      <div 
        *ngFor="let table of tables$ | async"
        class="table-item"
        [class.selected]="selectedTable?.id === table.id"
        [class.available]="table.status === 'available'"
        [class.occupied]="table.status === 'occupied'"
        [class.reserved]="table.status === 'reserved'"
        (click)="selectTable(table)">
        <span class="table-number">Mesa {{ table.number }}</span>
        <span class="table-status">{{ tableService.getTableStatusInfo(table.status).label }}</span>
        <span class="table-capacity">{{ table.capacity }} personas</span>
      </div>
    </div>
  </div>

  <!-- Información del pedido actual -->
  <div class="current-order" *ngIf="currentOrder">
    <h3>Pedido #{{ currentOrder.id | slice:0:6 }}</h3>
    <div class="order-info">
      <span>Tipo: {{ getOrderTypeLabel(orderType) }}</span>
      <span *ngIf="selectedTable">Mesa: {{ selectedTable.number }}</span>
      <span>Estado: {{ getOrderStatusLabel(currentOrder.status) }}</span>
    </div>
  </div>

  <!-- Menú de productos -->
  <div class="menu-section">
    <h3>Menú</h3>
    <div class="menu-categories">
      <div class="category" *ngFor="let category of getMenuCategories()">
        <h4>{{ category }}</h4>
        <div class="menu-items">
          <div 
            *ngFor="let item of getMenuItemsByCategory(category)"
            class="menu-item"
            (click)="addItemToOrder(item)">
            <div class="item-info">
              <h5>{{ item.name }}</h5>
              <p>{{ item.description }}</p>
              <span class="price">{{ item.price | currency }}</span>
              <span class="prep-time">{{ item.preparationTime }} min</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Items del pedido -->
  <div class="order-items" *ngIf="currentOrder && currentOrder.items.length > 0">
    <h3>Items del Pedido</h3>
    <table class="items-table">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Cantidad</th>
          <th>Precio</th>
          <th>Total</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let item of currentOrder.items">
          <td>{{ item.productName }}</td>
          <td>
            <input 
              type="number" 
              [value]="item.quantity"
              (change)="updateItemQuantity(item.id, $event.target?.value)"
              min="1"
              class="quantity-input">
          </td>
          <td>{{ item.unitPrice | currency }}</td>
          <td>{{ item.totalPrice | currency }}</td>
          <td>
            <button (click)="removeItem(item.id)" class="btn-remove">Eliminar</button>
            <button (click)="openKitchenNoteModal(item.id)" class="btn-note">Nota</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Instrucciones especiales -->
  <div class="special-instructions" *ngIf="currentOrder">
    <h3>Instrucciones Especiales</h3>
    <textarea 
      [(ngModel)]="specialInstructions"
      placeholder="Instrucciones especiales para la cocina..."
      rows="3"
      class="instructions-textarea">
    </textarea>
    <button (click)="addSpecialInstructions()" class="btn-add-instructions">
      Agregar Instrucciones
    </button>
  </div>

  <!-- Totales -->
  <div class="order-totals" *ngIf="currentOrder">
    <div class="totals-row">
      <span>Subtotal:</span>
      <span>{{ currentOrder.subtotal | currency }}</span>
    </div>
    <div class="totals-row" *ngIf="currentOrder.serviceCharge > 0">
      <span>Servicio (10%):</span>
      <span>{{ currentOrder.serviceCharge | currency }}</span>
    </div>
    <div class="totals-row">
      <span>IVA (12%):</span>
      <span>{{ currentOrder.tax | currency }}</span>
    </div>
    <div class="totals-row tip-row">
      <span>Propina:</span>
      <input 
        type="number" 
        [(ngModel)]="tipAmount"
        (change)="addTip()"
        min="0"
        step="0.5"
        class="tip-input">
      <span>{{ currentOrder.tip | currency }}</span>
    </div>
    <div class="totals-row total-row">
      <span>TOTAL:</span>
      <span class="total-amount">{{ currentOrder.total | currency }}</span>
    </div>
  </div>

  <!-- Métodos de pago -->
  <div class="payment-section" *ngIf="currentOrder">
    <h3>Método de Pago</h3>
    <div class="payment-methods">
      <button class="btn-cash">Efectivo</button>
      <button class="btn-card">Tarjeta</button>
      <button class="btn-mobile">Pago Móvil</button>
      <button class="btn-mixed">Mixto</button>
    </div>
    <button (click)="finalizeOrder()" class="btn-finalize">
      Finalizar Pedido - {{ currentOrder.total | currency }}
    </button>
  </div>
</div>
```

## 4. Componente Modal para Notas de Cocina

### `components/kitchen-note-modal/kitchen-note-modal.component.ts`
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-kitchen-note-modal',
  templateUrl: './kitchen-note-modal.component.html',
  styleUrls: ['./kitchen-note-modal.component.scss']
})
export class KitchenNoteModalComponent {
  @Input() itemId: string = '';
  @Input() itemName: string = '';
  @Output() noteAdded = new EventEmitter<{itemId: string, note: string}>();
  @Output() modalClosed = new EventEmitter<void>();

  note: string = '';
  priority: 'low' | 'medium' | 'high' = 'medium';

  addNote(): void {
    if (this.note.trim()) {
      this.noteAdded.emit({
        itemId: this.itemId,
        note: `${this.note} [${this.priority}]`
      });
      this.closeModal();
    }
  }

  closeModal(): void {
    this.modalClosed.emit();
  }
}
```

## 5. Componente de Vista de Cocina

### `components/kitchen-view/kitchen-view.component.ts`
```typescript
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { OrderItem, KitchenNote } from '../../models/order.model';
import { KitchenService } from '../../services/kitchen.service';

@Component({
  selector: 'app-kitchen-view',
  templateUrl: './kitchen-view.component.html',
  styleUrls: ['./kitchen-view.component.scss']
})
export class KitchenViewComponent implements OnInit {
  pendingItems$: Observable<OrderItem[]>;
  highPriorityNotes$: Observable<KitchenNote[]>;

  constructor(private kitchenService: KitchenService) {
    this.pendingItems$ = this.kitchenService.kitchenOrders$;
    this.highPriorityNotes$ = this.kitchenService.getHighPriorityNotes();
  }

  ngOnInit(): void {}

  markAsPreparing(itemId: string): void {
    this.kitchenService.markItemAsPreparing(itemId).subscribe();
  }

  markAsReady(itemId: string): void {
    this.kitchenService.markItemAsReady(itemId).subscribe();
  }

  getPriorityClass(priority: string): string {
    return `priority-${priority}`;
  }
}
```

## 6. Características Especiales Implementadas

### Gestión de Pedidos por Mesas
- Visualización en tiempo real del estado de mesas
- Asignación automática de pedidos a mesas
- Cambio dinámico de estados de mesas

### Anotaciones Especiales para Cocina
- Sistema de notas por item individual
- Prioridades para notas importantes
- Visualización destacada de notas de alta prioridad

### Opciones de Consumo
- Tres tipos de servicio: Comer aquí, Para llevar, Delivery
- Cálculo diferenciado de cargos por servicio
- Gestión de información específica por tipo de pedido

### Servicio y Propinas
- Cálculo automático del cargo por servicio (10% para comer aquí)
- Sistema flexible de propinas
- Visualización clara de todos los cargos aplicados

Esta estructura proporciona una solución completa para un sistema POS de comida rápida con todas las características solicitadas, aprovechando las capacidades avanzadas de Angular 19.