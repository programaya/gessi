import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule
    ],
    templateUrl: './dialogo-abrir.html',
    styleUrls: ['./dialogo-abrir.scss']
})
export class DialogoConfirmarAperturaComponent implements OnInit {
    private dialogRef = inject(MatDialogRef<DialogoConfirmarAperturaComponent>);
    data = inject<{ puntoVenta: number }>(MAT_DIALOG_DATA);

    fechaApertura = new Date();
    montoInicial = 0;

    ngOnInit() {
        this.montoInicial = 0;
    }

    confirmar() {
        this.dialogRef.close({
            confirmado: true,
            montoInicial: this.montoInicial || 0
        });
    }

    cancelar() {
        this.dialogRef.close({ confirmado: false });
    }
}