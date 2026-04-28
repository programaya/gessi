Excelente punto. Estás tocando el corazón de un sistema de caja profesional: **reglas de negocio configurables + validación contextual**. Para no endurecer el frontend y mantener la agilidad, la solución es una **arquitectura controlada por configuración (config-driven)**.

Te propongo este diseño:

---
### 🧠 Enfoque: Configuración + Contexto de Cliente
| Capa | Responsabilidad |
|------|----------------|
| **🔧 Admin / Backend** | Define qué métodos existen, sus reglas (cuotas, interés, dto/recargo) y los marca como `active`. |
| **👤 Contexto de Factura** | Al abrir el modal, se inyecta el `clientProfile`. Se filtran métodos según permisos. |
| **⚡ Modal de Caja** | Consume la lista filtrada, calcula descuentos/recargos en tiempo real con `computed()`, mantiene foco y teclas rápidas. |

---
### 📐 1. Modelos de Datos (Configuración de Pagos)
```typescript
export type PaymentMethodType =
  'cash' | 'debit' | 'credit' | 'wallet' | 'current_account' | 'transfer' | 'check';

export interface PaymentMethodRule {
  id: string;
  type: PaymentMethodType;
  label: string;
  icon: string;
  isActive: boolean;
  discountSurcharge?: {
    type: 'percentage' | 'fixed';
    value: number; // negativo = descuento, positivo = recargo
  };
  installments?: {
    max: number;
    interestFreeUpTo: number;
    monthlyRate: number; // ej: 0.025 = 2.5%
  };
  requiresReference: boolean;
}

export interface ClientPaymentContext {
  isRegistered: boolean;
  hasCurrentAccount: boolean;
  currentAccountAvailable?: number;
  allowedMethodIds: string[]; // métodos explícitamente habilitados para este cliente
}
```

---
### 🔒 2. Filtro Inteligente para Cuenta Corriente
No renderices el botón. Filtrá antes de abrir el modal:
```typescript
export function resolveAvailableMethods(
  globalRules: PaymentMethodRule[],
  clientCtx: ClientPaymentContext
): PaymentMethodRule[] {
  return globalRules.filter(rule => {
    if (!rule.isActive) return false;
    if (rule.type === 'current_account') {
      return clientCtx.isRegistered && clientCtx.hasCurrentAccount;
    }
    return clientCtx.allowedMethodIds.includes(rule.id) || clientCtx.allowedMethodIds.length === 0;
  });
}
```
> ✅ Esto garantiza que `Cuenta Corriente` **nunca aparezca** si el cliente no está registrado o no tiene la opción activa.

---
### 💰 3. Cálculo de Descuentos/Recargos en Tiempo Real
Para pagos mixtos, lo más justo y contable es **prorratear** el dto/recargo según el monto abonado con cada método. Si el pago es único, se aplica completo.

```typescript
// En tu componente de caja
adjustedTotal = computed(() => {
  const base = this.invoiceTotal();
  const payments = this.formArray.value;

  if (payments.length === 0) return base;

  let totalDtoRecargo = 0;
  for (const p of payments) {
    const rule = this.availableMethods().find(m => m.id === p.method);
    if (rule?.discountSurcharge) {
      const adj = rule.discountSurcharge.type === 'percentage'
        ? p.amount * (rule.discountSurcharge.value / 100)
        : rule.discountSurcharge.value;
      totalDtoRecargo += adj;
    }
  }
  return Math.max(0, base + totalDtoRecargo);
});

remaining = computed(() => this.adjustedTotal() - this.totalPaid());
```
> 📌 **UX clara**: Mostrá un desglose tipo:
> `Subtotal: $10.000` → `Dto. Contado (10%): -$1.000` → `Total a pagar: $9.000`

---
### ⚡ 4. Implementación Angular (Modal Ágil)
```typescript
@Component({
  selector: 'app-payment-modal',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  template: `
    <div class="modal-header">
      <span>Factura #{{ invoiceId }}</span>
      <div class="totals">
        <span class="base">Subtotal: {{ invoiceTotal | currency }}</span>
        @if (adjustedTotal() !== invoiceTotal()) {
          <span class="adj">Ajustado: {{ adjustedTotal() | currency }}</span>
        }
      </div>
    </div>

    <div class="method-grid">
      @for (method of availableMethods(); track method.id) {
        <button
          type="button"
          class="method-btn"
          [class.selected]="isMethodSelected(method.id)"
          (click)="addOrSelectPayment(method)"
          [attr.data-shortcut]="getShortcut(method.type)"
        >
          <span>{{ method.icon }} {{ method.label }}</span>
          @if (method.discountSurcharge) {
            <span class="badge" [class.discount]="method.discountSurcharge.value < 0">
              {{ method.discountSurcharge.value > 0 ? '+' : '' }}{{ method.discountSurcharge.value }}%
            </span>
          }
        </button>
      }
    </div>

    <div class="payments-list">
      @for (payment of formArray.controls; track $index; let i = $index) {
        <div class="payment-row">
          <select [formControl]="payment.controls.method" (change)="onMethodChange(i)">
            <option *ngFor="let m of availableMethods()" [value]="m.id">{{ m.label }}</option>
          </select>
          <input type="number" [formControl]="payment.controls.amount" placeholder="Monto" step="0.01">
          @if (getExtraFields(payment.controls.method.value).length) {
            <input type="text" [formControl]="payment.controls.reference" placeholder="Ref/N°">
          }
          <button type="button" (click)="removePayment(i)" class="btn-remove">✕</button>
        </div>
      }
    </div>

    <div class="status-bar">
      <span [class.ok]="remaining() <= 0">Pagado: {{ totalPaid() | currency }}</span>
      <span [class.pending]="remaining() > 0">Falta: {{ remaining() | currency }}</span>
      <span [class.change]="remaining() < 0">Vuelto: {{ Math.abs(remaining()) | currency }}</span>
    </div>

    <div class="actions">
      <button type="button" (click)="goBack.emit()" class="btn-secondary">← Volver a Factura</button>
      <button
        type="button"
        [disabled]="remaining() > 0"
        (click)="confirm()"
        class="btn-primary"
      >✅ Emitir Pago</button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PaymentModalComponent {
  @Input() invoiceTotal = signal(0);
  @Input() invoiceId = '';
  @Input() clientCtx!: ClientPaymentContext;
  @Input() globalRules!: PaymentMethodRule[];

  @Output() confirmed = new EventEmitter<PaymentPayload>();
  @Output() goBack = new EventEmitter();

  availableMethods = signal<PaymentMethodRule[]>([]);
  formArray = new FormArray<FormGroup>([]);
  Math = Math; // para template

  totalPaid = computed(() => this.formArray.controls.reduce((sum, c) => sum + (c.get('amount')?.value || 0), 0));
  // adjustedTotal y remaining van aquí...

  ngAfterViewInit() {
    this.availableMethods.set(resolveAvailableMethods(this.globalRules, this.clientCtx));
    // Auto-focus al primer input de monto
    setTimeout(() => this.focusFirstAmount(), 100);
  }

  addOrSelectPayment(rule: PaymentMethodRule) {
    if (this.formArray.length === 0) {
      this.createPaymentGroup(rule.id, 0);
    } else {
      this.formArray.at(0).get('method')?.setValue(rule.id);
    }
  }

  createPaymentGroup(methodId: string, amount: number) {
    const rule = this.availableMethods().find(m => m.id === methodId);
    const extra = this.getExtraFields(methodId);
    const group = new FormGroup({
      method: new FormControl(methodId),
      amount: new FormControl(amount, [Validators.min(0.01)]),
      reference: new FormControl('')
    });
    extra.forEach(f => group.addControl(f.name, new FormControl('')));
    this.formArray.push(group);
  }

  // ... resto de lógica (onMethodChange, confirm, focus, keyboard dispatcher)
}
```

---
### 🎨 5. UX Ágil con Reglas Complejas
| Problema | Solución |
|----------|----------|
| Demasiados botones | Solo los `allowed` aparecen. Los demás ni se renderizan. |
| Confusión con dto/recargo | Badge visible `(-10%)` o `(+3%)` sobre el botón. |
| Pago mixto complicado | El sistema prorratea automáticamente y muestra `Ajustado: $X` |
| Cuenta Corriente invalida | Si el cliente no califica, el botón no existe. Si califica pero supera límite, se muestra `⚠ Límite excedido` en rojo al escribir el monto. |
| Lentitud por cálculos | Todo con `computed()` y `OnPush`. Cero `ngDoCheck` o `detectChanges()`. |

---
### 🛠️ 6. Panel de Admin (Breve)
Para que el administrador configure esto, necesitás un CRUD simple que guarde `PaymentMethodRule[]` en `settings/payment_methods`. El frontend lo descarga **una vez** al iniciar la app o al abrir caja, y lo cachea en un `SignalStore` o `BehaviorSubject`.

```typescript
// admin-payment-config.service.ts
async loadPaymentRules(): Promise<PaymentMethodRule[]> {
  return this.http.get<PaymentMethodRule[]>('/api/admin/payment-rules').toPromise();
}
```

---
### ✅ Checklist de Producción
- [ ] `resolveAvailableMethods()` filtra `current_account` por `clientCtx`
- [ ] `adjustedTotal` calcula dto/recargo prorrateado o total
- [ ] `remaining` habilita/deshabilita botón emitir
- [ ] Atajos de teclado: `1-6` métodos, `Enter` confirma, `Esc` vuelve, `+` añade línea
- [ ] `FocusTrap` activo, `Tab` no escapa del modal
- [ ] Validación de límite de cuenta corriente antes de permitir confirmar
- [ ] Payload auditado: `method, amount, reference, surchargeApplied, timestamp, userId`

---
### 🚀 ¿Siguiente paso?
Te puedo entregar:
1. **El template completo con CSS/Grid responsive** + manejo de foco/teclado.
2. **El servicio `PaymentConfigStore`** que cachea reglas, aplica filtros y expone señales reactivas.
3. **La lógica de cuotas** (interés vs sin interés) aplicada al `FormArray` cuando se selecciona tarjeta de crédito.

¿Cuál preferís desarrollar primero?