import { Component, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';

// Material
import { MatSort } from '@angular/material';

// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

import { DipsMatSidenavHelperService } from 'src/@dips/directives/dips-mat-sidenav/dips-mat-sidenav.service';

// Articulos
import { ArticulosDatasource } from '../../../../../firebase/datos/articulos';

import { FactItemsService } from '../../../services/items.service';

@Component({
  selector: 'fact-precio-list',
  templateUrl: './precio-list.component.html',
  styleUrls: ['./precio-list.component.scss'],
  animations   : dipsAnimations,
  encapsulation: ViewEncapsulation.None,
})
export class FactPrecioListComponent implements OnInit {

  @Input() source: ArticulosDatasource;
  @Input() displayedColumns = ['nombre', 'precio'];

  @ViewChild('sort', {static: true}) sort: MatSort;

  constructor(
        private _factItemsServ: FactItemsService,
        private _dipsMatSidenavHelperService: DipsMatSidenavHelperService
      ) { }

  ngOnInit() {
  }

  seleccionaProducto(item): void {

    this._factItemsServ.setSeleccionPrecio(item);
    this._dipsMatSidenavHelperService.getSidenav("fact-left-sidenav").toggle();


  }

}
