import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';
//import { AutentificacionService } from '@sesion/autentificacion.service'
import { StorageService } from '../../common/service/localStorage/localStorage.service';
import { AuthResult, SesionService } from '../service/sesion.service';
import { NgIf } from '@angular/common';

@Component({
    selector: 'app-login',
    imports: [RouterLink, 
              MatButtonModule,
              NgIf
            ],
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss'
})
export class LoginComponent {
    loading = false;
    errorMessage = '';
    showError = false;

    constructor(
        public themeService: CustomizerSettingsService,
        private _sesionService: SesionService,
        private _local: StorageService,
        private _router: Router,
    ) {

      this._sesionService.userFinSesion()

    }

    async btnInicio(): Promise<void> {
        this.loading = true;
        this.showError = false;
        this.errorMessage = '';

        try {
            const result: AuthResult = await this._sesionService.loginConGoogle()

                       
            if (result.success) {
              console.log('¡Inicio de sesión exitoso!', result.user);
              
              // Redirigir al dashboard o página principal
              // this.router.navigate(['/dashboard']);
              this._router.navigate(['pagina/inicio']);

            } else {
              this._handleAuthError(result);
            }
          } finally {
            this.loading = false;
          }

    }

    private _handleAuthError(result: AuthResult): void {
        // if (result.errorCode === 'popup-closed' || result.errorCode === 'popup-cancelled') {
        //   // No mostrar error si el usuario canceló intencionalmente
        //   console.log('Usuario canceló el inicio de sesión');
        //   return;
        // }
        
        this.showError = true;
        this.errorMessage = result.error || 'Error desconocido';

        this._router.navigate(['/']);
      
    }
}