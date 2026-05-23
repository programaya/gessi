Claro, puedo ayudarte a generar el código para el componente de modal de pagos y una estructura base para el arqueo de cajas. Sin embargo, hay limitaciones importantes sobre qué puedo hacer directamente:

1.  **Cloud Functions de Firebase para APIs Externas:** No puedo generar directamente las Cloud Functions de Firebase que interactúen con las APIs específicas de MercadoPago, MODO, etc. Esto requiere:
    *   Conocimiento profundo de la API específica de cada proveedor (documentación oficial).
    *   Manejo seguro de credenciales (tokens de acceso, claves privadas) en el entorno de Firebase Functions.
    *   Implementación de la lógica de negocio específica para crear preferencias de pago, manejar webhooks, etc.
    *   Pruebas exhaustivas.
    *   **Mi recomendación:** Debes seguir la documentación oficial de la pasarela elegida (por ejemplo, [Documentación de MercadoPago](https://www.mercadopago.com.ar/developers/es/reference)) y usar su SDK oficial (por ejemplo, `mercadopago-nodejs-sdk` para Node.js en tus Functions) para crear las funciones específicas. Puedo ayudarte conceptualmente o con fragmentos pequeños de código para backend si me das más detalles de la integración que elijas.

2.  **Listado de Cajas:** La definición de "listado de cajas" puede variar. ¿Es una lista de cajas físicas (Caja 1, Caja 2)? ¿O más bien un historial de cierres de caja (arqueos realizados)? El componente principal aquí sería el **modal de pagos** y la lógica de **arqueo/cierre de caja** posterior. Generaré el modal y una base para la gestión de cierres/arqueos.

A continuación, te proporciono los archivos para el componente modal de pagos (`payment-modal`) y una estructura inicial para la vista de cierre de caja (`cash-register-closing`). Recuerda que este es un **esqueleto funcional** que probablemente necesites adaptar y completar según tu modelo de datos exacto, servicios existentes y lógica de negocio.

---

### Archivo 1: `src/app/components/payment-modal/payment-modal.component.ts`

```typescript
import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

// Suponiendo modelos básicos
interface PaymentMethod {
  id: string;
  name: string;
  type: 'cash' | 'debit_card' | 'credit_card' | 'virtual_wallet' | 'check'; // Tipos posibles
}

interface Invoice {
  id: string; // O el tipo de ID que uses
  totalAmount: number;
  // Otros campos relevantes...
}

@Component({
  selector: 'app-payment-modal',
  templateUrl: './payment-modal.component.html',
  styleUrls: ['./payment-modal.component.scss']
})
export class PaymentModalComponent {

  paymentForm: FormGroup;
  invoiceTotal: number;
  remainingAmount: number;
  selectedPayments: any[] = []; // Array para almacenar pagos parciales

  // Simulación de métodos de pago disponibles (esto podría venir de un servicio)
  availablePaymentMethods: PaymentMethod[] = [
    { id: 'cash', name: 'Efectivo', type: 'cash' },
    { id: 'debit_card', name: 'Tarjeta de Débito', type: 'debit_card' },
    { id: 'credit_card', name: 'Tarjeta de Crédito', type: 'credit_card' },
    { id: 'mp_wallet', name: 'Mercado Pago', type: 'virtual_wallet' }, // Ejemplo
    { id: 'modo_wallet', name: 'MODO', type: 'virtual_wallet' },     // Ejemplo
    { id: 'check', name: 'Cheque', type: 'check' },
    // ... agregar más según sea necesario
  ];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<PaymentModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { invoice: Invoice }
  ) {
    this.invoiceTotal = data.invoice.totalAmount;
    this.remainingAmount = this.invoiceTotal;

    this.paymentForm = this.fb.group({
      paymentMethod: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01), Validators.max(this.remainingAmount)]],
      // Campos específicos pueden agregarse condicionalmente o mediante lógica adicional
      cardNumber: [''], // Ejemplo para tarjetas
      cardHolder: [''],
      expiryDate: [''],
      cvv: [''],
      walletId: [''], // Ejemplo para billeteras
      checkNumber: [''] // Ejemplo para cheques
    });

    // Suscribirse a cambios en el monto para recalcular pendiente
    this.paymentForm.get('amount')?.valueChanges.subscribe(value => {
      const numValue = parseFloat(value) || 0;
      // Validar que el monto no exceda el pendiente
      if (numValue > this.remainingAmount) {
        this.paymentForm.get('amount')?.setValue(this.remainingAmount.toFixed(2));
      }
    });
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  onAddPayment(): void {
    if (this.paymentForm.valid && this.remainingAmount > 0) {
      const paymentData = this.paymentForm.value;
      const amountToAdd = parseFloat(paymentData.amount);

      if (amountToAdd <= this.remainingAmount) {
        this.selectedPayments.push({ ...paymentData });
        this.remainingAmount -= amountToAdd;
        this.paymentForm.reset(); // Reiniciar solo el formulario de entrada
        this.paymentForm.patchValue({ amount: '' }); // Limpiar el campo de monto específico
        // Ocultar campos específicos si se cambia el método
        this.updateSpecificFieldsVisibility(paymentData.paymentMethod);
      }
    }
  }

  removePayment(index: number): void {
    const removedPayment = this.selectedPayments.splice(index, 1)[0];
    this.remainingAmount += parseFloat(removedPayment.amount);
  }

  onSubmit(): void {
    if (this.selectedPayments.length > 0) {
      // Aquí iría la lógica para procesar todos los pagos seleccionados
      console.log('Pagos a procesar:', this.selectedPayments);
      // - Validar cada tipo de pago
      // - Llamar a servicios para procesar pagos electrónicos (mediante Cloud Functions)
      // - Registrar pagos en efectivo/local
      // - Finalizar factura si el total se cubre
      if (this.remainingAmount <= 0) {
         // Emitir evento o llamar a servicio para finalizar factura
         console.log('Factura pagada completamente.');
         this.dialogRef.close({ success: true, payments: this.selectedPayments });
      } else {
          console.log('Error: El total pagado no cubre el importe de la factura.');
          // Mostrar mensaje de error al usuario
      }
    } else {
       console.log('Error: No se han agregado pagos.');
       // Mostrar mensaje de error al usuario
    }
  }

  updateSpecificFieldsVisibility(selectedMethodId: string): void {
    const method = this.availablePaymentMethods.find(m => m.id === selectedMethodId);
    const controls = this.paymentForm.controls;

    // Resetear y ocultar todos los campos específicos primero
    Object.keys(controls).forEach(key => {
      if (['cardNumber', 'cardHolder', 'expiryDate', 'cvv', 'walletId', 'checkNumber'].includes(key)) {
        controls[key].clearValidators();
        controls[key].updateValueAndValidity();
      }
    });

    // Aplicar lógica según el tipo de método seleccionado
    if (method) {
      switch (method.type) {
        case 'debit_card':
        case 'credit_card':
          controls['cardNumber'].setValidators([Validators.required]);
          controls['cardHolder'].setValidators([Validators.required]);
          controls['expiryDate'].setValidators([Validators.required]);
          controls['cvv'].setValidators([Validators.required]);
          break;
        case 'virtual_wallet':
          controls['walletId'].setValidators([Validators.required]);
          break;
        case 'check':
          controls['checkNumber'].setValidators([Validators.required]);
          break;
        // Otros tipos pueden no requerir campos adicionales o requerir otros
      }
      Object.keys(controls).forEach(key => controls[key].updateValueAndValidity());
    }
  }

  getErrorMessage(fieldName: string): string {
    const control = this.paymentForm.get(fieldName);
    if (control?.hasError('required')) {
      return 'Campo requerido.';
    }
    if (control?.hasError('min')) {
      return 'El valor debe ser mayor a 0.';
    }
    if (control?.hasError('max')) {
      return `El valor no puede exceder ${this.remainingAmount.toFixed(2)}.`;
    }
    // Agregar más validaciones si es necesario
    return '';
  }
}
```

---

### Archivo 2: `src/app/components/payment-modal/payment-modal.component.html`

```html
<h2 mat-dialog-title>Pagos para la Factura</h2>

<div mat-dialog-content>
  <p><strong>Total Factura:</strong> ${{ invoiceTotal | number:'1.2-2' }}</p>
  <p><strong>Restante:</strong> ${{ remainingAmount | number:'1.2-2' }} <span *ngIf="remainingAmount <= 0">(Pagado)</span></p>

  <!-- Formulario para agregar un pago -->
  <form [formGroup]="paymentForm" (ngSubmit)="onAddPayment()">
    <mat-form-field appearance="fill">
      <mat-label>Método de Pago</mat-label>
      <mat-select formControlName="paymentMethod" (selectionChange)="updateSpecificFieldsVisibility($event.value)">
        <mat-option *ngFor="let method of availablePaymentMethods" [value]="method.id">
          {{ method.name }}
        </mat-option>
      </mat-select>
      <mat-error *ngIf="paymentForm.get('paymentMethod')?.invalid">Selecciona un método.</mat-error>
    </mat-form-field>

    <mat-form-field appearance="fill">
      <mat-label>Monto ($)</mat-label>
      <input matInput type="number" step="0.01" formControlName="amount" placeholder="Ingrese el monto">
      <mat-error *ngIf="paymentForm.get('amount')?.invalid">{{ getErrorMessage('amount') }}</mat-error>
    </mat-form-field>

    <!-- Campos específicos condicionales -->
    <div *ngIf="paymentForm.get('paymentMethod')?.value === 'debit_card' || paymentForm.get('paymentMethod')?.value === 'credit_card'">
      <mat-form-field appearance="fill">
        <mat-label>Número de Tarjeta</mat-label>
        <input matInput formControlName="cardNumber" placeholder="XXXX XXXX XXXX XXXX">
        <mat-error *ngIf="paymentForm.get('cardNumber')?.invalid">Requerido.</mat-error>
      </mat-form-field>
      <mat-form-field appearance="fill">
        <mat-label>Titular</mat-label>
        <input matInput formControlName="cardHolder" placeholder="Nombre como figura en la tarjeta">
        <mat-error *ngIf="paymentForm.get('cardHolder')?.invalid">Requerido.</mat-error>
      </mat-form-field>
      <mat-form-field appearance="fill">
        <mat-label>Vencimiento (MM/AA)</mat-label>
        <input matInput formControlName="expiryDate" placeholder="MM/AA">
        <mat-error *ngIf="paymentForm.get('expiryDate')?.invalid">Requerido.</mat-error>
      </mat-form-field>
      <mat-form-field appearance="fill">
        <mat-label>CVV</mat-label>
        <input matInput formControlName="cvv" placeholder="XXX">
        <mat-error *ngIf="paymentForm.get('cvv')?.invalid">Requerido.</mat-error>
      </mat-form-field>
    </div>

    <div *ngIf="paymentForm.get('paymentMethod')?.value === 'virtual_wallet'">
      <mat-form-field appearance="fill">
        <mat-label>ID/Usuario de la Billetera</mat-label>
        <input matInput formControlName="walletId" placeholder="ID o usuario">
        <mat-error *ngIf="paymentForm.get('walletId')?.invalid">Requerido.</mat-error>
      </mat-form-field>
    </div>

    <div *ngIf="paymentForm.get('paymentMethod')?.value === 'check'">
      <mat-form-field appearance="fill">
        <mat-label>Número de Cheque</mat-label>
        <input matInput formControlName="checkNumber" placeholder="Número del cheque">
        <mat-error *ngIf="paymentForm.get('checkNumber')?.invalid">Requerido.</mat-error>
      </mat-form-field>
    </div>

    <button mat-raised-button color="primary" type="submit" [disabled]="!paymentForm.valid || remainingAmount <= 0">
      Agregar Pago
    </button>
  </form>

  <!-- Lista de pagos agregados -->
  <div *ngIf="selectedPayments.length > 0">
    <h4>Pagos Ingresados:</h4>
    <mat-list>
      <mat-list-item *ngFor="let payment of selectedPayments; let i = index">
        <div matListItemTitle>{{ getMethodName(payment.paymentMethod) }}</div>
        <div matListItemLine>$ {{ payment.amount | number:'1.2-2' }}</div>
        <button mat-icon-button color="warn" (click)="removePayment(i)" matListItemIcon>
          <mat-icon>delete</mat-icon>
        </button>
      </mat-list-item>
    </mat-list>
  </div>

</div>

<div mat-dialog-actions align="end">
  <button mat-button (click)="onNoClick()">Cancelar</button>
  <button mat-raised-button color="accent" (click)="onSubmit()" [disabled]="remainingAmount > 0 || selectedPayments.length === 0">
    Confirmar Pagos
  </button>
</div>
```

---

### Archivo 3: `src/app/components/payment-modal/payment-modal.component.scss`

```scss
mat-form-field {
  width: 100%;
  margin-bottom: 16px; /* Espacio entre campos */
}

.mat-mdc-list-item {
  border-bottom: 1px solid #ccc;
}

.mat-mdc-list-item:last-child {
  border-bottom: none;
}

button[mat-raised-button] {
  margin-left: 8px;
}
```

---

### Archivo 4: `src/app/components/cash-register-closing/cash-register-closing.component.ts`

```typescript
import { Component } from '@angular/core';
import { Firestore, collection, query, where, orderBy, getDocs } from '@angular/fire/firestore';

// Suponiendo un modelo para el cierre de caja
interface CashRegisterClosing {
  id: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  initialCash: number;
  finalCashExpected: number;
  finalCashCounted: number;
  difference: number; // finalCashCounted - finalCashExpected
  paymentsSummary: {
    cash: number;
    debit: number;
    credit: number;
    virtualWallet: number;
    check: number;
  };
  userId: string; // ID del usuario que cerró la caja
  // Otros campos...
}

@Component({
  selector: 'app-cash-register-closing',
  templateUrl: './cash-register-closing.component.html',
  styleUrls: ['./cash-register-closing.component.scss']
})
export class CashRegisterClosingComponent {

  closings: CashRegisterClosing[] = [];
  loading = false;

  constructor(private firestore: Firestore) {}

  ngOnInit() {
    this.loadClosings();
  }

  async loadClosings() {
    this.loading = true;
    try {
      // Ejemplo: Obtener cierres ordenados por fecha descendente
      const q = query(collection(this.firestore, 'cash_register_closings'), orderBy('date', 'desc'));
      const querySnapshot = await getDocs(q);
      this.closings = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date.toDate(), // Convertir Timestamp de Firestore a Date
          startTime: data.startTime.toDate(),
          endTime: data.endTime.toDate()
        } as CashRegisterClosing;
      });
    } catch (error) {
      console.error('Error al cargar los cierres de caja:', error);
      // Mostrar mensaje de error al usuario
    } finally {
      this.loading = false;
    }
  }

  // Método para abrir el modal de arqueo (ejemplo)
  openClosingModal() {
    // Usar MatDialog para abrir un nuevo componente modal para ingresar el conteo final
    // y calcular diferencias basado en movimientos registrados y pagos.
    console.log("Abrir modal de arqueo de caja");
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);
  }
}
```

---

### Archivo 5: `src/app/components/cash-register-closing/cash-register-closing.component.html`

```html
<h2>Cierre de Caja / Arqueo</h2>

<button mat-raised-button color="primary" (click)="openClosingModal()">Realizar Arqueo</button>

<div *ngIf="loading">Cargando cierres...</div>

<div *ngIf="!loading && closings.length > 0">
  <mat-table [dataSource]="closings">

    <ng-container matColumnDef="date">
      <mat-header-cell *matHeaderCellDef> Fecha </mat-header-cell>
      <mat-cell *matCellDef="let closing"> {{ closing.date | date:'dd/MM/yyyy HH:mm' }} </mat-cell>
    </ng-container>

    <ng-container matColumnDef="initialCash">
      <mat-header-cell *matHeaderCellDef> Inicial </mat-header-cell>
      <mat-cell *matCellDef="let closing"> {{ formatCurrency(closing.initialCash) }} </mat-cell>
    </ng-container>

    <ng-container matColumnDef="finalExpected">
      <mat-header-cell *matHeaderCellDef> Final Esperado </mat-header-cell>
      <mat-cell *matCellDef="let closing"> {{ formatCurrency(closing.finalCashExpected) }} </mat-cell>
    </ng-container>

    <ng-container matColumnDef="finalCounted">
      <mat-header-cell *matHeaderCellDef> Final Contado </mat-header-cell>
      <mat-cell *matCellDef="let closing"> {{ formatCurrency(closing.finalCashCounted) }} </mat-cell>
    </ng-container>

    <ng-container matColumnDef="difference">
      <mat-header-cell *matHeaderCellDef> Diferencia </mat-header-cell>
      <mat-cell *matCellDef="let closing" [class.difference-positive]="closing.difference > 0" [class.difference-negative]="closing.difference < 0">
        {{ formatCurrency(closing.difference) }}
      </mat-cell>
    </ng-container>

    <ng-container matColumnDef="actions">
      <mat-header-cell *matHeaderCellDef> Acciones </mat-header-cell>
      <mat-cell *matCellDef="let closing">
        <!-- Botón para ver detalle -->
        <button mat-icon-button color="primary" matTooltip="Ver Detalles">
          <mat-icon>visibility</mat-icon>
        </button>
      </mat-cell>
    </ng-container>

    <mat-header-row *matHeaderRowDef="displayedColumns"></mat-header-row>
    <mat-row *matRowDef="let row; columns: displayedColumns;"></mat-row>
  </mat-table>
</div>

<div *ngIf="!loading && closings.length === 0">
  <p>No se encontraron registros de cierre de caja.</p>
</div>
```

---

### Archivo 6: `src/app/components/cash-register-closing/cash-register-closing.component.scss`

```scss
table {
  width: 100%;
}

.difference-positive {
  color: green;
}

.difference-negative {
  color: red;
}

button[mat-raised-button] {
  margin-bottom: 16px;
}
```

---

### Archivo 7: `src/app/components/payment-modal/payment-modal.component.spec.ts` (Opcional)

```typescript
// Este archivo se genera típicamente con ng generate component
// Coloca aquí pruebas unitarias para PaymentModalComponent si decides hacerlas.
```

---

### Archivo 8: `src/app/components/cash-register-closing/cash-register-closing.component.spec.ts` (Opcional)

```typescript
// Este archivo se genera típicamente con ng generate component
// Coloca aquí pruebas unitarias para CashRegisterClosingComponent si decides hacerlas.
```

---

Recuerda que esta es una base. Necesitarás:

1.  **Servicios:** Crear servicios (`PaymentService`, `CashRegisterService`, `InvoiceService`) para encapsular la lógica de negocio, como guardar pagos, calcular saldos, registrar cierres en Firestore, y manejar la comunicación con las Cloud Functions para pagos electrónicos.
2.  **Modelos:** Definir interfaces/types más completos en archivos separados (`models/payment.model.ts`, `models/invoice.model.ts`, `models/cash-register-closing.model.ts`).
3.  **Cloud Functions:** Como mencioné, desarrollar las funciones específicas para interactuar con las APIs de pagos (MercadoPago, MODO, etc.) y protegerlas adecuadamente.
4.  **Estilos:** Adaptar los estilos SCSS para que coincidan con el diseño de tu aplicación.
5.  **Lógica de Negocio Específica:** Ajustar las reglas (por ejemplo, cómo se calcula el "Final Esperado" en el arqueo) según tus necesidades exactas.
6.  **Seguridad:** Asegurar que el acceso a los datos de pagos y cajas esté restringido según roles de usuarios.