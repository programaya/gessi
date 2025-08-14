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
  selector: 'fact-right-sidenav',
  templateUrl: './fact-right-sidenav.component.html',
  styleUrls: ['./fact-right-sidenav.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations

})
export class FactRightSidenavComponent implements OnInit, OnDestroy {

  vista: string;

  // Private
  private _unsubscribeAll: Subject<any>;

  constructor(

    private _parametrosService: DipsParametroService,
    private _factItemsServ: FactItemsService

  ) { 

    // Set defaults
    this.vista = 'Panel1';

    // Set the private defaults
    this._unsubscribeAll = new Subject();

  }

  ngOnInit() {

    // Vista
    this._factItemsServ.onRightSidenavViewChanged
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
