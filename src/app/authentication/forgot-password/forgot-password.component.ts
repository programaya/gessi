import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomizerSettingsService } from '../../perfil/customizer-settings/customizer-settings.service';
import { AutentificacionService } from '../autentificacion.service';
import { NgIf } from '@angular/common';

@Component({
    selector: 'app-forgot-password',
    imports: [RouterLink, 
              MatFormFieldModule,
              MatInputModule, 
              MatButtonModule, 
              MatCheckboxModule, 
              ReactiveFormsModule,
              NgIf],
    templateUrl: './forgot-password.component.html',
    styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
    // Form
    olvidoForm: FormGroup;

    errorRegistro: any
    
    constructor(
        private _fb: FormBuilder,
        private _router: Router,
        private _sesionService: AutentificacionService,
        public themeService: CustomizerSettingsService
    ) {
        this.olvidoForm = this._fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
    
    }

    onSubmit() {

        if (this.olvidoForm.valid) {

            this.resetMail()

        } else {
            console.log('Form is invalid. Please check the fields.');
        }

    }

    async resetMail() {

        this.errorRegistro = await this._sesionService.resetPassword(this.olvidoForm.value.email);

        console.log("this.errorRegistro", this.errorRegistro)

        if (this.errorRegistro == '') {
           this._router.navigate(['/sesion/confirm-email', true]); 

       }                                                           
       
   }

}