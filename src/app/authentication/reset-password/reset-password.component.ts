import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-reset-password',
    imports: [RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule, MatCheckboxModule, ReactiveFormsModule],
    templateUrl: './reset-password.component.html',
    styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent {

    // Password Hide
    hide = true;
    hide2 = true;

    constructor(
        public themeService: CustomizerSettingsService
    ) {}

}

// export class ForgotPasswordComponent implements OnInit
// {
//     forgotPasswordForm!: FormGroup;

//     errorOlvido: any;

//     /**
//      * Constructor
//      */
//     constructor(
//         private _dipsConfigService: DipsConfigService,
//         private _formBuilder: FormBuilder,
//         private _authService: AutentificacionService,
//         private _traductor: DipsTranslationLoaderService,
//         private _router: Router
  
//     )
//     {
//         // Configure the layout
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
//         this.errorOlvido = 'VACIO';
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
//         this.forgotPasswordForm = this._formBuilder.group({
//             email: ['', [Validators.required, Validators.email]]
//         });
//     }

//     // trae formulario para visualizar
//     get f(){
//         return this.forgotPasswordForm.controls;
//     }

//     async haceReset(valor: any) {

//         this.errorOlvido = '';
    
//         await this._authService.resetPassword(valor.email);
    
//         switch (this._authService.errorAuth) {
//           case '': {  // no error
//             this.errorOlvido = 'VACIO';
//             this._authService.confirmaEmail = valor.email;
//             this._router.navigate(['sesion/confirma']);
//             break;
    
//           }
//           case undefined: {// no error
//             this.errorOlvido = 'VACIO';
//             this._authService.confirmaEmail = valor.email;
//             this._router.navigate(['sesion/confirma']);
//             break;

//           }
//           case 'auth/invalid-email': {
//             this.errorOlvido = 'INVALID-EMAIL';
//             break
//           } 
//           case 'auth/missing-android-pkg-name': {
//             this.errorOlvido = 'MISSING-ANDROID-PKG-NAME';
//             break
//           } 
//           case 'auth/missing-continue-uri': {
//             this.errorOlvido = 'MISSING-CONTINUE-URI';
//             break
//           } 
//           case 'auth/missing-ios-bundle-id': {
//             this.errorOlvido = 'MISSING-IOS-BUNDLE-ID';
//             break
//           } 
//           case 'auth/invalid-continue-uri': {
//             this.errorOlvido = 'INVALID-CONTINUE-URI';
//             break
//           } 
//           case 'auth/unauthorized-continue-uri': {
//             this.errorOlvido = 'UNAUTHORIZED-CONTINUE-URI';
//             break
//           } 
//           case 'auth/user-not-found': {
//             this.errorOlvido = 'USER-NOT-FOUND';
//             break
//           } 

//           default:{
//             this.errorOlvido = 'CONEXION';
    
//             break
//           }



    
//         }
    
//       }    
// }
