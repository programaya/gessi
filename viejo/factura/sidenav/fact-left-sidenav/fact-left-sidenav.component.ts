import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// DIPS
import { dipsAnimations } from '../../../../../@dips/animations';

// Service
import { FactItemsService } from '../../services/items.service';

// Parametros
import { DipsParametroService } from 'src/@dips/services/parametro/parametro.service';

@Component({
  selector: 'fact-left-sidenav',
  templateUrl: './fact-left-sidenav.component.html',
  styleUrls: ['./fact-left-sidenav.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations

})
export class FactLeftSidenavComponent implements OnInit, OnDestroy {

  vista: string;

  // Private
  private _unsubscribeAll: Subject<any>;

  constructor(

    private _parametrosService: DipsParametroService,
    private _factItemsServ: FactItemsService

  ) { 

    // Set defaults
    this.vista = 'clientes';

    // Set the private defaults
    this._unsubscribeAll = new Subject();

  }

  ngOnInit() {

    // Vista
    this._factItemsServ.onLeftSidenavViewChanged
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(vista => {
          this.vista = vista;
    });

    // Parametros
    this._parametrosService.getParametros().subscribe((parametro) => {
      this._factItemsServ.parametros = parametro;
    })

  }

  ngOnDestroy(): void
  {
      // Unsubscribe from all subscriptions
      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
  }

}
