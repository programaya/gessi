import { Component, OnDestroy, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';

// RXJS
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { startWith } from 'rxjs/operators'; 

import { FormBuilder, FormGroup, FormControl } from '@angular/forms';

// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

// Parametros
import { DipsParametroService } from 'src/@dips/services/parametro/parametro.service';

// Articulos
import { ArticulosDatasource } from '../../../../../firebase/datos/articulos';
import { ArticulosDatabase } from '../../../../../firebase/datos/articulos/articulos.database';

// Material
import { MatPaginator } from '@angular/material';

@Component({
  selector: 'fact-panel-prod', 
  templateUrl: './panel-prod.component.html',
  styleUrls: ['./panel-prod.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations,
  providers: [ArticulosDatasource]

})

export class FactPanelProdComponent implements OnInit, OnDestroy {

  // Formulario de Busqueda
  buscaGroup: FormGroup;
  buscar: FormControl;

  @ViewChild('paginator', { static: true }) paginator: MatPaginator;
  
  // Private
  private _unsubscribeAll: Subject<any>;

  displayedColumns = ['nombre', 'precio'];

  constructor(

        public source: ArticulosDatasource,
        private database: ArticulosDatabase,
        private _formBuilder: FormBuilder, 

      ) {

    
    // Set the private defaults
    this._unsubscribeAll = new Subject();

  }

  ngOnInit() {

    this.inicializaForm();

    this.source.setPaginator(this.paginator);

    // Busqueda
    this.source.addStream({
      name: 'articulos.busca',
      stream: this.buscaGroup.valueChanges.pipe(startWith(this.buscar))
    });

  }

  ngOnDestroy() {
      // Unsubscribe from all subscriptions
      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
  }

  /**
   * inicializaForm
   * 
   */
  inicializaForm(){
    this.buscaGroup = new FormGroup({
      buscar: new FormControl()
    });

    if (this.buscaGroup){
      this.buscaGroup.reset();
    }
    this.buscaGroup = this._formBuilder.group({
      buscar: ""
    });
  }

}

