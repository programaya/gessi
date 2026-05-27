import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatListModule } from '@angular/material/list';
import { MatInput, MatInputModule } from '@angular/material/input';

// Suponiendo modelos básicos
interface PagoMetodo {
    id: string;
    nombre: string;
    tipo: 'efectivo' | 'debito_tarjeta' | 'credito_tarjeta' | 'billetera_virtual' | 'cheque' | 'ctacte' | 'transferencia'; // Tipos posibles
}

interface Factura {
    montoTotal: number;

}

@Component({
    selector: 'app-pago-modal',

    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        CurrencyPipe,
        ReactiveFormsModule,

        MatFormFieldModule,
        MatFormField,
        MatOptionModule,
        MatIconModule,
        MatSelectModule,
        MatInputModule,
        MatTableModule,
        MatListModule

    ],
    templateUrl: './pago.component.html',
    styleUrls: ['./pago.component.scss']
})
export class PagoModalComponent {

    pagoForm: FormGroup;
    facturaTotal: number;
    vuelto: number;
    selectedPago: any[] = []; // Array para almacenar pagos parciales

    // Simulación de métodos de pago disponibles (esto podría venir de un servicio)
    viablePagoMetodo: PagoMetodo[] = [
        { id: 'cash', nombre: 'Efectivo', tipo: 'efectivo' },
        { id: 'debit_card', nombre: 'Tarjeta de Débito', tipo: 'debito_tarjeta' },
        { id: 'credit_card', nombre: 'Tarjeta de Crédito', tipo: 'credito_tarjeta' },
        { id: 'mp_wallet', nombre: 'Mercado Pago', tipo: 'billetera_virtual' }, // Ejemplo
        { id: 'modo_wallet', nombre: 'MODO', tipo: 'billetera_virtual' },     // Ejemplo
        { id: 'check', nombre: 'Cheque', tipo: 'cheque' },
        // ... agregar más según sea necesario
    ];

    constructor(
        private fb: FormBuilder,
        public dialogRef: MatDialogRef<PagoModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: Factura
    ) {
        console.log('Datos recibidos en PagoModalComponent:', data);
        console.log('Datos recibidos 2 ', data);
        console.log('Datos recibidos 3', data.montoTotal);
        this.facturaTotal = data.montoTotal;
        this.vuelto = this.facturaTotal;

        this.pagoForm = this.fb.group({
            pagoMetodo: ['', Validators.required],
            amount: ['', [Validators.required, Validators.min(0.01), Validators.max(this.vuelto)]],
            // Campos específicos pueden agregarse condicionalmente o mediante lógica adicional
            cardNumber: [''], // Ejemplo para tarjetas
            cardHolder: [''],
            expiryDate: [''],
            cvv: [''],
            walletId: [''], // Ejemplo para billeteras
            checkNumber: [''] // Ejemplo para cheques
        });

        // Suscribirse a cambios en el monto para recalcular pendiente
        this.pagoForm.get('amount')?.valueChanges.subscribe(value => {
            const numValue = parseFloat(value) || 0;
            // Validar que el monto no exceda el pendiente
            if (numValue > this.vuelto) {
                this.pagoForm.get('amount')?.setValue(this.vuelto.toFixed(2));
            }
        });
    }

    onNoClick(): void {
        this.dialogRef.close();
    }

    onAddPago(): void {
        if (this.pagoForm.valid && this.vuelto > 0) {
            const paymentData = this.pagoForm.value;
            const amountToAdd = parseFloat(paymentData.amount);

            if (amountToAdd <= this.vuelto) {
                this.selectedPago.push({ ...paymentData });
                this.vuelto -= amountToAdd;
                this.pagoForm.reset(); // Reiniciar solo el formulario de entrada
                this.pagoForm.patchValue({ amount: '' }); // Limpiar el campo de monto específico
                // Ocultar campos específicos si se cambia el método
                this.updateSpecificFieldsVisibility(paymentData.pagoMetodo);
            }
        }
    }

    remuevePago(index: number): void {
        const removedPayment = this.selectedPago.splice(index, 1)[0];
        this.vuelto += parseFloat(removedPayment.amount);
    }

    onSubmit(): void {
        if (this.selectedPago.length > 0) {
            // Aquí iría la lógica para procesar todos los pagos seleccionados
            console.log('Pagos a procesar:', this.selectedPago);
            // - Validar cada tipo de pago
            // - Llamar a servicios para procesar pagos electrónicos (mediante Cloud Functions)
            // - Registrar pagos en efectivo/local
            // - Finalizar factura si el total se cubre
            if (this.vuelto <= 0) {
                // Emitir evento o llamar a servicio para finalizar factura
                console.log('Factura pagada completamente.');
                this.dialogRef.close({ success: true, payments: this.selectedPago });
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
        const method = this.viablePagoMetodo.find(m => m.id === selectedMethodId);
        const controls = this.pagoForm.controls;

        // Resetear y ocultar todos los campos específicos primero
        Object.keys(controls).forEach(key => {
            if (['cardNumber', 'cardHolder', 'expiryDate', 'cvv', 'walletId', 'checkNumber'].includes(key)) {
                controls[key].clearValidators();
                controls[key].updateValueAndValidity();
            }
        });

        // Aplicar lógica según el tipo de método seleccionado
        if (method) {
            switch (method.tipo) {
                case 'debito_tarjeta':
                case 'credito_tarjeta':
                    controls['cardNumber'].setValidators([Validators.required]);
                    controls['cardHolder'].setValidators([Validators.required]);
                    controls['expiryDate'].setValidators([Validators.required]);
                    controls['cvv'].setValidators([Validators.required]);
                    break;
                case 'billetera_virtual':
                    controls['walletId'].setValidators([Validators.required]);
                    break;
                case 'cheque':
                    controls['checkNumber'].setValidators([Validators.required]);
                    break;
                // Otros tipos pueden no requerir campos adicionales o requerir otros
            }
            Object.keys(controls).forEach(key => controls[key].updateValueAndValidity());
        }
    }

    getErrorMessage(fieldName: string): string {
        const control = this.pagoForm.get(fieldName);
        if (control?.hasError('required')) {
            return 'Campo requerido.';
        }
        if (control?.hasError('min')) {
            return 'El valor debe ser mayor a 0.';
        }
        if (control?.hasError('max')) {
            return `El valor no puede exceder ${this.vuelto.toFixed(2)}.`;
        }
        // Agregar más validaciones si es necesario
        return '';
    }

    // Método para obtener el nombre del método de pago basado en su ID
    getMethodName(methodId: string): string {
        const method = this.viablePagoMetodo.find(m => m.id === methodId);
        return method ? method.nombre : 'Método Desconocido'; // Retorna el nombre o un texto por defecto si no se encuentra
    }
}