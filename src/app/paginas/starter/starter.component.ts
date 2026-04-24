import { NgxWebTourModule, TourService } from '@abbasmgz/ngx-web-tour';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

//Db
//import { IndexedDbService } from '../DBase/indexedDB/stock/stock.indexedDb.service';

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
    usuario: any

    constructor(
        private _tourService: TourService

        // private _dipsUsuarioService: DipsUsuarioService,
        //       private indexedDbService: IndexedDbService
    ) {
        this.usuario = this._dipsUsuarioService.getUsuario;
        console.log('Usuario en starter: ', this.usuario.nombre);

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
