import { Component, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';

// Material
import { MatSort } from '@angular/material';

// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

import { DipsMatSidenavHelperService } from 'src/@dips/directives/dips-mat-sidenav/dips-mat-sidenav.service';

// Clientes
import { ClientesDatasource } from '../../../../../firebase/datos/clientes';
import { FactClienteService } from './../../../services/cliente.service';
import { FactItemsService } from './../../../services/items.service';

@Component({
  selector: 'fact-cliente-list',
  templateUrl: './cliente-list.component.html',
  styleUrls: ['./cliente-list.component.scss'],
  animations   : dipsAnimations,
  encapsulation: ViewEncapsulation.None,
})
export class FactClienteListComponent implements OnInit {

  @Input() source: ClientesDatasource;
  @Input() displayedColumns = ['nombre'];

  @ViewChild('sort', {static: true}) sort: MatSort;

  constructor(
        private _factCliServ: FactClienteService,
        private _factItemsServ: FactItemsService,
        private _dipsMatSidenavHelperService: DipsMatSidenavHelperService
      ) { }

  ngOnInit() {
  }

  seleccionaCliente(item): void {

    this._factCliServ.setSeleccionCliente(item);
    this._factItemsServ.onLeftSidenavViewChanged.next('clientes');

  }

}
