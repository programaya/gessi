import { NgIf } from '@angular/common';
import { Component, Inject} from '@angular/core';

import {
    MatDialogRef,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';

import { DipsSonidoService } from '@serv/sonido/sonido.service';

import { isPlatformBrowser } from '@angular/common';

export interface DipsAlertaDato {
    mensaje: string;
    icon?: string; // Clase del ícono (ej: 'fas fa-check', 'error', etc.)
    tipo?: 'success' | 'danger' | 'warning' | 'info' | 'light'; // Para estilos
    autoTiempo?: number; // ms, si es null no se cierra solo
    sonido?: boolean;
  }


// Dialog Overview Example Dialog
@Component({
    selector: 'dips-alerta',
    templateUrl: 'dips-alerta.component.html',
    imports: [
        NgIf
    ]
})
export class DipsAlertaComponent {

    classAlerta: string = ''
    iconAlerta: string = ''
    textoAlerta: string = ''
    sonidoAlerta: boolean = false

    constructor(
        public dialogRef: MatDialogRef<DipsAlertaComponent>,
        private _sonidoService: DipsSonidoService,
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
        this.sonidoAlerta = data.sonido ? data.sonido : false

        if (this.sonidoAlerta) {
          this._sonidoService.reproducirSonido('sonido/alerta.mp3')
        }
    
      }
    
      cerrar(): void {
        this.dialogRef.close();
      }

}


