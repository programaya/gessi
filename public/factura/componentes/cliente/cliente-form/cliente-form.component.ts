import { Component, OnInit, OnDestroy, AfterViewInit, AfterViewChecked, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
// RXJS
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Datos
//import { ClientesDatabase } from '../../../../../firebase/datos/clientes';
//import { FactItemsService } from '../../../services/items.service';

// Services
import { FactClienteService } from '../../../services/cliente.service';
import { Cliente } from '../../../services/factura.model';
import { AfipService } from 'src/app/memoria-db/afip/afip.service';


// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';

@Component({
  selector: 'fact-cliente-form',
  templateUrl: './cliente-form.component.html',
  styleUrls: ['./cliente-form.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations
})
export class FactClienteFormComponent implements OnInit, OnDestroy, AfterViewChecked {

  private _unsubscribeAll: Subject<any>;

  // Variables Globales
  datoForm: FormGroup;
  cliente: Cliente;

  constructor(
    private _formBuilder: FormBuilder,
    public _afip: AfipService,
    private _factClienteServ: FactClienteService,
 
  ) { 

    this.cliente = new Cliente();
    this._unsubscribeAll = new Subject();

  }

  // -----------------------------------------------------------------------------------------------------
  // @ Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

  ngOnInit() {
    
    this.inicializaForm();

    // suscribe si se selecciona desde la lista de precios
    this._factClienteServ.getSeleccionCliente()
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe( (dato) => {
 
      if (dato) {
        this.desdeLista(dato);
      }

    })  

    this.datoForm.get('esEmpresa').valueChanges
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe(seleccion => {
            this.pantallaEmpresa(seleccion);
    });

  }

  ngAfterViewInit(){
      // pantalla por defecto
      this.pantallaEmpresa(this.cliente.esEmpresa);

  }


  ngOnDestroy() {

      // Unsubscribe from all subscriptions
      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
  }

  /** AfterViewChecked
   * 
   *  Salva los datos de clientes para analizarlos en el envio de factura
   * 
   * Ademas mantiene salvado en la variable Cliente del Service los ultimos datos ingresados
   */
  ngAfterViewChecked(){

    // Salva los ultimos datos
    this._factClienteServ.cliente = this.datoForm.getRawValue();

  }
  // -----------------------------------------------------------------------------------------------------
  // @ funciones de FORM
  // -----------------------------------------------------------------------------------------------------

  inicializaForm(){

    this.datoForm = this._formBuilder.group({

      // Basico
      esEmpresa:[false],
      empresa:[""],
      nombres:[""],
      apellido:[""],
      nombre: [""],
      iva: [""],
      cuit: [""],
      email: [""],

//       cuit: [this.dato.cuit, { validators: [Validators.required, this._afip.cuitOk()], updateOn:'blur', 
//       asyncValidators: clienteUnico(this._clienteDB, this.id , true)
//      }],
// email: [this.dato.email, {  validators: [Validators.email],
//           updateOn:'blur',
//           asyncValidators: clienteUnico(this._clienteDB, this.id , false)
//       }],
// iva: [this.dato.iva, [Validators.required, Validators.min(1)]],

      //Domicilio
      domicilio: [""],
      ciudad: [""],
      provincia: [""],
      postal: [""],
      telefono:[""]

    });
  
  }

  // -----------------------------------------------------------------------------------------------------
  // @ funciones de Datos
  // -----------------------------------------------------------------------------------------------------

  desdeLista(dato: any) {

    this.cliente = new Cliente(dato);
    this._factClienteServ.cliente = this.cliente;

    // Basico
      // Nombre
    this.datoForm.controls['empresa'].setValue(this.cliente.empresa)
    this.datoForm.controls['nombres'].setValue(this.cliente.nombres);
    this.datoForm.controls['apellido'].setValue(this.cliente.apellido);

    this.datoForm.controls['iva'].setValue(this.cliente.iva);
    this.datoForm.controls['cuit'].setValue(this.cliente.cuit);
    this.datoForm.controls['email'].setValue(this.cliente.email);

    // Domicilio
    this.datoForm.controls['domicilio'].setValue(this.cliente.domicilio);
    this.datoForm.controls['ciudad'].setValue(this.cliente.ciudad);
    this.datoForm.controls['provincia'].setValue(this.cliente.provincia);
    this.datoForm.controls['postal'].setValue(this.cliente.codPostal);
    this.datoForm.controls['telefono'].setValue(this.cliente.tel);

    // Seleccion
    this.datoForm.controls['esEmpresa'].setValue(this.cliente.esEmpresa);
    this.pantallaEmpresa(this.cliente.esEmpresa);

  }

  pantallaEmpresa(valor) {

    if (valor) {       // EMPRESA
      document.getElementById('block-empresa').style.display = 'block';
      document.getElementById('block-particular').style.display = 'none';

      this.datoForm.get('empresa').setValidators([Validators.required]);
      this.datoForm.get('nombres').setValidators(null);
      this.datoForm.get('apellido').setValidators(null);

    } else {                    // PARTICULAR
      document.getElementById('block-empresa').style.display = 'none';
      document.getElementById('block-particular').style.display = 'block';

      this.datoForm.get('empresa').setValidators(null);
      this.datoForm.get('nombres').setValidators([Validators.required]);
      this.datoForm.get('apellido').setValidators([Validators.required]);

    }

    // Activo validity
    this.datoForm.get('empresa').updateValueAndValidity();
    this.datoForm.get('nombres').updateValueAndValidity();
    this.datoForm.get('apellido').updateValueAndValidity();

  }


}
