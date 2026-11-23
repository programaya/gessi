/**
 * Responsabilidad: implementación de starter.component dentro de src/app/paginas/starter.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { NgxWebTourModule, TourService } from '@abbasmgz/ngx-web-tour';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

@Component({
    selector: 'app-starter',
    imports: [
        RouterLink,
        MatCardModule,
        MatButtonModule,
        NgxWebTourModule
    ],
    templateUrl: './starter.component.html',
    styleUrl: './starter.component.scss'
})
export class StarterComponent {

    private _dipsUsuarioService = inject(DipsUsuarioService);
    private _tourService = inject(TourService);

    usuario: any

    constructor() {
        this.usuario = this._dipsUsuarioService.getUsuario;

        // Tutorial
        if (this._dipsUsuarioService.tutorialInicial) {
            this._dipsUsuarioService.tutorialInicial = false;

            this._tourService.start('inicio-tutorial', {
                showProgress: false,
                doneBtnText: 'Entendido',
            });

        }
    }

}

