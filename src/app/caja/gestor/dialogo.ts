import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Caja } from '@dbTabla/caja.model';

@Component({
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
    templateUrl: './dialogo.html'
})
export class DialogoConfirmarCierreComponent {
    // ✅ Patrón moderno: inject() como propiedad, sin constructor
    data = inject<{ caja: Caja }>(MAT_DIALOG_DATA);
}