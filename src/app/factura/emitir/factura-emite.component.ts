import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort'
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
import { MatFormFieldModule } from '@angular/material/form-field';

import { SelectionModel } from '@angular/cdk/collections';
import { CustomizerSettingsService } from '@tema/customizer-settings.service'

//Datos
import { Producto } from '@dbTabla/producto.model'
import { ProductoService } from '@dbIx/producto.service'


//? prueba
import { faker } from '@faker-js/faker';
import { SyncService } from '../../DBase/sync/sync.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { CloudFunctionsService } from '../../common/service/cloudFunctions/cloudFunctions.service';
import { Subject } from 'rxjs';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { factItems } from '../services/factura.model';
import { DipsDialog } from '../../common/dialogo/dips-dialog.component';
import { MatDialogRef } from '@angular/material/dialog';



@Component({
    selector: 'app-factura',
    imports: [
        RouterLink,
//        NgIf,
        
        // Material
        MatCardModule, 
        MatMenuModule, 
        MatButtonModule, 
        MatTableModule, 
        MatPaginatorModule, 
        MatSortModule,
        MatCheckboxModule, 
        MatTooltipModule,
        MatProgressSpinnerModule,
        MatIcon,
        MatSort,
        ReactiveFormsModule, 
        FormsModule, 
        MatFormFieldModule
 
    ],
    templateUrl: './factura-emite.component.html',
    styleUrl: './factura-emite.component.scss'

})
export class FacturacionComponent implements OnInit {

    // Elementos para usar con enter y posicionamiento de campo
    // @ViewChild("cmpCodigo", {static: true}) cmpCodigo: ElementRef;
    // @ViewChild("cmpCantidad", {static: true}) cmpCantidad: ElementRef;
    // @ViewChild("cmpUnitario", {static: true}) cmpUnitario: ElementRef;

    private _unsubscribeAll: Subject<any>;

    // Variables Globales
    cargandoDatos = true
    #dbService = inject(NgxIndexedDBService);
    
    productoForm!: FormGroup

    items: factItems;

    // flagLectorBarra: boolean; // activa y desactiva el scanner
    // flagScanner: boolean;   // el aparato no esta presente
    // flagServicio: boolean;
    // flagSeleccionPrecio: boolean = false;
    // posicionItem: number = -1;
    // edicion: boolean = false;
  
    // confirmaBorrado: MatDialogRef<DipsDialog>;
  


    displayedColumns: string[] = [
        //'select', 
//        'productId', 
        'nombre', 
//        'descripcion', 
        'sku', 
        // 'stockQuantity', 
        // 'date', 
        'precio', 
        // 'revenue', 
        // 'rating', 
        'action'
    ];

  dataSource = new MatTableDataSource<Producto>();

//  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

    constructor(
        public themeService: CustomizerSettingsService,
        private _formBuilder: FormBuilder,
        private dbService: ProductoService,
    //    private _syncService: SyncService,
        private _cloud: CloudFunctionsService

    ) {

        // Configuracion por defecto
        this.items = new factItems();
        this._unsubscribeAll = new Subject<undefined>();
       
    }

    ngOnInit(): void {
//        this.cargandoDatos = true

        this.inicializaForm();
    }

    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(undefined);
        this._unsubscribeAll.complete();
    }

    inicializaForm(){
        this.items = new factItems();
    
        this.productoForm = this._formBuilder.group({
          codigo: ["", {updateOn:'blur'}],
          cantidad: [""],
          unitario: [""]
        });


    

        // this.flagLectorBarra = this._factItemsServ.parametros.facBarra // inicializa parametros lector de barra
        // this.flagScanner = this._factItemsServ.parametros.facBarra 
        // this.flagServicio = false;
        // this.resetCampos();
        // this.pantallaParametros() // pantalla segun parametros
    
    }

    // -----------------------------------------------------------------------------------------------------
    // @ funciones de Ingreso
    // -----------------------------------------------------------------------------------------------------


    // Search Filter
    applyFilter(event: Event) {
        const filterValue = (event.target as HTMLInputElement).value;
        this.dataSource.filter = filterValue.trim().toLowerCase();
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

    // const duplicado = this.posicionItem >= 0? true: false;
    // const haceDuplicacion = (duplicado && this._factItemsServ.parametros.facItemDuplica)? true: false;

    // if (!duplicado || haceDuplicacion) { // es nuevo o hace dupicacion
    //   this._factItemsServ.agregaItem(this.items, this.productoForm.get('cantidad').value, this.productoForm.get('unitario').value);

    // } else {
    //     this._factItemsServ.modificaItem(this.posicionItem, this.productoForm.get('cantidad').value, this.productoForm.get('unitario').value, this.edicion);        
    // }

    // // terminar
    // if (this.edicion) {
    //   this.cierraEditar();      
    // }
    // this.resetCampos();
    // this.cmpCodigo.nativeElement.focus();

  }

  /**
   * resetCampos
   * prepara los campos de edicion para una nueva accion
   */
  resetCampos(){
    // this.productoForm.controls['codigo'].setValue('');
    // this.productoForm.controls['cantidad'].setValue('');    
    // this.productoForm.controls['unitario'].setValue('');

    // this.flagServicio = false;
    // this.edicion = false;
    // this.posicionItem = -1;
    // this.items = new factItems;
    // this._factItemsServ.setSeleccionPrecio("")

  }

  /**
   * onEnter
   * @param campo 
   * @param event 
   * Acciones a realizar cuando se pulsa enter
   */
  onEnter(campo: any, event: any){

    // event.stopPropagation();
    // this.pantallaParametros();

    // // INGRESO
    // if (!this.edicion) {

    //   switch (campo) {
    //     case 'codigo':
    //       if (this.flagLectorBarra){  // lector de barras
    //         this.cmpCodigo.nativeElement.blur();
    //       } else {
    //         this.cmpCantidad.nativeElement.focus();

    //       }
    //       break;

    //     case 'cantidad':
    //       if (this.flagServicio) { // es un servicio
    //         this.cmpUnitario.nativeElement.focus();

    //       } else {  // es un producto
    //         this.procesaItem()
    //       }
    //       break;

    //     case 'unitario':
    //       this.procesaItem();

    //       break;

    //   }

    // // EDICION
    // } else {

    //   switch (campo) {
    //     case 'codigo':
    //       break;

    //     case 'cantidad':
    //       if (this.flagServicio) { // es un servicio
    //         this.cmpUnitario.nativeElement.focus();

    //       } else {  // es un producto
    //         this.procesaItem()
    //       }
    //       break;

    //     case 'unitario':
    //       this.procesaItem();

    //       break;

    //   }

    // }


  }

  /**
   * pantallaParametros
   * segun las opciones en que se encuentre la accion y segun
   * los parametros fijados en el sistema prepara la disponibilidad
   * de los campos
   * 
   */
  pantallaParametros(){

    // // INGRESO
    // if (!this.edicion) {
    //   // - Codigo
    //   this.productoForm.controls['codigo'].enable();
    //   this.cmpCodigo.nativeElement.focus();  // Si no se edita se pone en codigo para ingresar

    //   // - Cantidad
    //   if (this.flagLectorBarra) { //con scanner
    //     this.productoForm.controls['cantidad'].disable();

    //   } else {  // sin scanner
    //     this.productoForm.controls['cantidad'].enable();

    //   }

    //   // - Unitario
    //   if (!this.flagServicio) {  // es Producto
    //     this.productoForm.controls['unitario'].disable();

    //   } else {  // es servicio
    //     this.productoForm.controls['unitario'].enable();
    //     this.cmpUnitario.nativeElement.focus(); 


    //   }

    // // EDICION  
    // } else {

    //   // - Codigo
    //   this.productoForm.controls['codigo'].disable();

    //   // - Cantidad
    //   this.productoForm.controls['cantidad'].enable();
    //   this.cmpCantidad.nativeElement.focus();   // se ubica en la cantidad cuando edita

    //   // - Unitario
    //   if (this.flagServicio) { // es servicio
    //     this.productoForm.controls['unitario'].enable();

    //   } else {  // es un producto

    //     if (this._factItemsServ.parametros.facModificaUnitario){ // se puede modificar
    //       this.productoForm.controls['unitario'].enable();
    //     } else {
    //       this.productoForm.controls['unitario'].disable();
    //     }  
    
    //   }
    // }

  }

  // -----------------------------------------------------------------------------------------------------
  // @ funciones durante la Edicion
  // -----------------------------------------------------------------------------------------------------

  /**
   * toggleBarra
   * @param event
   * activa y desactiva el scanner del lector de barras 
   */
//   toggleBarra(event){
//     // event.stopPropagation();

//     // this.flagLectorBarra = !this.flagLectorBarra;
//     // this.cmpCodigo.nativeElement.focus();
//   }

  /**
   * cierraEditar
   * cierra la edicion sin modificar ningun renglon
   */
  cierraEditar(){

    // this._factItemsServ.setEditaItem(0);
    // this.edicion = false;
    
  }

  /** borraItem
   * elimina el item seleccionado en la edicion
   */
  borraItem(){

    // const posicion = this.posicionItem + 1;

    // this.confirmaBorrado = this._matDialog.open(DipsConfirmDialogComponent, {
    //   disableClose: false
    // } );

    // this.confirmaBorrado.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

    // this.confirmaBorrado.afterClosed().subscribe(respuesta => {
    //     if ( respuesta ) {

    //       this._factItemsServ.borraItem(posicion);
    //     }

    //     this.confirmaBorrado = null;
    //     this.cierraEditar();

    // });
    
  }

}
