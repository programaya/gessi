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
import { AutentificacionService } from '@sesion/autentificacion.service'

@Component({
    selector: 'app-sign-in',
    imports: [
        RouterLink, 
        MatFormFieldModule, 
        MatInputModule, 
        MatButtonModule, 
        MatCheckboxModule, 
        ReactiveFormsModule, 
        NgIf],
    templateUrl: './sign-in.component.html',
    styleUrl: './sign-in.component.scss'
})
export class SignInComponent {

    errorRegistro: any

    constructor(
        private _fb: FormBuilder,
        private _sesionService: AutentificacionService,
        private _router: Router,
        public themeService: CustomizerSettingsService
    ) {
        this.authForm = this._fb.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(8)]],
            recuerda: [false]
        });
    }


    //todo manejo de olvido de clave
    
    // Password Hide
    hide = true;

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

         this.errorRegistro = await this._sesionService.inicioConMail(this.authForm.value.email, this.authForm.value.password, this.authForm.value.recuerda);

        if (this.errorRegistro == '') {
            this._router.navigate(['/']); 

        }                                                           
        
    }


}


// export class LoginComponent implements OnInit {

//     loginForm!: FormGroup;
//     errorLogin: any;
// //    espera: boolean = false;

//     /**
//      * Constructor
//      *
//      * @param {DipsConfigService} _dipsConfigService
//      * @param {FormBuilder} _formBuilder
//      */
//     constructor(
//         private _dipsConfigService: DipsConfigService,
//         private _formBuilder: FormBuilder,
//         private _traductor: DipsTranslationLoaderService,
//         private _authService: AutentificacionService,
//         private _router: Router,
//         private _dipsProgressBarService: DipsProgressBarService

//     )
//     {
//         // Configuracion de layout
//         this._dipsConfigService.config = {
//             layout: {
//                 navbar   : {
//                     hidden: true
//                 },
//                 toolbar  : {
//                     hidden: true
//                 },
//                 footer   : {
//                     hidden: true
//                 },
//                 sidepanel: {
//                     hidden: true
//                 }
//             }
//         };


//         // Multi-idiomas
//         this.errorLogin = 'VACIO';
//         this._traductor.loadTranslations(espanol); // ejemplo this._translationLoader.loadTranslations(espanol, turkish);

//     }

//     // -----------------------------------------------------------------------------------------------------
//     // @ Lifecycle hooks
//     // -----------------------------------------------------------------------------------------------------

//     /**
//      * On init
//      */
//     ngOnInit(): void
//     {
//         this.loginForm = this._formBuilder.group({
//             email   : ['', [Validators.required, Validators.email]],
//             password: ['', Validators.required],
//             remember: [false]
//         });

//         this._dipsProgressBarService.setMode('indeterminate');
//     }

//     // trae formulario para visualizar
//     get f(){
//         return this.loginForm.controls;
//     }


//     // google() {
//     //     this._dipsProgressBarService.show();

//     //     this._authService.inicioConGoogle();

//     //     this._dipsProgressBarService.hide();

//     // }

//     async conMail(value: any){

//         this.errorLogin = '';
//         this._dipsProgressBarService.show();

//         await this._authService.inicioConMail(value.email, value.password, value.remember);

//         this._dipsProgressBarService.hide();

//         console.log(this._authService.errorAuth);

//         switch (this._authService.errorAuth) {
//             case '': {  // no error
//                 this.errorLogin = 'VACIO';

//                 this._authService.userActual();

//                 this._router.navigate(['principal/inicio2']);
//                 break;
//             }
//             case undefined: {   //no error
//                 this.errorLogin = 'VACIO';

//                 this._authService.userActual();

//                 this._router.navigate(['principal/inicio2']);
//                 break;
//             }
//             case 'no-Confirmado': {
//               this.errorLogin = 'NO-CONFIRMADO';
//               break
//             } 
//             case 'auth/invalid-email': {
//                 this.errorLogin = 'INVALID-EMAIL';
//                 break
//             } 
//             case 'auth/user-disabled': {
//                 this.errorLogin = 'USER-DISABLED';
//                 break
//             } 
//             case 'auth/user-not-found': {
//                 this.errorLogin = 'USER-NOT-FOUND';
//                 break
//             } 
//             case 'auth/wrong-password': {
//                 this.errorLogin = 'WRONG-PASSWORD';
//                 break
//             } 
            
//             default:{
//                 this.errorLogin = 'CONEXION';
//                 break
//             }

//         }    

//     }
 
// }
