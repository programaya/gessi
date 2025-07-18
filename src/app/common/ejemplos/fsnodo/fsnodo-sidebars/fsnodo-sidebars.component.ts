import { Component, OnDestroy, OnInit, Pipe } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';

import { startWith } from 'rxjs/operators';

// Datos
import { ArchivoDatasource } from '../../../firebase/datos/archivo';

@Component({
    selector   : 'fsnodo-sidebar',
    templateUrl: './fsnodo-sidebars.component.html',
    styleUrls  : ['./fsnodo-sidebars.component.scss']
})
export class FsnodoSidebarComponent implements OnInit {

    // Filtro Formulario
    fsnodofiltroGroupSidebar: FormGroup;
    filtro: FormControl;

    filtradoPor: string;
 
    constructor(
        public dataSource: ArchivoDatasource,
        private _formBuilder: FormBuilder,   

    ) { }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit() {

        this.filtradoPor = 'todo';    // se fija un filtro standar

        // inicializa form
        this.fsnodofiltroGroupSidebar = new FormGroup({
            filtro: new FormControl()
          });
      
          this.fsnodofiltroGroupSidebar = this._formBuilder.group({
            filtro: ""
          });

        // Filtrar
        this.dataSource.addStream({
            name: 'archivo.filtro',     // nombre del filtro que se utiliza
            stream: this.fsnodofiltroGroupSidebar.valueChanges.pipe(startWith(this.filtro))
        });
    }


    cambiaFiltro(filtro) {
        this.filtradoPor = filtro;   // permite que se vea cual es la seleccion

            /* ACA AGREGAR ALGUNA FUNCION QUE GENERE EL TIPO DE FILTRO QUE SE 
            DESEA SEGUN EL PARAMETRO FILTRO RECIBIDO */

            switch ( filtro ) {

                case 'todo':
                    this.fsnodofiltroGroupSidebar.controls['filtro'].setValue("");
                    break;

                case 'Turner':
                    this.fsnodofiltroGroupSidebar.controls['filtro'].setValue("Turner");
                   break;

                case 'Beer':
                    this.fsnodofiltroGroupSidebar.controls['filtro'].setValue("Beer");
                   break;
            }

 
    }
}
