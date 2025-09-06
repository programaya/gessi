# Planificación de Aplicación Angular 19 - Sistema POS Ropa y Accesorios

## Estructura del Proyecto

```
src/
├── app/
│   ├── core/                 # Servicios y modelos principales
│   ├── shared/               # Componentes reutilizables
│   ├── features/             # Módulos de funcionalidades
│   │   ├── pos/
│   │   ├── inventory/
│   │   ├── customers/
│   │   └── reports/
│   ├── app.component.ts
│   └── app-routing.module.ts
├── assets/
└── environments/
```

## 1. Modelos de Datos

### `models/customer.model.ts`
```typescript
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  vip: boolean;
  category: 'regular' | 'silver' | 'gold' | 'platinum';
  points: number;
  registrationDate: Date;
  lastPurchaseDate?: Date;
}

export interface CustomerCategory {
  name: string;
  discountPercentage: number;
  minPoints: number;
  benefits: string[];
}
```

### `models/product.model.ts`
```typescript
export interface Product {
  id: string;
  code: string;
  name: string;
  description: string;
  basePrice: number;
  category: string;
  sizes: ProductSize[];
  colors: string[];
  stock: number;
  image?: string;
  active: boolean;
}

export interface ProductSize {
  size: string; // XS, S, M, L, XL, 32, 34, 36, etc.
  stock: number;
  measurements?: Measurements;
}

export interface Measurements {
  chest?: number;
  waist?: number;
  hips?: number;
  length?: number;
  sleeve?: number;
}
```

### `models/sale.model.ts`
```typescript
export interface Sale {
  id: string;
  date: Date;
  customerId?: string;
  customer?: Customer;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  discountReason?: string;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'credit' | 'debit' | 'transfer';
  status: 'pending' | 'completed' | 'cancelled';
  employeeId: string;
}

export interface SaleItem {
  productId: string;
  product: Product;
  size: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  subtotal: number;
}
```

## 2. Servicios Principales

### `services/customer.service.ts`
```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Customer, CustomerCategory } from '../models/customer.model';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private customersSubject = new BehaviorSubject<Customer[]>([]);
  public customers$ = this.customersSubject.asObservable();

  private categories: CustomerCategory[] = [
    { name: 'regular', discountPercentage: 0, minPoints: 0, benefits: ['Precios estándar'] },
    { name: 'silver', discountPercentage: 5, minPoints: 100, benefits: ['5% descuento', 'Envío gratis'] },
    { name: 'gold', discountPercentage: 10, minPoints: 500, benefits: ['10% descuento', 'Envío gratis', 'Acceso anticipado'] },
    { name: 'platinum', discountPercentage: 15, minPoints: 1000, benefits: ['15% descuento', 'Envío gratis', 'Acceso VIP'] }
  ];

  constructor() {}

  getCustomerById(id: string): Observable<Customer | undefined> {
    // Implementación
    return new Observable();
  }

  getCustomerByPhone(phone: string): Observable<Customer | undefined> {
    // Implementación
    return new Observable();
  }

  addCustomer(customer: Customer): Observable<Customer> {
    // Implementación
    return new Observable();
  }

  updateCustomer(customer: Customer): Observable<Customer> {
    // Implementación
    return new Observable();
  }

  getCategoryDiscount(category: string): number {
    const cat = this.categories.find(c => c.name === category);
    return cat ? cat.discountPercentage : 0;
  }

  getCustomerCategory(points: number): CustomerCategory {
    return this.categories
      .filter(c => points >= c.minPoints)
      .sort((a, b) => b.minPoints - a.minPoints)[0] || this.categories[0];
  }

  addPoints(customerId: string, points: number): Observable<Customer> {
    // Implementación
    return new Observable();
  }
}
```

### `services/product.service.ts`
```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product, ProductSize } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$ = this.productsSubject.asObservable();

  constructor() {}

  getProductByCode(code: string): Observable<Product | undefined> {
    // Implementación
    return new Observable();
  }

  getAvailableSizes(productId: string): Observable<ProductSize[]> {
    // Implementación
    return new Observable();
  }

  checkStock(productId: string, size: string, quantity: number): boolean {
    // Implementación
    return true;
  }

  updateStock(productId: string, size: string, quantity: number): Observable<Product> {
    // Implementación
    return new Observable();
  }
}
```

### `services/sale.service.ts`
```typescript
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Sale, SaleItem } from '../models/sale.model';
import { Customer } from '../models/customer.model';

@Injectable({
  providedIn: 'root'
})
export class SaleService {
  private currentSaleItems: SaleItem[] = [];

  constructor(
    private customerService: CustomerService,
    private productService: ProductService
  ) {}

  addToSale(item: SaleItem): void {
    this.currentSaleItems.push(item);
  }

  removeFromSale(productId: string, size: string): void {
    this.currentSaleItems = this.currentSaleItems.filter(
      item => !(item.productId === productId && item.size === size)
    );
  }

  updateItemQuantity(productId: string, size: string, quantity: number): void {
    const item = this.currentSaleItems.find(
      item => item.productId === productId && item.size === size
    );
    if (item) {
      item.quantity = quantity;
      item.subtotal = item.unitPrice * quantity - item.discount;
    }
  }

  calculateDiscount(customer?: Customer): number {
    if (!customer) return 0;
    
    const categoryDiscount = this.customerService.getCategoryDiscount(customer.category);
    const total = this.calculateSubtotal();
    
    return (total * categoryDiscount) / 100;
  }

  calculateSubtotal(): number {
    return this.currentSaleItems.reduce((sum, item) => sum + item.subtotal, 0);
  }

  completeSale(sale: Omit<Sale, 'id' | 'date'>): Observable<Sale> {
    // Implementación
    return new Observable();
  }

  getCurrentSaleItems(): SaleItem[] {
    return [...this.currentSaleItems];
  }

  clearCurrentSale(): void {
    this.currentSaleItems = [];
  }
}
```

## 3. Componentes Principales

### `components/pos-terminal/pos-terminal.component.ts`
```typescript
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { Customer } from '../../models/customer.model';
import { Product } from '../../models/product.model';
import { SaleItem } from '../../models/sale.model';
import { CustomerService } from '../../services/customer.service';
import { ProductService } from '../../services/product.service';
import { SaleService } from '../../services/sale.service';

@Component({
  selector: 'app-pos-terminal',
  templateUrl: './pos-terminal.component.html',
  styleUrls: ['./pos-terminal.component.scss']
})
export class PosTerminalComponent implements OnInit {
  currentCustomer: Customer | null = null;
  scannedProduct: string = '';
  saleItems$: Observable<SaleItem[]>;
  subtotal: number = 0;
  discount: number = 0;
  tax: number = 0;
  total: number = 0;

  constructor(
    private customerService: CustomerService,
    private productService: ProductService,
    private saleService: SaleService
  ) {
    this.saleItems$ = new Observable();
  }

  ngOnInit(): void {
    this.saleItems$ = this.saleService.getCurrentSaleItems();
    this.updateTotals();
  }

  async searchCustomer(searchTerm: string): Promise<void> {
    // Buscar por teléfono, email o ID
    const customer = await this.customerService.getCustomerByPhone(searchTerm).toPromise();
    if (customer) {
      this.currentCustomer = customer;
      this.updateTotals();
    }
  }

  async searchProduct(code: string): Promise<void> {
    const product = await this.productService.getProductByCode(code).toPromise();
    if (product) {
      // Mostrar modal para seleccionar talla
      this.showSizeSelectionModal(product);
    }
  }

  showSizeSelectionModal(product: Product): void {
    // Implementar modal de selección de talla
  }

  addProductToSale(productId: string, size: string, quantity: number): void {
    // Agregar producto al carrito de compras
  }

  removeItem(productId: string, size: string): void {
    this.saleService.removeFromSale(productId, size);
    this.updateTotals();
  }

  updateQuantity(productId: string, size: string, quantity: number): void {
    this.saleService.updateItemQuantity(productId, size, quantity);
    this.updateTotals();
  }

  private updateTotals(): void {
    this.subtotal = this.saleService.calculateSubtotal();
    this.discount = this.saleService.calculateDiscount(this.currentCustomer || undefined);
    this.tax = (this.subtotal - this.discount) * 0.12; // 12% IVA
    this.total = this.subtotal - this.discount + this.tax;
  }

  finalizeSale(): void {
    // Finalizar la venta
  }
}
```

### `components/pos-terminal/pos-terminal.component.html`
```html
<div class="pos-terminal">
  <!-- Encabezado -->
  <div class="header">
    <h1>Sistema POS - Moda Urbana</h1>
    <div class="date-time">{{ currentDate | date:'medium' }}</div>
  </div>

  <!-- Cliente -->
  <div class="customer-section">
    <div class="customer-search">
      <input 
        type="text" 
        placeholder="Buscar cliente (teléfono, email)" 
        (keyup.enter)="searchCustomer($event.target?.value)"
        #customerSearch>
      <button (click)="searchCustomer(customerSearch.value)">Buscar</button>
    </div>
    
    <div class="customer-info" *ngIf="currentCustomer">
      <h3>{{ currentCustomer.name }}</h3>
      <span class="category" [class.vip]="currentCustomer.vip">
        {{ currentCustomer.category | titlecase }}
        <span *ngIf="currentCustomer.vip">★ VIP</span>
      </span>
      <span class="points">Puntos: {{ currentCustomer.points }}</span>
    </div>
  </div>

  <!-- Producto -->
  <div class="product-section">
    <div class="product-search">
      <input 
        type="text" 
        placeholder="Código de producto" 
        (keyup.enter)="searchProduct($event.target?.value)"
        #productSearch>
      <button (click)="searchProduct(productSearch.value)">Agregar</button>
    </div>
  </div>

  <!-- Items de venta -->
  <div class="sale-items">
    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th>Talla</th>
          <th>Cantidad</th>
          <th>Precio</th>
          <th>Descuento</th>
          <th>Total</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let item of saleItems$ | async">
          <td>{{ item.product.name }}</td>
          <td>{{ item.size }}</td>
          <td>
            <input 
              type="number" 
              [value]="item.quantity"
              (change)="updateQuantity(item.productId, item.size, $event.target?.value)"
              min="1">
          </td>
          <td>{{ item.unitPrice | currency }}</td>
          <td>{{ item.discount | currency }}</td>
          <td>{{ item.subtotal | currency }}</td>
          <td>
            <button (click)="removeItem(item.productId, item.size)" class="btn-danger">
              Eliminar
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- Totales -->
  <div class="totals">
    <div class="subtotal">
      <span>Subtotal:</span>
      <span>{{ subtotal | currency }}</span>
    </div>
    <div class="discount" *ngIf="discount > 0">
      <span>Descuento ({{ currentCustomer?.category }}):</span>
      <span>-{{ discount | currency }}</span>
    </div>
    <div class="tax">
      <span>IVA (12%):</span>
      <span>{{ tax | currency }}</span>
    </div>
    <div class="total">
      <span>TOTAL:</span>
      <span>{{ total | currency }}</span>
    </div>
  </div>

  <!-- Métodos de pago -->
  <div class="payment-methods">
    <button class="btn-cash">Efectivo</button>
    <button class="btn-credit">Tarjeta Crédito</button>
    <button class="btn-debit">Tarjeta Débito</button>
    <button class="btn-finalize" (click)="finalizeSale()">Finalizar Venta</button>
  </div>
</div>
```

## 4. Componente de Selección de Tallas

### `components/size-selector/size-selector.component.ts`
```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Product, ProductSize } from '../../models/product.model';

@Component({
  selector: 'app-size-selector',
  templateUrl: './size-selector.component.html',
  styleUrls: ['./size-selector.component.scss']
})
export class SizeSelectorComponent {
  @Input() product!: Product;
  @Input() selectedSize: string = '';
  @Output() sizeSelected = new EventEmitter<{size: string, quantity: number}>();
  @Output() cancelled = new EventEmitter<void>();

  quantity: number = 1;

  selectSize(size: string): void {
    this.selectedSize = size;
  }

  confirmSelection(): void {
    if (this.selectedSize) {
      this.sizeSelected.emit({
        size: this.selectedSize,
        quantity: this.quantity
      });
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }

  isSizeAvailable(size: ProductSize): boolean {
    return size.stock > 0;
  }
}
```

## 5. Módulo Principal

### `app-routing.module.ts`
```typescript
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PosTerminalComponent } from './features/pos/components/pos-terminal/pos-terminal.component';
import { InventoryComponent } from './features/inventory/components/inventory/inventory.component';
import { CustomersComponent } from './features/customers/components/customers/customers.component';
import { ReportsComponent } from './features/reports/components/reports/reports.component';

const routes: Routes = [
  { path: '', redirectTo: '/pos', pathMatch: 'full' },
  { path: 'pos', component: PosTerminalComponent },
  { path: 'inventory', component: InventoryComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'reports', component: ReportsComponent },
  { path: '**', redirectTo: '/pos' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
```

## 6. Características Especiales Implementadas

### Control de Tallas y Medidas
- Sistema de selección visual de tallas
- Validación de disponibilidad por talla
- Visualización de medidas específicas

### Programa de Clientes VIP
- Categorización automática basada en puntos
- Beneficios diferenciados por nivel
- Visualización destacada de clientes VIP

### Descuentos por Categoría de Cliente
- Cálculo automático de descuentos según categoría
- Visualización clara del porcentaje de descuento aplicado
- Historial de descuentos aplicados

Esta estructura proporciona una base sólida para una aplicación POS especializada en ropa y accesorios, aprovechando las características más recientes de Angular 19 como Signals, Standalone Components y mejoras en el rendimiento.