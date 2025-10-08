import { Component, inject, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../../perfil/customizer-settings/customizer-settings.service';
import { firstValueFrom, map } from 'rxjs';
import { AuthResult, SesionInvitadoService } from '@sesion/service/sesion-invitado.service';

@Component({
    selector: 'app-confirm-email',
    imports: [RouterLink, MatButtonModule],
    templateUrl: './confirm-email.component.html',
    styleUrl: './confirm-email.component.scss'
})
export class ConfirmaInvitacionComponent {

    idCuenta: string | null = null;
    token: string | null = null;

    private _route = inject(ActivatedRoute);
    private _router = inject(Router);
    private _sesionInvitadoService = inject(SesionInvitadoService);
  
    constructor(
        public themeService: CustomizerSettingsService,
        
    ) {
        // Cierra sesiones previas
        this._sesionInvitadoService.userFinSesion()
        
        // Leer parametros
        this._getParametros();
    }   
    
    private async _getParametros() {
      const params = await firstValueFrom(this._route.paramMap);
      this.idCuenta = params.get('idCuenta');
      this.token = params.get('token');
      
      console.log('ID Cuenta:', this.idCuenta);
      console.log('Token:', this.token);
    }

    async btnInicio(): Promise<void> {

        console.log("btnInicio")

        try {
            const result: AuthResult = await this._sesionInvitadoService.loginConGoogle(this.idCuenta!, this.token!)

            console.log("result", result)
                       
            if (result.success) {
              console.log('¡Inicio de sesión exitoso!', result.user);
              
              // Redirigir al dashboard o página principal
              // this.router.navigate(['/dashboard']);
              this._router.navigate(['/']);

            } else {
              this._handleAuthError(result);
            }
          } finally {
//            this.loading = false;
          }

    }

    private _handleAuthError(result: AuthResult): void {

        console.log("navega el error")

        this._router.navigate(['/']);
      
    }
}
