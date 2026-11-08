/**
 * Responsabilidad: implementación de perfil-negocio.component dentro de src/app/perfil/negocio.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CustomizerSettingsService } from '../customizer-settings/customizer-settings.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { ImagenModalComponent, ImageResizeConfig } from '@serv/imagen-modal/imagen-modal.component';
import { SubeArchivosService } from '@serv/subeArchivos/subeArchivos.service';

import { Subject, takeUntil } from 'rxjs';
import { isEqual } from 'lodash';
import { DipsUtils } from '@comun/utils'
import { NgIf } from '@angular/common';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

@Component({
    selector: 'app-perfilNegocio-page',
    imports: [
        RouterLink,
        RouterOutlet,
        MatCardModule,
        MatMenuModule,
        MatButtonModule,
        RouterLinkActive,
        ImagenModalComponent,
        NgIf,
        NgxWebTourModule
    ],
    providers: [CustomizerSettingsService],
    templateUrl: './perfil-negocio.component.html',
    styleUrl: './perfil-negocio.component.scss'
})
export class PerfilNegocioComponent implements OnInit, OnDestroy {

    cuentaDatos: any
    cuentaDatosOriginal: any
    foto: any

    //Modal
    showModal = false;
    modalTitle = '';
    currentConfig!: ImageResizeConfig;

    #subirArchivo = inject(SubeArchivosService)

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _usuarioService: DipsUsuarioService,
        public themeService: CustomizerSettingsService
    ) {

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
                // Imagen de Empresa
                this.foto = this.cuentaDatos.foto == '' ? 'images/logo-empresa.jpg' : this.cuentaDatos.foto

            })
    }

    ngOnDestroy(): void {

        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    clickCamara() {

        this.modalTitle = 'Logotipo de la empresa';
        this.currentConfig = {
            maxWidth: 300,
            maxHeight: 75,
            outputType: 'image/jpeg',
            quality: 0.85,
            defaultFileName: 'logo-empresa.jpg'
        };
        this.showModal = true;
    }

    async onImageSelected(file: File) {

        this.showModal = false;

        const filePath = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/imagenes/${file.name}`;
        this.cuentaDatos.foto = await this.#subirArchivo.subirImagen(file, filePath)

        this.foto = this.cuentaDatos.foto
        this._usuarioService.salvaCuenta(this.cuentaDatos)

    }

}