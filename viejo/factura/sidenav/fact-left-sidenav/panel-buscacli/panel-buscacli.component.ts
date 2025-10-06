import { Component, OnDestroy, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormControl } from '@angular/forms';

// RXJS
import { startWith } from 'rxjs/operators';
import { Subject } from 'rxjs';

// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

// Service
import { FactItemsService } from '../../../services/items.service';

// Parametros
import { DipsParametroService } from 'src/@dips/services/parametro/parametro.service';

// Datos
import { ClientesDatasource } from '../../../../../firebase/datos/clientes';
import { ClientesDatabase } from '../../../../../firebase/datos/clientes/clientes.database';

// Material
import { MatPaginator } from '@angular/material';

@Component({
  selector: 'fact-panel-buscacli',
  templateUrl: './panel-buscacli.component.html',
  styleUrls: ['./panel-buscacli.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations,
  providers: [ClientesDatasource]

})

export class FactPanelBuscacliComponent implements OnInit, OnDestroy {

  // Private
  private _unsubscribeAll: Subject<any>;

  // Formulario de Busqueda
  buscaGroup: FormGroup;
  buscar: FormControl;

  @ViewChild('paginator', { static: true }) paginator: MatPaginator;

  displayedColumns = ['nombre', 'precio'];

  constructor(
      private _parametrosService: DipsParametroService,
      private _factItemsServ: FactItemsService,

      public source: ClientesDatasource,
      private database: ClientesDatabase,
      private _formBuilder: FormBuilder
  ) { 

      // Set the private defaults
      this._unsubscribeAll = new Subject();

  }

  ngOnInit() {

    this.inicializaForm();

    this.source.setPaginator(this.paginator);

    // Busqueda
    this.source.addStream({
       name: 'clientes.busca',
       stream: this.buscaGroup.valueChanges.pipe(startWith(this.buscar))
    });

    // Parametros
    this._parametrosService.getParametros().subscribe((parametro) => {
      this._factItemsServ.parametros = parametro;
    })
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

  cambiaLeftSidenavVista(vista): void
  {

      this._factItemsServ.onLeftSidenavViewChanged.next(vista);
  }

}

