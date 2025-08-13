import { NgIf } from '@angular/common';
import { Component, Inject } from '@angular/core';
// import { MatButtonModule } from '@angular/material/button';
// import { MatCardModule } from '@angular/material/card';
import {
    // MatDialog,
    MatDialogRef,
    // MatDialogActions,
    // MatDialogClose,
    // MatDialogTitle,
    // MatDialogContent,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';

export interface DipsAlertaDato {
    mensaje: string;
    icon?: string; // Clase del ícono (ej: 'fas fa-check', 'error', etc.)
    tipo?: 'success' | 'danger' | 'warning' | 'info' | 'light'; // Para estilos
    autoTiempo?: number; // ms, si es null no se cierra solo
  }


// Dialog Overview Example Dialog
@Component({
    selector: 'dips-alerta',
    templateUrl: 'dips-alerta.component.html',
    imports: [
        
        // MatButtonModule, 
        // MatDialogActions, 
        // MatDialogClose, 
        // MatDialogTitle, 
        // MatDialogContent,
        NgIf
    ]
})
export class DipsAlertaComponent {

    classAlerta: string = ''
    iconAlerta: string = ''
    textoAlerta: string = ''


    constructor(
        public dialogRef: MatDialogRef<DipsAlertaComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DipsAlertaDato
      ) {
    
        // Cierre automático si se define un tiempo
        if (data.autoTiempo && data.autoTiempo > 0) {
          setTimeout(() => {
            this.dialogRef.close();
          }, data.autoTiempo);
        }

        // Color
        switch (data.tipo?.toLowerCase()) {
            case 'success':
                this.classAlerta = 'alert alert-success d-flex align-items-center';
                break;

              case 'danger':
                this.classAlerta = 'alert alert-danger d-flex align-items-center';
                break;

              case 'warning':
                this.classAlerta = 'alert alert-warning d-flex align-items-center';
                break;

              case 'info':
                this.classAlerta = 'alert alert-info d-flex align-items-center';
                break;

              case 'light':
                this.classAlerta = 'alert alert-light d-flex align-items-center';
                break;

              default:
                this.classAlerta = 'alert alert-secondary d-flex align-items-center';
        }

        this.iconAlerta = data.icon ? data.icon : ''

        this.textoAlerta = data.mensaje  
    
      }
    
      cerrar(): void {
        this.dialogRef.close();
      }

}

