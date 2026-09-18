import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';

interface PaymentType {
    id: string;
    nombre: string;
    tipo: string;
    icon?: string;
}

interface PaymentEntry {
    id: string;
    tipo: string;
    descripcion: string;
    monto: number;
}

interface FacturaImporte {
    montoTotal: number;
}

@Component({
    selector: 'app-payment-modal',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatIconModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatListModule,
        MatDividerModule,
        MatDialogModule
    ],
    templateUrl: './pago.component.html',
    styleUrls: ['./pago.component.scss']
})
export class PagoModalComponent implements OnInit {
    paymentForm: FormGroup;
    payments: PaymentEntry[] = [];
    totalAmount: number = 0; // Monto a cobrar (ejemplo, debería venir por @Input)

    // Configuración de tipos de pago
    paymentTypes: PaymentType[] = [
        { id: 'cash', nombre: 'Efectivo', tipo: 'efectivo', icon: 'payments' },
        { id: 'debit', nombre: 'Tarjeta Débito', tipo: 'tarjeta_debito', icon: 'credit_card' },
        { id: 'credit', nombre: 'Tarjeta Crédito', tipo: 'tarjeta_credito', icon: 'credit_card' },
        { id: 'wallet', nombre: 'Billetera Virtual', tipo: 'billetera_virtual', icon: 'account_balance_wallet' },
        { id: 'transfer', nombre: 'Transferencia', tipo: 'transferencia', icon: 'sync_alt' },
        { id: 'check', nombre: 'Cheque', tipo: 'cheque', icon: 'description' },
        { id: 'cta_cte', nombre: 'Cta. Cte.', tipo: 'cta_cte', icon: 'receipt_long' }
    ];

    selectedType: PaymentType | null = null;

    // Opciones dinámicas para selects secundarios
    walletOptions = [
        { id: 'modo_wallet', nombre: 'MODO' },
        { id: 'mercado_pago', nombre: 'Mercado Pago' },
        { id: 'uala', nombre: 'Ualá' }
    ];

    cardOptions = [
        { id: 'visa', nombre: 'Visa' },
        { id: 'mastercard', nombre: 'Mastercard' },
        { id: 'naranja', nombre: 'Naranja' }
    ];

    constructor(
        private fb: FormBuilder,
        public dialogRef: MatDialogRef<PagoModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: FacturaImporte
    ) {
        this.paymentForm = this.fb.group({
            amount: ['', [Validators.required, Validators.min(0.01)]],
            secondaryOption: [''],
            description: ['']
        });
    }

    ngOnInit(): void {

        this.totalAmount = this.data.montoTotal;
    }

    onTypeSelect(type: PaymentType): void {
        this.selectedType = type;
        this.paymentForm.reset({
            amount: '',
            secondaryOption: '',
            description: ''
        });
    }

    get secondaryOptions() {
        if (!this.selectedType) return [];
        if (this.selectedType.tipo === 'billetera_virtual') return this.walletOptions;
        if (this.selectedType.tipo.includes('tarjeta')) return this.cardOptions;
        return [];
    }

    addPayment(): void {
        if (this.paymentForm.invalid || !this.selectedType) return;

        const formValue = this.paymentForm.value;
        let description = this.selectedType.nombre;

        // Construir descripción detallada
        if (formValue.secondaryOption) {
            const optionName = this.secondaryOptions.find(
                o => o.id === formValue.secondaryOption
            )?.nombre;
            if (optionName) description += ` - ${optionName}`;
        }

        if (formValue.description) {
            description += ` (${formValue.description})`;
        }

        const newPayment: PaymentEntry = {
            id: Date.now().toString(),
            tipo: this.selectedType.tipo,
            descripcion: description,
            monto: parseFloat(formValue.amount)
        };

        this.payments.push(newPayment);
        this.paymentForm.reset({
            amount: '',
            secondaryOption: '',
            description: ''
        });
    }

    removePayment(id: string): void {
        this.payments = this.payments.filter(p => p.id !== id);
    }

    get totalPaid(): number {
        return this.payments.reduce((sum, p) => sum + p.monto, 0);
    }

    get change(): number {
        const diff = this.totalPaid - this.totalAmount;
        return diff > 0 ? diff : 0;
    }

    get isOverpaid(): boolean {
        return this.totalPaid > this.totalAmount;
    }

    onClose(): void {
        this.dialogRef.close();
    }

    onContinue(): void {
        if (this.payments.length === 0) return;

        // Crear una copia de los pagos para no modificar el original
        let finalPayments = this.payments.map(p => ({ ...p }));
        let finalTotal = this.totalPaid;
        let finalChange = this.change;

        // Si hay vuelto positivo, descontarlo del efectivo
        if (this.isOverpaid) {
            let changeToDeduct = this.change;

            for (let i = finalPayments.length - 1; i >= 0 && changeToDeduct > 0; i--) {
                if (finalPayments[i].tipo === 'efectivo') {
                    const payment = finalPayments[i];

                    if (payment.monto <= changeToDeduct) {
                        changeToDeduct -= payment.monto;
                        finalPayments.splice(i, 1);
                    } else {
                        const originalAmount = payment.monto;
                        payment.monto -= changeToDeduct;
                        // Actualizar descripción para reflejar el ajuste
                        payment.descripcion += ` [Ajuste vuelto: $${changeToDeduct.toFixed(2)}]`;
                        changeToDeduct = 0;
                    }
                }
            }

            finalTotal = finalPayments.reduce((sum, p) => sum + p.monto, 0);
        }

        this.dialogRef.close({
            pagos: finalPayments,
            montoTotal: finalTotal,
            cancelado: finalChange
        });
    }
}