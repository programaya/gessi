import { Component, Input, OnInit, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

// Material
import {MatTableDataSource} from '@angular/material/table';

import { FactItemsService } from '../../../services/items.service';
import { factItems } from '../../../services/factura.model'

// RXJS
import { takeUntil } from 'rxjs/operators';
import { Subject, Observable } from 'rxjs';


@Component({
  selector: 'fact-detalle',
  templateUrl: './fact-detalle.component.html',
  styleUrls: ['./fact-detalle.component.scss'],
  animations   : dipsAnimations,
  encapsulation: ViewEncapsulation.None,
})
export class FactDetalleComponent implements OnInit, OnDestroy {

  private _unsubscribeAll: Subject<any>;

  item = new factItems();

  sourceItems = new MatTableDataSource<factItems>([]);
  displayedColumns = ['descripcion', 'cantidad', 'unitario', 'importe'];

  constructor(
          private _factItemsServ: FactItemsService 
        ) { 

        // Configuracion por defecto
        this._unsubscribeAll = new Subject();

        }

  ngOnInit() {

    this._factItemsServ.resetItems(); // limpia
    
    this._factItemsServ.traeItems()
                      .pipe(takeUntil(this._unsubscribeAll))
                      .subscribe(items => {

      this.sourceItems.data = items;
    });


  }

  ngOnDestroy() {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
  }

  /**
   * editaItmes
   * @param item 
   * @param indice 
   * toma los datos seleccionados y su posicion y los fija para edicion
   */
  editaItems(item, indice): void {

    this._factItemsServ.setEditaItem(indice + 1, item);

  }

}
