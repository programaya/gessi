import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-confirm-email',
    imports: [RouterLink, MatButtonModule],
    templateUrl: './confirm-email.component.html',
    styleUrl: './confirm-email.component.scss'
})
export class ConfirmEmailComponent {

    reset: boolean = false

    // Variables
    titulo: string
    accion1: string
    accion2: string


    constructor(
        public themeService: CustomizerSettingsService,
        private _router: Router,
    ) {

        this._router.params.subscribe((p: any) => {
            console.log('ID recibido:', p['reset']); // 123
            this.reset = p['reset'] == 'true' ? true : false
        });

        console.log("reset", this.reset)


        if (this.reset) {     //reset

            this.titulo = "Reestableciendo Contraseña"
            this.accion1 = "Accede a él para confirmar y luego "
            this.accion2 = "ingresa nueva contraseña"

        } else {        // creacion

            this.titulo = "Verificando Cuenta"
            this.accion1 = "Accede a él para confirmar y "
            this.accion2 = "validar tu Cuenta"
        }
    }   
    

}
