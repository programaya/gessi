import { Component, OnInit, OnDestroy, ViewEncapsulation, ViewChild, ElementRef, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';

// MATERIAL
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

//RXJS
import { Subject } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';

// DIPS
import { dipsAnimations } from '../../../../../../@dips/animations';
import { DipsConfirmDialogComponent } from '../../../../../../@dips/components/confirm-dialog/confirm-dialog.component';

// Articulos
import { ArticulosDatabase } from '../../../../../firebase/datos/articulos/articulos.database';
//import { Articulos } from '../../../../../firebase/datos/articulos/articulos.model';

// Services
import { FactItemsService } from '../../../services/items.service';
import { factItems } from '../../../services/factura.model';

@Component({
  selector: 'fact-prod-form',
  templateUrl: './fact-prod-form.component.html',
  styleUrls: ['./fact-prod-form.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations   : dipsAnimations
})
export class FactProdFormComponent implements OnInit, OnDestroy {

  // Elementos para usar con enter y posicionamiento de campo
  @ViewChild("cmpCodigo", {static: true}) cmpCodigo: ElementRef;
  @ViewChild("cmpCantidad", {static: true}) cmpCantidad: ElementRef;
  @ViewChild("cmpUnitario", {static: true}) cmpUnitario: ElementRef;
  
 private _unsubscribeAll: Subject<any>;

  // Variables Globales
  productoForm: FormGroup;
//  datosArticulo: Articulos;
  items: factItems;

  flagLectorBarra: boolean; // activa y desactiva el scanner
  flagScanner: boolean;   // el aparato no esta presente
  flagServicio: boolean;
  flagSeleccionPrecio: boolean = false;
  posicionItem: number = -1;
  edicion: boolean = false;

  confirmaBorrado: MatDialogRef<DipsConfirmDialogComponent>;

  constructor(
        private _formBuilder: FormBuilder,
        private _dbArticulos: ArticulosDatabase,
        public _factItemsServ: FactItemsService,
        private _matDialog: MatDialog,

      ) {

        // Configuracion por defecto
  //      this.datosArticulo = new Articulos();
        this.items = new factItems();
        this._unsubscribeAll = new Subject();

  }

  // -----------------------------------------------------------------------------------------------------
  // @ Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

  ngOnInit() {
    this.inicializaForm();

    // Verifica Cambios de Codigo
    // this.productoForm.get('codigo').valueChanges
    //                       .pipe(takeUntil(this._unsubscribeAll))
    //                       .subscribe((codigo) => {

    //                         if (!this.flagSeleccionPrecio) {
    //                           this.analizaCodigo(codigo);

    //                         } else {
    //                           this.flagSeleccionPrecio != this.flagSeleccionPrecio;
    //                         }

    // });

    // Se activa cuando se selecciona un item en el listado para edicion
    this._factItemsServ.getEditaItem()
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe( (posicion) => {

          this.edicion = posicion > 0? true: false;
          this.posicionItem = posicion - 1 // posicion del item en el listado 

          if (this.edicion) { // se esta editando

            this.productoForm.controls['codigo'].setValue(this._factItemsServ.itemEdicion.descripcion);
            this.productoForm.controls['cantidad'].setValue(this._factItemsServ.itemEdicion.cantidad);    
            this.productoForm.controls['unitario'].setValue(this._factItemsServ.itemEdicion.unitario);

            this.flagServicio = (this._factItemsServ.itemEdicion.codSKU || this._factItemsServ.itemEdicion.barra )? false: true;  // es servicio? 
  
          }
  
          this.pantallaParametros()

    })

    // suscribe si se selecciona desde la lista de precios
    this._factItemsServ.getSeleccionPrecio()
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe( (dato) => {
 
      if (dato) {
        this.desdePrecio(dato);
      }

    })  

  }

  ngOnDestroy() {
      // Unsubscribe from all subscriptions
      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ funciones de FORM
  // -----------------------------------------------------------------------------------------------------

  inicializaForm(){
    this.items = new factItems();

    this.productoForm = this._formBuilder.group({
      codigo: ["", {updateOn:'blur'}],
      cantidad: [""],
      unitario: [""]
    });

    this.flagLectorBarra = this._factItemsServ.parametros.facBarra // inicializa parametros lector de barra
    this.flagScanner = this._factItemsServ.parametros.facBarra 
    this.flagServicio = false;
    this.resetCampos();
    this.pantallaParametros() // pantalla segun parametros

  }

  // -----------------------------------------------------------------------------------------------------
  // @ funciones de Codigo
  // -----------------------------------------------------------------------------------------------------

  /**
   * analizaCodigo
   * @param codigo 
   * Cuando un codigo se ingresa lo analiza para saber si ya existe
   * en el listado o es nuevo. en el caso de existir trae los datos previamente cargados
   * y en el caso de no existir lo buscara e la base de datos
   */
  private analizaCodigo(codigo: string){

    if (codigo && !this.edicion) { // solo si hay codigo y no se esta Editando
 
      codigo = codigo.toLowerCase(); // se analiza solo en minusculas

      this.posicionItem = this._factItemsServ.buscaItem(codigo) // busca codigo en el Listado

      if (this.posicionItem >= 0 && !this.items.descripcion) {  // ya se ingreso ese codigo

        this.items = this._factItemsServ.traeItem(this.posicionItem + 1); //se suma 1 porque la funcion traeItem resta 1

        if (this.flagLectorBarra){  // salva si se usa scanner
          this.procesaItem();
        }

      } else {  // es un codigo nuevo

          this.buscaCodigo(codigo);
        
      }  
    }
  }  

  /**
   * buscaCodigo
   * @param codigo 
   * Busca un codigo ya sea SKU o de Barras en la base de datos si no existe
   * lo tomara como un servicio
   */
  buscaCodigo(codigo: string){

    this._dbArticulos.buscaxCodigo(codigo)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe(datos => {

          if (datos.length > 0){ // es un producto

            this.items = new factItems(datos[0].payload.doc.data());
            if (this.flagLectorBarra){  // salva si se usa scanner
              this.procesaItem();
            }
        
          } else {  // no existe es un servicio

            if (!this.flagLectorBarra){ // procesa un servicio solo si no esta el lector de barra activado
              this.flagServicio = true;
              this.items = new factItems;
              this.items.descripcion = codigo;
  
            } else {
              this.resetCampos();
              this.cmpCodigo.nativeElement.focus();
          
            }

          }
        }
    );
  }

  desdePrecio(dato: any) {
    // activa posicionamiento de cantidad
    this.productoForm.controls['cantidad'].enable();  // activa la cantidad
    this.cmpCantidad.nativeElement.focus();

    const codigo = dato.codSKU.toLowerCase(); // se analiza solo en minusculas
    this.posicionItem = this._factItemsServ.buscaItem(codigo) // busca codigo en el Listado
    if (this.posicionItem >= 0) {  // ya se ingreso ese codigo

      this.items = this._factItemsServ.traeItem(this.posicionItem + 1); //se suma 1 porque la funcion traeItem resta 1

    } else {  // es un codigo nuevo

        this.items = new factItems(dato);
    }

    this.flagSeleccionPrecio = true;
    this.productoForm.controls['codigo'].setValue(this.items.descripcion);

  }

  // -----------------------------------------------------------------------------------------------------
  // @ funciones Acciones a realizar
  // -----------------------------------------------------------------------------------------------------

  /**
   * procesaItem
   * una vez ingresado los datos decide si los datos ingresados
   * generaran un nuevo renglon en el listado o modificara uno
   * existente. 
   * Luego cerrara la modificacion para esperar una nueva accion
   */
  private procesaItem(){

    const duplicado = this.posicionItem >= 0? true: false;
    const haceDuplicacion = (duplicado && this._factItemsServ.parametros.facItemDuplica)? true: false;

    if (!duplicado || haceDuplicacion) { // es nuevo o hace dupicacion
      this._factItemsServ.agregaItem(this.items, this.productoForm.get('cantidad').value, this.productoForm.get('unitario').value);

    } else {
        this._factItemsServ.modificaItem(this.posicionItem, this.productoForm.get('cantidad').value, this.productoForm.get('unitario').value, this.edicion);        
    }

    // terminar
    if (this.edicion) {
      this.cierraEditar();      
    }
    this.resetCampos();
    this.cmpCodigo.nativeElement.focus();

  }

  /**
   * resetCampos
   * prepara los campos de edicion para una nueva accion
   */
  resetCampos(){
    this.productoForm.controls['codigo'].setValue('');
    this.productoForm.controls['cantidad'].setValue('');    
    this.productoForm.controls['unitario'].setValue('');

    this.flagServicio = false;
    this.edicion = false;
    this.posicionItem = -1;
    this.items = new factItems;
    this._factItemsServ.setSeleccionPrecio("")

  }

  /**
   * onEnter
   * @param campo 
   * @param event 
   * Acciones a realizar cuando se pulsa enter
   */
  onEnter(campo, event){

    event.stopPropagation();
    this.pantallaParametros();

    // INGRESO
    if (!this.edicion) {

      switch (campo) {
        case 'codigo':
          if (this.flagLectorBarra){  // lector de barras
            this.cmpCodigo.nativeElement.blur();
          } else {
            this.cmpCantidad.nativeElement.focus();

          }
          break;

        case 'cantidad':
          if (this.flagServicio) { // es un servicio
            this.cmpUnitario.nativeElement.focus();

          } else {  // es un producto
            this.procesaItem()
          }
          break;

        case 'unitario':
          this.procesaItem();

          break;

      }

    // EDICION
    } else {

      switch (campo) {
        case 'codigo':
          break;

        case 'cantidad':
          if (this.flagServicio) { // es un servicio
            this.cmpUnitario.nativeElement.focus();

          } else {  // es un producto
            this.procesaItem()
          }
          break;

        case 'unitario':
          this.procesaItem();

          break;

      }

    }


  }

  /**
   * pantallaParametros
   * segun las opciones en que se encuentre la accion y segun
   * los parametros fijados en el sistema prepara la disponibilidad
   * de los campos
   * 
   */
  pantallaParametros(){

    // INGRESO
    if (!this.edicion) {
      // - Codigo
      this.productoForm.controls['codigo'].enable();
      this.cmpCodigo.nativeElement.focus();  // Si no se edita se pone en codigo para ingresar

      // - Cantidad
      if (this.flagLectorBarra) { //con scanner
        this.productoForm.controls['cantidad'].disable();

      } else {  // sin scanner
        this.productoForm.controls['cantidad'].enable();

      }

      // - Unitario
      if (!this.flagServicio) {  // es Producto
        this.productoForm.controls['unitario'].disable();

      } else {  // es servicio
        this.productoForm.controls['unitario'].enable();
        this.cmpUnitario.nativeElement.focus(); 


      }

    // EDICION  
    } else {

      // - Codigo
      this.productoForm.controls['codigo'].disable();

      // - Cantidad
      this.productoForm.controls['cantidad'].enable();
      this.cmpCantidad.nativeElement.focus();   // se ubica en la cantidad cuando edita

      // - Unitario
      if (this.flagServicio) { // es servicio
        this.productoForm.controls['unitario'].enable();

      } else {  // es un producto

        if (this._factItemsServ.parametros.facModificaUnitario){ // se puede modificar
          this.productoForm.controls['unitario'].enable();
        } else {
          this.productoForm.controls['unitario'].disable();
        }  
    
      }
    }

  }


  // -----------------------------------------------------------------------------------------------------
  // @ funciones durante la Edicion
  // -----------------------------------------------------------------------------------------------------

  /**
   * toggleBarra
   * @param event
   * activa y desactiva el scanner del lector de barras 
   */
  toggleBarra(event){
    event.stopPropagation();

    this.flagLectorBarra = !this.flagLectorBarra;
    this.cmpCodigo.nativeElement.focus();
  }

  /**
   * cierraEditar
   * cierra la edicion sin modificar ningun renglon
   */
  cierraEditar(){

    this._factItemsServ.setEditaItem(0);
    this.edicion = false;
    
  }

  /** borraItem
   * elimina el item seleccionado en la edicion
   */
  borraItem(){

    const posicion = this.posicionItem + 1;

    this.confirmaBorrado = this._matDialog.open(DipsConfirmDialogComponent, {
      disableClose: false
    } );

    this.confirmaBorrado.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

    this.confirmaBorrado.afterClosed().subscribe(respuesta => {
        if ( respuesta ) {

          this._factItemsServ.borraItem(posicion);
        }

        this.confirmaBorrado = null;
        this.cierraEditar();

    });
    
  }

}

