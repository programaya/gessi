import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';
import { AutentificacionService } from '../autentificacion.service';

@Component({
    selector: 'app-forgot-password',
    imports: [RouterLink, 
              MatFormFieldModule,
              MatInputModule, 
              MatButtonModule, 
              MatCheckboxModule, 
              ReactiveFormsModule],
    templateUrl: './forgot-password.component.html',
    styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
    // Form
    authForm: FormGroup;
    
    constructor(
        private _fb: FormBuilder,
        private _router: Router,
        private _sesionService: AutentificacionService,
        public themeService: CustomizerSettingsService
    ) {
        this.authForm = this._fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
    
    }

    onSubmit() {

        console.log("onSubmit")

    }

}