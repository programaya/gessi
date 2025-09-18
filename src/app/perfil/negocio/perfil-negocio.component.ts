import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

import { Subject, takeUntil } from 'rxjs';
import { isEqual } from 'lodash';
import { DipsUtils } from '@comun/utils'

@Component({
    selector: 'app-perfilNegocio-page',
    imports: [
        RouterLink, 
        RouterOutlet, 
        MatCardModule, 
        MatMenuModule, 
        MatButtonModule, 
        RouterLinkActive,
    ],
    providers: [CustomizerSettingsService], 
    templateUrl: './perfil-negocio.component.html',
    styleUrl: './perfil-negocio.component.scss'
})
export class PerfilNegocioComponent implements OnInit, OnDestroy{

    cuentaDatos: any
    cuentaDatosOriginal: any

    private _unsubscribeAll = new Subject<void>();
    
    constructor(
        private _usuarioService: DipsUsuarioService,
        public themeService: CustomizerSettingsService
    ) {

        // Dato original
        this.cuentaDatosOriginal = this._usuarioService.getCuenta
    }

    ngOnInit(): void {

        // Datos de cuenta
        this._usuarioService.cuenta$
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe((cuenta) => {
                    this.cuentaDatos = cuenta

                    this.cuentaDatos.nombre = this.cuentaDatos.nombre.trim()
                    this.cuentaDatos.email = this.cuentaDatos.email.trim()
                    this.cuentaDatos.busqueda = DipsUtils.buscaNombreMail(this.cuentaDatos.nombre, this.cuentaDatos.email)
                })
    }

    ngOnDestroy(): void {

        if (this._hayCambios()) {

            console.log("SALVA DATOS CUENTA" )
            this._usuarioService.salvaCuenta(this.cuentaDatos) // salvaCuenta
        
        }
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // Método para verificar si hay cambios
    private _hayCambios(): boolean {
        return !isEqual(this.cuentaDatosOriginal, this.cuentaDatos);
    }

}