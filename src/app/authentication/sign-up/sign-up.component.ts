import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { CustomizerSettingsService } from '../../perfil/customizer-settings/customizer-settings.service';
import { AutentificacionService } from '../autentificacion.service';

@Component({
    selector: 'app-sign-up',
    imports: [RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatCheckboxModule, ReactiveFormsModule, NgIf],
    templateUrl: './sign-up.component.html',
    styleUrl: './sign-up.component.scss'
})
export class SignUpComponent {

    errorRegistro: any

    constructor(
        private _fb: FormBuilder,
        private _sesionService: AutentificacionService,
        private router: Router,
        public themeService: CustomizerSettingsService
    ) {
        this.authForm = this._fb.group({
            nombre:   ['', Validators.required],
            email:    ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(8)]],
            //todo  passwordConfirm: ['', [Validators.required, { validators: this.passwordsMatchValidator } ]]
        });
    }

    //todo AGREGAR UNA CONTRASEÑA QUE SE REPITA
    //todo agregar terminos y condiciones

    // Password Hide
    hide  = true;


    // Form
    authForm: FormGroup;
    onSubmit() {
        // hace registro
        this.registro()
    }

    async registro() { 

        if (this.authForm.valid) {
            this.errorRegistro = await this._sesionService.registroConMail(this.authForm.value.email, 
                                                                           this.authForm.value.password,
                                                                           this.authForm.value.nombre) 

            console.log("registrado", this.errorRegistro)                                                                

            if (this.errorRegistro == undefined) {
                console.log("registrado")
                this.router.navigate(['/sesion/confirm-email', false]); 
            }                                                           
                                                                        
        } else {
            console.log('Form is invalid. Please check the fields.');
        }        
    }

    //TODO validador de repeticion
    // Validador personalizado para comparar las contraseñas
    // passwordsMatchValidator(formGroup: FormGroup) {
    //     const password        = formGroup.get('password')?.value;
    //     const passwordConfirm = formGroup.get('passwordConfirm')?.value;

    //     return password === passwordConfirm ? null : { mismatch: true };


          
    //     // if ( !password || !passwordConfirm )
    //     // {
    //     //     return null;
    //     // }
        
    //     // if ( passwordConfirm === '' )
    //     // {
    //     //     return null;
    //     // }
        
    //     // if ( password === passwordConfirm )
    //     // {
    //     //     return null;
    //     // }
          
    //     //     return {mismatch: true};
    // }

}

