import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';
import { AutentificacionService } from '@sesion/autentificacion.service'
import { Local, StorageService } from '@serv/localStorage/localStorage.service';
import { AvatarFotoComponent } from '../../common/avatar-foto/avatar-foto.component';

@Component({
    selector: 'app-lock-screen',
    imports: [RouterLink,
              MatFormFieldModule, 
              MatInputModule, 
              MatButtonModule, 
              MatCheckboxModule, 
              ReactiveFormsModule, 
              NgIf,
              AvatarFotoComponent  
            ],
    templateUrl: './lock-screen.component.html',
    styleUrl: './lock-screen.component.scss'
})
export class LockScreenComponent {

    errorRegistro: any

    nombre: any
    email: any
    foto: any

    constructor(
        private _fb: FormBuilder,
        private _router: Router,
        private _sesionService: AutentificacionService,
        private _local: StorageService,
        public themeService: CustomizerSettingsService
    ) {

        // Datos Locales
        const datoLocal = this._local.getItem<Local>('gessi')

        if (datoLocal != null) {        // es nulo

            this.nombre = datoLocal['usuario']
            this.email  = datoLocal['email']
            this.foto   = datoLocal['foto']

        }    


        this.authForm = this._fb.group({
            password: ['', [Validators.required, Validators.minLength(8)]],
        });
    }

    // Password Hide
    hide = true;
    //todo manejo de cambio de usuario
    
    // Form
    authForm: FormGroup;
    onSubmit() {
        if (this.authForm.valid) {

            this.conMail()

        } else {
            console.log('Form is invalid. Please check the fields.');
        }
    }

    async conMail() {

        this.errorRegistro = await this._sesionService.inicioConMail(this.email, this.authForm.value.password, true);

       if (this.errorRegistro == '') {
           this._router.navigate(['/']); 

       }                                                           
       
   }

}