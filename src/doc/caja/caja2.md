Excelente agregar **Cuenta Corriente propia**. Es un método estratégico porque cambia la lógica de "cobro inmediato" a "gestión de crédito interno". Para mantener la ventana ágil, te sugiero clasificar los métodos por **frecuencia de uso** y aplicar **progressive disclosure** (mostrar solo lo necesario según el método seleccionado).

---
### 📦 Métodos de Pago Recomendados (más los que ya tenés)
| Categoría | Métodos | Cuándo usarlo | Campos extra necesarios |
|-----------|---------|---------------|--------------------------|
| **Inmediatos** | 💵 Efectivo, 💳 Débito, 📱 Billetera/QR | Pago al contado | Referencia, últimos 4 dígitos o ID transacción |
| **Diferidos/Financiados** | 💳 Tarjeta de Crédito, 📄 Cuenta Corriente (Empresa) | B2B o ventas a plazo | Plazo, cuota, límite disponible, fecha vencimiento |
| **Bancarios/Documentales** | 🏦 Transferencia CBU/CVU, 🧾 Cheque (propio/tercero/electrónico) | Montos altos o B2B | Nro comprobante, banco, fecha de cobro, estado |
| **Internos/Compensatorios** | 💰 Saldo a Favor, 🎫 Vales/Tickets, 📉 Retenciones/Compensaciones | Empresas con convenios o sector público | Origen del crédito, nro vale, tipo de retención |

💡 **Regla de oro para caja:** No mezcles `método de pago` con `condición comercial`. Ejemplo: "Tarjeta en 3 cuotas" sigue siendo **Tarjeta de Crédito**, solo cambia un campo `installments`.

---
### 🎨 Cómo mantener la agilidad con +6 métodos
No pongas 10 botones en la cara. Usá esta jerarquía:

```
[💵 Efectivo] [💳 Débito] [📱 Billetera] [📄 Cta. Cte.] [⋯ Más]
```
- Al tocar `⋯ Más` se despliega un **panel lateral o dropdown** con el resto, sin cerrar el modal.
- Cada botón tiene **atajo de teclado** (`1` a `6`).
- Los campos extra aparecen **solo cuando el método lo requiere** (ej: si elegís "Cuenta Corriente", se pide `nro_cuenta` y se valida `monto ≤ saldo_disponible`).

---
### ⚙️ Implementación Angular: Campos dinámicos por método
```typescript
export type PaymentMethod =
  | 'cash' | 'debit' | 'virtual_wallet'
  | 'credit_card' | 'company_current_account'
  | 'bank_transfer' | 'check' | 'internal_credit' | 'withholding';

// En tu componente:
extraFieldsByMethod: Record<PaymentMethod, { name: string; type: string; required: boolean }[]> = {
  cash: [],
  debit: [{ name: 'last_4', type: 'text', required: true }],
  virtual_wallet: [{ name: 'transaction_id', type: 'text', required: true }],
  credit_card: [{ name: 'installments', type: 'number', required: false }],
  company_current_account: [
    { name: 'account_id', type: 'text', required: true },
    { name: 'due_date', type: 'date', required: false }
  ],
  check: [
    { name: 'check_number', type: 'text', required: true },
    { name: 'bank', type: 'text', required: true },
    { name: 'collection_date', type: 'date', required: true }
  ],
  // ... resto
};

// Al cambiar método en un payment:
onMethodChange(index: number, method: PaymentMethod) {
  const group = this.payments.at(index);
  const fields = this.extraFieldsByMethod[method] || [];

  // Limpiar campos previos
  Object.keys(group.controls).forEach(k => {
    if (!['method', 'amount'].includes(k)) group.removeControl(k);
  });

  // Agregar nuevos
  fields.forEach(f => {
    group.addControl(f.name, new FormControl('', f.required ? Validators.required : null));
  });
}
```
Esto mantiene el `FormArray` limpio y la UI sin scroll innecesario.

---
### 🔍 Validación específica por método (Signals)
```typescript
isPaymentValid = computed(() => {
  return this.form.controls.payments.controls.every(pg => {
    const method = pg.get('method')?.value;
    const amount = pg.get('amount')?.value;

    if (!amount || amount <= 0) return false;
    if (method === 'company_current_account') {
      const accountId = pg.get('account_id')?.value;
      const available = this.getAvailableCredit(accountId); // llamada a store/service
      return amount <= available;
    }
    if (method === 'check') return pg.valid; // valida fecha cobro > hoy, etc.
    return pg.valid;
  });
});
```

---
### 📌 Recomendación según tu tipo de negocio
| Escenario | Métodos prioritarios | Qué ocultar/desactivar |
|-----------|----------------------|------------------------|
| **B2C / Retail** | Efectivo, Débito, Billetera, Tarjeta Crédito | Cheques, Retenciones, Cuenta Corriente |
| **B2B / Pymes** | Cta. Corriente, Transferencia, Cheques, Crédito | Vales, Billeteras masivas |
| **Mixto** | Los 4 principales + botón `⋯` con todos | Nada, pero agrupados por pestaña o búsqueda rápida |

---
### ✅ Checklist de implementación ágil
- [ ] `enum PaymentMethod` extendido y tipado estricto
- [ ] `FormArray` con `addPayment(method)` que inyecta controles dinámicos
- [ ] `computed()` para `totalPaid`, `remaining`, `isValid`
- [ ] Teclas `1-6` mapeadas a métodos, `Enter` confirma, `Esc` vuelve
- [ ] Tooltip `?` con atajos visibles al hover
- [ ] Validación de límite de crédito para `company_current_account`
- [ ] `goBack` cierra overlay sin perder draft de factura

¿Querés que te arme el template HTML con la jerarquía de botones + panel "Más" + campos dinámicos, o prefieres primero el servicio que valida límites de cuenta corriente y cheques contra el backend?