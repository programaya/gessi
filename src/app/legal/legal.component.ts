import { Component, OnDestroy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CustomizerSettingsService } from '../perfil/customizer-settings/customizer-settings.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

import { Subject, takeUntil } from 'rxjs';
import { PdfViewerComponent } from '@serv/pdf-viewer/pdf-viewer.component';
import { PdfViewerLoaderComponent } from '@serv/pdf-viewer/pdf-viewer-loader.component';


@Component({
    selector: 'app-legal-page',
    imports: [
        RouterLink, 
        RouterOutlet, 
        MatCardModule, 
        MatMenuModule, 
        MatButtonModule, 
        RouterLinkActive,
        PdfViewerLoaderComponent
    ],
    providers: [CustomizerSettingsService], 
    templateUrl: './legal.component.html',
    styleUrl: './legal.component.scss'
})
export class LegalComponent {

    // cuentaDatos: any
    // usuarioDatos: any

//    private _unsubscribeAll = new Subject<void>();
    
    constructor(
//        private _usuarioService: DipsUsuarioService,
        public themeService: CustomizerSettingsService
    ) {

        // Datos de Usuario
        // this._usuarioService.usuario$
        //         .pipe(takeUntil(this._unsubscribeAll))
        //         .subscribe((usuario) => {
        //             this.usuarioDatos = usuario

        //             console.log(" USUARIO en perfil ", this.usuarioDatos)
        //         })

        // Datos de cuenta
        // this._usuarioService.cuenta$
        //         .pipe(takeUntil(this._unsubscribeAll))
        //         .subscribe((cuenta) => {
        //             this.cuentaDatos = cuenta
        //         })
    }



}