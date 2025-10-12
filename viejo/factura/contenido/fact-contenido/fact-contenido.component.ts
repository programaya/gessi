
import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';

//RXJS
import { Subject } from 'rxjs';

// DIPS
import { dipsAnimations } from '../../../../../@dips/animations';

// Services
import { FactItemsService } from '../../services/items.service';
import { FactClienteService } from '../../services/cliente.service';
import { PHPService } from './../../../../php/servicio/php.service';
//import { Cliente } from '../../services/factura.model';
//import { AfipService } from 'src/app/memoria-db/afip/afip.service';



@Component({
  selector: 'fact-contenido',
  templateUrl: './fact-contenido.component.html',
  styleUrls: ['./fact-contenido.component.scss'],
  animations   : dipsAnimations,
  encapsulation: ViewEncapsulation.None,

})
export class FactContenidoComponent implements OnInit, OnDestroy {

  flagEditaItem: number;

  private _unsubscribeAll: Subject<any>;

  constructor(
        public _factItemsServ: FactItemsService,
        public _factCliServ: FactClienteService,
        public _phpService: PHPService,
      ) {

        this._unsubscribeAll = new Subject();

  }

  ngOnInit() {

    this._factItemsServ.getEditaItem().subscribe( (valor) => {
        this.flagEditaItem = valor
    })

  }

  ngOnDestroy() {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
  }

  // -----------------------------------------------------------------------------------------------------
  //  Facturacion
  // -----------------------------------------------------------------------------------------------------

  botonFactura(){

    /* aca van todas las rutinas que validan a la factura */
//    alert(this._factCliServ.cliente.esEmpresa)

    this._phpService.afipPersona('iva.com.per', {
                                                  idPersona: '7766554',
                                                  sexo: 'M'
                                                })
        .subscribe(
            (res) => {
                // this._dipsProgressBarService.hide();

                let objRes = JSON.parse(res);

                if (objRes.estado == 'OK') {

                  console.log('NO ERROR')

                } else if (objRes.estado == 'ERROR') {

                  console.log('ERROR')

                  if (objRes.mensaje == 'cuitrepresenta'){
                    console.log('error de representacion')
                  }
                  
                } else {

                  console.log('ESTADO NO RECONOCIDO')
                  
                }
                
                console.log(objRes.mensaje);

                console.log(objRes.datos)

            },

            error => {

              console.log(error);
            }

        )
  }

}
