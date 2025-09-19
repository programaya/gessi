import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../../perfil/customizer-settings/customizer-settings.service';
import { AutentificacionService } from '@sesion/autentificacion.service'
import { StorageService } from '../../common/service/localStorage/localStorage.service';

@Component({
    selector: 'app-logout',
    imports: [RouterLink, MatButtonModule],
    templateUrl: './logout.component.html',
    styleUrl: './logout.component.scss'
})
export class LogoutComponent {

    constructor(
        public themeService: CustomizerSettingsService,
        private _sesionService: AutentificacionService,
        private _local: StorageService,
        private _router: Router,
    ) {

      this._sesionService.userFinSesion()

    }

    btnInicio() {
        this._router.navigate(['sesion/sign-in'])
    }
}