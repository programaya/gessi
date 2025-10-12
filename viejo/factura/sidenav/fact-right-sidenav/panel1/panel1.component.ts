import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

// Service
import { FactItemsService } from '../../../services/items.service';

// Parametros
import { DipsParametroService } from 'src/@dips/services/parametro/parametro.service';

@Component({
  selector: 'fact-panel1',
  templateUrl: './panel1.component.html',
  styleUrls: ['./panel1.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations

})

export class FactPanel1Component implements OnInit, OnDestroy {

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
    // this._facService.onContactSelected
    //     .pipe(takeUntil(this._unsubscribeAll))
    //     .subscribe(contact => {
    //         this.contact = contact;
    // });
}

  ngOnDestroy() {
      // Unsubscribe from all subscriptions
      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
  }
}
