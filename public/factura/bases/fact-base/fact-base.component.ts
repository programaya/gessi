import { Component, OnInit, ViewEncapsulation } from '@angular/core';

// DIPS
import { dipsAnimations } from '../../../../../@dips/animations';

// Service
import { FactItemsService } from '../../services/items.service';
import { FactClienteService } from './../../services/cliente.service';

// Parametros
import { DipsParametroService } from 'src/@dips/services/parametro/parametro.service';

@Component({
  selector: 'fact-base',
  templateUrl: './fact-base.component.html',
  styleUrls: ['./fact-base.component.scss'],
  animations   : dipsAnimations,
  encapsulation: ViewEncapsulation.None,

  providers: [
      FactItemsService,
      FactClienteService
    ]
})
export class FactBaseComponent implements OnInit {

  constructor(
      private _parametrosService: DipsParametroService,
      private _facItemsServ: FactItemsService
    ) {

      this._parametrosService.getParametros().subscribe((parametro) => {
        this._facItemsServ.parametros = parametro;
      })

  }

  ngOnInit() {

  }

}
