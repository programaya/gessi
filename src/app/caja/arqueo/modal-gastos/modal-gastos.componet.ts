import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon'; // 👈 Nuevo: Para el ícono de cerrar
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { Caja } from '@dbTabla/caja.model';

import { registerLocaleData } from '@angular/common';
import localeEsAr from '@angular/common/locales/es-AR';

registerLocaleData(localeEsAr, 'es-AR');

@Component({
    selector: 'app-modal-gastos',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule, // 👈 Registrado aquí
        MatTableModule
    ],
    templateUrl: './modal-gastos.component.html',
    styleUrl: './modal-gastos.component.scss'
})
export class ModalGastosComponent implements OnInit {
    dialogRef = inject(MatDialogRef<ModalGastosComponent>);
    data = inject<{ caja: Caja }>(MAT_DIALOG_DATA);
    #fb = inject(FormBuilder);

    cajaClonada!: Caja;
    gastoForm!: FormGroup;
    columnasTabla: string[] = ['descripcion', 'monto'];
    dataSource = new MatTableDataSource<any>([]);

    ngOnInit(): void {
        this.cajaClonada = JSON.parse(JSON.stringify(this.data.caja));

        if (!this.cajaClonada.gastos) {
            this.cajaClonada.gastos = [];
        } else {
            // 👈 Limpieza preventiva: ahora permite montos negativos, solo filtra datos corruptos
            this.cajaClonada.gastos = this.cajaClonada.gastos.filter(
                (g: any) => g && g.descripcion && g.descripcion.trim() !== '' && !isNaN(Number(g.monto))
            );
        }

        this.dataSource.data = this.cajaClonada.gastos;

        this.gastoForm = this.#fb.group({
            descripcion: ['', [Validators.required]],
            // 👈 Se eliminó Validators.min(0.01) para permitir montos negativos
            monto: [null, [Validators.required]]
        });
    }

    agregarGasto(primerInput?: HTMLInputElement) {
        if (this.gastoForm.invalid) {
            this.gastoForm.markAllAsTouched();
            return;
        }

        const { descripcion, monto } = this.gastoForm.value;
        const descripcionLimpia = descripcion ? descripcion.trim() : '';
        const montoNumerico = Number(monto);

        // 👈 Validación ajustada: solo rechazamos si no es un número válido
        if (!descripcionLimpia || isNaN(montoNumerico)) {
            return;
        }

        const nuevoGasto = {
            descripcion: descripcionLimpia,
            monto: montoNumerico
        };

        this.cajaClonada.gastos = [...this.cajaClonada.gastos, nuevoGasto];
        this.dataSource.data = this.cajaClonada.gastos;
        this.gastoForm.reset();

        if (primerInput) {
            setTimeout(() => {
                primerInput.focus();
            }, 50);
        }
    }

    cerrarYGuardar() {
        this.dialogRef.close(this.cajaClonada);
    }

}
