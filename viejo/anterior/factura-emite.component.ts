
// import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
// import { RouterLink } from '@angular/router';
// import { NgIf } from '@angular/common';

// import { Component, inject, Inject, PLATFORM_ID } from '@angular/core';
// import { isPlatformBrowser, NgIf, Location } from '@angular/common';
// import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { Subject, takeUntil } from 'rxjs';


// // Material
// import { MatButtonModule } from '@angular/material/button';
// import { MatCardModule } from '@angular/material/card';
// import { MatNativeDateModule } from '@angular/material/core';
// import { MatDatepickerModule } from '@angular/material/datepicker';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { MatInputModule } from '@angular/material/input';
// import { MatMenuModule } from '@angular/material/menu';
// <<<<<<< HEAD
// import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
// import { MatTableDataSource, MatTableModule } from '@angular/material/table';
// import { MatSortModule, MatSort } from '@angular/material/sort'
// import { MatCheckboxModule } from '@angular/material/checkbox';
// import { MatTooltipModule } from '@angular/material/tooltip';
// import { MatIcon } from '@angular/material/icon';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'
// import { MatFormFieldModule } from '@angular/material/form-field';
// =======
// import { MatSelectModule } from '@angular/material/select';
// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20

// import { RouterLink, ActivatedRoute } from '@angular/router';
// import { FileUploadModule, FileUploadValidators } from '@iplab/ngx-file-upload';
// import { NgxEditorModule, Editor, Toolbar } from 'ngx-editor';

// //Datos
// import { Producto, ProductoIni } from '@dbTabla/producto.model'
// import { ProductoService } from '@dbIx/producto.service'
// import { SyncService } from '@dbSync/sync.service'
// import { faker } from '@faker-js/faker';
// import { NgxIndexedDBService } from 'ngx-indexed-db';
// <<<<<<< HEAD
// import { CloudFunctionsService } from '../../../common/service/cloudFunctions/cloudFunctions.service';
// import { Subject } from 'rxjs';
// import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
// import { factItems } from '../../services/factura.model';
// import { DipsDialog } from '../../../common/dialogo/dips-dialog.component';
// import { MatDialogRef } from '@angular/material/dialog';


// =======
// import { MatIcon } from '@angular/material/icon';
// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20

// @Component({
//     selector: 'app-fac-emite',
//     imports: [
//         RouterLink, 
//         ReactiveFormsModule, 
//         FileUploadModule, 
//         NgxEditorModule, 
//         NgIf,
        
//         // Material
//         MatCardModule, 
//         MatMenuModule, 
//         MatButtonModule, 
// <<<<<<< HEAD
//         MatTableModule, 
//         MatPaginatorModule, 
//         MatSortModule,
//         MatCheckboxModule, 
//         MatTooltipModule,
//         MatProgressSpinnerModule,
//         MatIcon,
//         MatSort,
//         ReactiveFormsModule, 
//         FormsModule, 
//         MatFormFieldModule
 
// =======
//         FormsModule, 
//         MatFormFieldModule, 
//         MatInputModule, 
//         MatSelectModule, 
//         MatDatepickerModule, 
//         MatNativeDateModule, 
//         MatIcon

// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20
//     ],
//     templateUrl: './factura-emite.component.html',
//     styleUrl: './factura-emite.component.scss'
// })
// export class FacturacionComponent {

//     //variables
//     id: any
//     dato!: Producto //= new ProductoIni();
//     datoNuevo: Boolean = true
//     tituloVentana: any

//     datoGroup!: FormGroup

//     private _unsubscribeAll: Subject<any>;

// <<<<<<< HEAD
//     // Elementos para usar con enter y posicionamiento de campo
//     // @ViewChild("cmpCodigo", {static: true}) cmpCodigo: ElementRef;
//     // @ViewChild("cmpCantidad", {static: true}) cmpCantidad: ElementRef;
//     // @ViewChild("cmpUnitario", {static: true}) cmpUnitario: ElementRef;

//     private _unsubscribeAll: Subject<any>;

//     // Variables Globales
//     cargandoDatos = true
// =======
// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20
//     #dbService = inject(NgxIndexedDBService);
    
//     productoForm!: FormGroup

//     items: factItems;

//     // flagLectorBarra: boolean; // activa y desactiva el scanner
//     // flagScanner: boolean;   // el aparato no esta presente
//     // flagServicio: boolean;
//     // flagSeleccionPrecio: boolean = false;
//     // posicionItem: number = -1;
//     // edicion: boolean = false;
  
//     // confirmaBorrado: MatDialogRef<DipsDialog>;
  


// <<<<<<< HEAD
//     displayedColumns: string[] = [
//         //'select', 
// //        'productId', 
//         'nombre', 
// //        'descripcion', 
//         'sku', 
//         // 'stockQuantity', 
//         // 'date', 
//         'precio', 
//         // 'revenue', 
//         // 'rating', 
//         'action'
//     ];

//   dataSource = new MatTableDataSource<Producto>();

// //  @ViewChild(MatPaginator) paginator!: MatPaginator;
//   @ViewChild(MatSort) sort!: MatSort;

//     constructor(
//         public themeService: CustomizerSettingsService,
//         private _formBuilder: FormBuilder,
//         private dbService: ProductoService,
//     //    private _syncService: SyncService,
//         private _cloud: CloudFunctionsService

//     ) {

//         // Configuracion por defecto
//         this.items = new factItems();
//         this._unsubscribeAll = new Subject<undefined>();
       
// =======
//     constructor(
//         @Inject(PLATFORM_ID) private platformId: Object,
//         private _route: ActivatedRoute,
//         private _productoDB: ProductoService,
//         private _syncService: SyncService,
// //        private _dbService: NgxIndexedDBService,
//         private _formBuilder: FormBuilder,
//         private _location: Location
//     ) {

//         this._unsubscribeAll = new Subject();
// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20
//     }

//     // Select Value
//     productTypeSelected = 'option1';
//     brandTypeSelected = 'option1';
//     categorySelected = 'option1';
//     vendorSelected = 'option1';
//     collectionSelected = 'option1';

//     // Text Editor
//     editor!: Editor | null;  // Make it nullable
//     toolbar: Toolbar = [
//         ['bold', 'italic'],
//         ['underline', 'strike'],
//         ['code', 'blockquote'],
//         ['ordered_list', 'bullet_list'],
//         [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
//         ['link', 'image'],
//         ['text_color', 'background_color'],
//         ['align_left', 'align_center', 'align_right', 'align_justify'],
//     ];

//   // -----------------------------------------------------------------------------------------------------
//   //* Ciclo de Vida
//   // -----------------------------------------------------------------------------------------------------

//     ngOnInit(): void {
// <<<<<<< HEAD
// //        this.cargandoDatos = true

//         this.inicializaForm();
//     }

//     ngOnDestroy(): void {
//         // Unsubscribe from all subscriptions
//         this._unsubscribeAll.next(undefined);
//         this._unsubscribeAll.complete();
//     }

//     inicializaForm(){
//         this.items = new factItems();
    
//         this.productoForm = this._formBuilder.group({
//           codigo: ["", {updateOn:'blur'}],
//           cantidad: [""],
//           unitario: [""]
//         });


    

//         // this.flagLectorBarra = this._factItemsServ.parametros.facBarra // inicializa parametros lector de barra
//         // this.flagScanner = this._factItemsServ.parametros.facBarra 
//         // this.flagServicio = false;
//         // this.resetCampos();
//         // this.pantallaParametros() // pantalla segun parametros
    
//     }

//     // -----------------------------------------------------------------------------------------------------
//     // @ funciones de Ingreso
//     // -----------------------------------------------------------------------------------------------------

// =======

//         // asigna valor de id
//         this.id = this._route.snapshot.params['id']

//         console.log("ingreso form", this.id)

//         if (isPlatformBrowser(this.platformId)) {
//             // Initialize the editor only in the browser
//             this.editor = new Editor();
//         }

//         this.inicializaForm();

//         //Traer datos
//         this._productoDB.getProductoById(this.id)
//             .pipe(takeUntil(this._unsubscribeAll))
//             .subscribe((item) => {

//                 if (item == undefined) {    //Nuevo dato
//                     this.datoNuevo = true
//                     this.tituloVentana = "Ingresando Producto"
//                     this.dato = new ProductoIni() 

//                 } else {                    //Edita dato
//                     this.datoNuevo = false
//                     this.tituloVentana = "Editando Producto"
//                     this.dato = item
                   
//                 }

//                 console.log("DATOS", this.dato)

//                 this.construyeForm();
//         })


//     }

//     ngOnDestroy(): void {
//         if (isPlatformBrowser(this.platformId) && this.editor) {
//             this.editor.destroy();
//         }

//         // Unsubscribe from all subscriptions
//         // this._unsubscribeAll.next();
//         // this._unsubscribeAll.complete();
//     }

//   // -----------------------------------------------------------------------------------------------------
//   //* Metodos
//   // -----------------------------------------------------------------------------------------------------

//     inicializaForm(){
//         this.datoGroup = new FormGroup({
//             id: new FormControl(),
//             nombre: new FormControl(),
//             descripcion: new FormControl(),
//             sku: new FormControl(),
//             precio: new FormControl(),
//             categoria: new FormControl(),
//             imagenUrl: new FormControl(), 
//         });

//     }

//     construyeForm(){

//         if (this.datoGroup){
//         this.datoGroup.reset();
//         }

//         this.datoGroup = this._formBuilder.group({
//             id: [this.dato.id],
//             nombre: [this.dato.nombre],
//             descripcion: [this.dato.descripcion],
//             sku: [this.dato.sku],
//             precio: [this.dato.precio],
//             categoria: [this.dato.categoria],
//             imagenUrl: [this.dato.imagenUrl], 
//         })

//     }

//     private _retornaPagAnterior(){
//         this._location.back();
//     }

//   // -----------------------------------------------------------------------------------------------------
//   //* Alta Baja y Modificacion
//   // -----------------------------------------------------------------------------------------------------

//     sumaDato() {

//         let datos = this.datoGroup.getRawValue();

//         datos = this._syncService.preparaParaSync(datos);

//         //! PROVISORIO
// //        datos.sku = this._syncService.generaId()

//         console.log("DATOS A INGRESAR", datos)

//         this.#dbService.add('productos', datos).subscribe({
//             next: (key) => {
//                 //todo poner un alerta avisando de que esta guardado
//                 //todo tal vez que el alerta lo haga el de sincronozacion
//                 console.log('Guardado:', key);

//                 this._syncService.notificarCambio()  //Notificacion de cambio para iniciar syncronizacion

//                 this._retornaPagAnterior() // volver a pagina anterior
//             },
//             error: (event: Event) => {
//                 //todo poner una alerta de error
//                 const request = event.target as IDBRequest;
//                 if (request.error?.name === 'ConstraintError') {
//                     console.error('Clave duplicada');
//                 } else {
//                     console.error('Otro error de IndexedDB:', request.error);
//                 }
//             }
//         });

//     }

//     borraDato() {

//         //todo hacer borrado

//     //     this.confirmaBorrado = this._matDialog.open(DipsConfirmDialogComponent, {
//     //       disableClose: false
//     //     } );

//     //     this.confirmaBorrado.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

//     //     this.confirmaBorrado.afterClosed().subscribe(respuesta => {
//     //         if ( respuesta ) {
//     //           this._archivoDatabase.borraDato(this.id);
//     //           this.retornaPagAnterior();
//     //         }

//     //         this.confirmaBorrado = null;

//     //     });
// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20

//     }

// <<<<<<< HEAD
//       // -----------------------------------------------------------------------------------------------------
//   // @ funciones Acciones a realizar
//   // -----------------------------------------------------------------------------------------------------

//   /**
//    * procesaItem
//    * una vez ingresado los datos decide si los datos ingresados
//    * generaran un nuevo renglon en el listado o modificara uno
//    * existente. 
//    * Luego cerrara la modificacion para esperar una nueva accion
//    */
//   private procesaItem(){

//     // const duplicado = this.posicionItem >= 0? true: false;
//     // const haceDuplicacion = (duplicado && this._factItemsServ.parametros.facItemDuplica)? true: false;

//     // if (!duplicado || haceDuplicacion) { // es nuevo o hace dupicacion
//     //   this._factItemsServ.agregaItem(this.items, this.productoForm.get('cantidad').value, this.productoForm.get('unitario').value);

//     // } else {
//     //     this._factItemsServ.modificaItem(this.posicionItem, this.productoForm.get('cantidad').value, this.productoForm.get('unitario').value, this.edicion);        
//     // }

//     // // terminar
//     // if (this.edicion) {
//     //   this.cierraEditar();      
//     // }
//     // this.resetCampos();
//     // this.cmpCodigo.nativeElement.focus();

//   }

//   /**
//    * resetCampos
//    * prepara los campos de edicion para una nueva accion
//    */
//   resetCampos(){
//     // this.productoForm.controls['codigo'].setValue('');
//     // this.productoForm.controls['cantidad'].setValue('');    
//     // this.productoForm.controls['unitario'].setValue('');

//     // this.flagServicio = false;
//     // this.edicion = false;
//     // this.posicionItem = -1;
//     // this.items = new factItems;
//     // this._factItemsServ.setSeleccionPrecio("")

//   }

//   /**
//    * onEnter
//    * @param campo 
//    * @param event 
//    * Acciones a realizar cuando se pulsa enter
//    */
//   onEnter(campo: any, event: any){

//     // event.stopPropagation();
//     // this.pantallaParametros();

//     // // INGRESO
//     // if (!this.edicion) {

//     //   switch (campo) {
//     //     case 'codigo':
//     //       if (this.flagLectorBarra){  // lector de barras
//     //         this.cmpCodigo.nativeElement.blur();
//     //       } else {
//     //         this.cmpCantidad.nativeElement.focus();

//     //       }
//     //       break;

//     //     case 'cantidad':
//     //       if (this.flagServicio) { // es un servicio
//     //         this.cmpUnitario.nativeElement.focus();

//     //       } else {  // es un producto
//     //         this.procesaItem()
//     //       }
//     //       break;

//     //     case 'unitario':
//     //       this.procesaItem();

//     //       break;

//     //   }

//     // // EDICION
//     // } else {

//     //   switch (campo) {
//     //     case 'codigo':
//     //       break;

//     //     case 'cantidad':
//     //       if (this.flagServicio) { // es un servicio
//     //         this.cmpUnitario.nativeElement.focus();

//     //       } else {  // es un producto
//     //         this.procesaItem()
//     //       }
//     //       break;

//     //     case 'unitario':
//     //       this.procesaItem();

//     //       break;

//     //   }

//     // }
// =======
//     salvaDato() {
//         let datos = this.datoGroup.getRawValue();

//         datos = this._syncService.preparaParaSync(datos);

//         this.#dbService.update('productos', datos).subscribe({
//             next: (key) => {
//                 //todo poner un alerta avisando de que esta guardado
//                 console.log('Salvado:', key);
// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20

//                 this._syncService.notificarCambio()  //Notificacion de cambio para iniciar syncronizacion

// <<<<<<< HEAD
//   }

//   /**
//    * pantallaParametros
//    * segun las opciones en que se encuentre la accion y segun
//    * los parametros fijados en el sistema prepara la disponibilidad
//    * de los campos
//    * 
//    */
//   pantallaParametros(){

//     // // INGRESO
//     // if (!this.edicion) {
//     //   // - Codigo
//     //   this.productoForm.controls['codigo'].enable();
//     //   this.cmpCodigo.nativeElement.focus();  // Si no se edita se pone en codigo para ingresar

//     //   // - Cantidad
//     //   if (this.flagLectorBarra) { //con scanner
//     //     this.productoForm.controls['cantidad'].disable();

//     //   } else {  // sin scanner
//     //     this.productoForm.controls['cantidad'].enable();

//     //   }

//     //   // - Unitario
//     //   if (!this.flagServicio) {  // es Producto
//     //     this.productoForm.controls['unitario'].disable();

//     //   } else {  // es servicio
//     //     this.productoForm.controls['unitario'].enable();
//     //     this.cmpUnitario.nativeElement.focus(); 


//     //   }

//     // // EDICION  
//     // } else {

//     //   // - Codigo
//     //   this.productoForm.controls['codigo'].disable();

//     //   // - Cantidad
//     //   this.productoForm.controls['cantidad'].enable();
//     //   this.cmpCantidad.nativeElement.focus();   // se ubica en la cantidad cuando edita

//     //   // - Unitario
//     //   if (this.flagServicio) { // es servicio
//     //     this.productoForm.controls['unitario'].enable();

//     //   } else {  // es un producto

//     //     if (this._factItemsServ.parametros.facModificaUnitario){ // se puede modificar
//     //       this.productoForm.controls['unitario'].enable();
//     //     } else {
//     //       this.productoForm.controls['unitario'].disable();
//     //     }  
    
//     //   }
//     // }

//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ funciones durante la Edicion
//   // -----------------------------------------------------------------------------------------------------

//   /**
//    * toggleBarra
//    * @param event
//    * activa y desactiva el scanner del lector de barras 
//    */
// //   toggleBarra(event){
// //     // event.stopPropagation();

// //     // this.flagLectorBarra = !this.flagLectorBarra;
// //     // this.cmpCodigo.nativeElement.focus();
// //   }

//   /**
//    * cierraEditar
//    * cierra la edicion sin modificar ningun renglon
//    */
//   cierraEditar(){

//     // this._factItemsServ.setEditaItem(0);
//     // this.edicion = false;
    
//   }

//   /** borraItem
//    * elimina el item seleccionado en la edicion
//    */
//   borraItem(){

//     // const posicion = this.posicionItem + 1;

//     // this.confirmaBorrado = this._matDialog.open(DipsConfirmDialogComponent, {
//     //   disableClose: false
//     // } );

//     // this.confirmaBorrado.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

//     // this.confirmaBorrado.afterClosed().subscribe(respuesta => {
//     //     if ( respuesta ) {

//     //       this._factItemsServ.borraItem(posicion);
//     //     }

//     //     this.confirmaBorrado = null;
//     //     this.cierraEditar();

//     // });
    
//   }
// =======
//                 this._retornaPagAnterior() // volver a pagina anterior
//             },
//             error: (event: Event) => {
//                 //todo poner una alerta de error
//                 const request = event.target as IDBRequest;
//                 if (request.error?.name === 'ConstraintError') {
//                     console.error('Clave duplicada');
//                 } else {
//                     console.error('Otro error de IndexedDB:', request.error);
//                 }
//             }
//         });
//     }
// >>>>>>> e1d6e30ce954aa693160f04f635c0290e9912f20

// }