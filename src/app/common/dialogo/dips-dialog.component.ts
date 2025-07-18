import { NgIf } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import {
    MatDialog,
    MatDialogRef,
    MatDialogActions,
    MatDialogClose,
    MatDialogTitle,
    MatDialogContent,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';


// Dialog Overview Example Dialog
@Component({
    selector: 'dips-dialog',
    templateUrl: 'dips-dialog.component.html',
    imports: [
        
        MatButtonModule, 
        MatDialogActions, 
        MatDialogClose, 
        MatDialogTitle, 
        MatDialogContent,
        NgIf
    ]
})
export class DipsDialog {

    titulo: String = ''

    linea1: String = ''
    linea2: String = ''
    linea3: String = ''

    btnAceptar: String = 'Ok'
    btnCancela: String = 'No'

    unBoton: boolean = false

    constructor(
        public dialogRef: MatDialogRef<DipsDialog>,
        @Inject(MAT_DIALOG_DATA) private _dato: any,
    ) {

        if (this._dato.titulo) { this.titulo = this._dato.titulo }

        if (this._dato.linea1) { this.linea1 = this._dato.linea1 }
        if (this._dato.linea2) { this.linea2 = this._dato.linea2 }
        if (this._dato.linea3) { this.linea3 = this._dato.linea3 }

        if (this._dato.btnAceptar)  { this.btnAceptar = this._dato.btnAceptar }
        if (this._dato.btnCancela) { this.btnCancela = this._dato.btnCancela }
        if (this._dato.unBoton)     { this.unBoton = this._dato.unBoton }

    }

}