import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { Subject } from 'rxjs';

// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

// Service
import { FactItemsService } from '../../../services/items.service';

// Parametros
import { DipsParametroService } from 'src/@dips/services/parametro/parametro.service';

@Component({
  selector: 'fact-panel-cli',
  templateUrl: './panel-cli.component.html',
  styleUrls: ['./panel-cli.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations
})
export class FactPanelCliComponent implements OnInit, OnDestroy {

  // Private
  private _unsubscribeAll: Subject<any>;

  constructor(
      private _parametrosService: DipsParametroService,
      private _factItemsServ: FactItemsService

    ) { 

      // Set the private defaults
      this._unsubscribeAll = new Subject();

  }

  ngOnInit() {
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


  cambiaLeftSidenavVista(vista): void
  {
      this._factItemsServ.onLeftSidenavViewChanged.next(vista);
  }

}


