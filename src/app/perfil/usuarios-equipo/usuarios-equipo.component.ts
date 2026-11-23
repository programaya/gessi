/**
 * Responsabilidad: implementación de usuarios-equipo.component dentro de src/app/perfil/usuarios-equipo.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Component, OnDestroy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CustomizerSettingsService } from '../customizer-settings/customizer-settings.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'app-usuarios-page',
    imports: [
        RouterLink, 
        RouterOutlet, 
        MatCardModule, 
        MatMenuModule, 
        MatButtonModule, 
        RouterLinkActive,
    ],
    providers: [CustomizerSettingsService], 
    templateUrl: './usuarios-equipo.component.html',
    styleUrl: './usuarios-equipo.component.scss'
})
export class UsuariosComponent implements OnDestroy{

    cuentaDatos: any
    usuarioDatos: any

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _usuarioService: DipsUsuarioService,
        public themeService: CustomizerSettingsService
    ) {

        // Datos de Usuario
        this._usuarioService.usuario$
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe((usuario) => {
                    this.usuarioDatos = usuario

                })

        // Datos de cuenta
        this._usuarioService.cuenta$
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe((cuenta) => {
                    this.cuentaDatos = cuenta
                })
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

}