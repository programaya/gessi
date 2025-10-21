import { Component, inject, Inject, PLATFORM_ID, QueryList, ViewChildren } from '@angular/core';
import { isPlatformBrowser, NgIf, Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { distinctUntilChanged, map, Observable, startWith, Subject, Subscription, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common'; // Requerido para *ngFor

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
// import { MatNativeDateModule } from '@angular/material/core';
// import { MatDatepickerModule } from '@angular/material/datepicker';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { MatInputModule } from '@angular/material/input';
// import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';

import { RouterLink, ActivatedRoute } from '@angular/router';
// import { FileUploadModule, FileUploadValidators } from '@iplab/ngx-file-upload';
// import { NgxEditorModule, Editor, Toolbar } from 'ngx-editor';

//Datos
import { Producto, Productos } from '@dbTabla/producto.model'
import { ProductoService } from '@dbIx/producto.service'
import { SyncService } from '@dbSync/sync.service'
import { faker } from '@faker-js/faker';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { MatTabsModule } from "@angular/material/tabs";
import { ProductosFormService } from './productos.form.service';

import { TIPOS_PRODUCTOS, ConfiguracionTipo } from '../share/tipo-config' 

// Tab
import { ProductosFormGralComponent } from './form-gral/productos-form-gral.component';


@Component({
    selector: 'app-e-edit-product',
    imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    // FileUploadModule,
    // NgxEditorModule,
    // NgIf,
    // Material
    MatCardModule,
    MatTabsModule,
    //MatMenuModule,
    MatButtonModule,
    //FormsModule,
    // MatFormFieldModule,
    // MatInputModule,
    MatSelectModule,
    // MatDatepickerModule,
    // MatNativeDateModule,

    // Tab
    ProductosFormGralComponent
],
    templateUrl: './productos-form.component.html',
    styleUrl: './productos-form.component.scss'
})
export class ProductosFormComponent {

    //variables
    id: any
    dato!: Producto //= new ProductoIni();
    datoNuevo: Boolean = true
    tituloVentana: any

    @ViewChildren('tabForm') tabForms!: QueryList<any>;
    allFormsValid$!: Observable<boolean>

    datoGroup!: FormGroup
    #formService = inject(ProductosFormService)

    tipos = TIPOS_PRODUCTOS;
    tipoSeleccionado: string = '';
    configActual: ConfiguracionTipo | null = null;

    private _productoSub!: Subscription;

    private _unsubscribeAll = new Subject<void>();

    #dbService = inject(NgxIndexedDBService);

    constructor(
        // @Inject(PLATFORM_ID) private platformId: Object,
        private _route: ActivatedRoute,
        private _productoDB: ProductoService,
        // private _syncService: SyncService,
//        private _dbService: NgxIndexedDBService,
        private _formBuilder: FormBuilder,
        private _location: Location
    ) {

        this._unsubscribeAll = new Subject();

        this.inicializaForm();

 
    }

  // -----------------------------------------------------------------------------------------------------
  //* Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        // asigna valor de id
        this.id = this._route.snapshot.params['id']

       //Traer datos
        if (this.id == 'nuevo') {    //Nuevo dato
            this.datoNuevo = true
            this.tituloVentana = "Ingresando Producto"
            this.dato = new Productos()

            this.#formService.setProducto(this.dato)
            this.construyeForm();

        } else {                    //Edita dato
            this._productoDB.getProductoById(this.id)
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe((item) => {

                    console.log("ITEM TRAIDO", item)

                    if (item == undefined) {    //Nuevo dato
                        this.datoNuevo = true
                        this.tituloVentana = "Ingresando Producto"
                        this.dato = new Productos() 

                    } else {                    //Edita dato
                        this.datoNuevo = false
                        this.tituloVentana = "Editando Producto"
                        this.dato = item
                    
                    }

                    console.log("DATOS", this.dato)
                    this.#formService.setProducto(this.dato)


                    this.construyeForm();
            })
        }
 
        // Analiza Cambios en productos
        this._productoSub = this.#formService.producto$.subscribe(producto => { 

                console.log('++++ producto cambiado (vía servicio):', producto);

                // Analiza tipo
                if (producto.tipo !== this.tipoSeleccionado) {
                    this.tipoSeleccionado = producto.tipo || '';
                    const tipoConfig = this.tipos.find(t => t.nombre === this.tipoSeleccionado);
                    this.configActual = tipoConfig ? tipoConfig.plantilla : null;
                }    
            });    
    }

    ngAfterViewInit() {
        // Observar el estado de todos los formularios
        if (this.allFormsValid$) {
            this.allFormsValid$ = this.tabForms.changes.pipe(
                                    startWith(this.tabForms),
                                    map(forms => forms.toArray()),
                                    map(formComponents => formComponents.every((comp: any) => comp.form.valid))
                    );
        }
    }
  

    ngOnDestroy(): void {
        // if (isPlatformBrowser(this.platformId) && this.editor) {
        //     this.editor.destroy();
        // }

        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Metodos
  // -----------------------------------------------------------------------------------------------------

    onTipoChange(nuevoTipo: string): void {
        console.log('Tipo cambiado:', nuevoTipo);
        this.#formService.actualizarCampo("tipo", nuevoTipo);
    }

    mostrarPestana(nombre: keyof ConfiguracionTipo['pestañas']): boolean {
        return this.configActual ? this.configActual.pestañas[nombre] : false;
    }


    inicializaForm(){
        this.datoGroup = new FormGroup({
            tipo: new FormControl(),
        });
    }

    construyeForm(){

        if (this.datoGroup){
        this.datoGroup.reset();
        }

        this.datoGroup = this._formBuilder.group({
            tipo: [this.dato.tipo],
        })

    }

    private _retornaPagAnterior(){
        this._location.back();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Alta Baja y Modificacion
  // -----------------------------------------------------------------------------------------------------

    onSave() {
        if (this.allFormsValid$) {
        console.log('Guardando datos...');
        // Aquí puedes tomar los datos de cada formulario o del servicio
        }
    }

    sumaDato() {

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

    }

    borraDato() {

        //todo hacer borrado

    //     this.confirmaBorrado = this._matDialog.open(DipsConfirmDialogComponent, {
    //       disableClose: false
    //     } );

    //     this.confirmaBorrado.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

    //     this.confirmaBorrado.afterClosed().subscribe(respuesta => {
    //         if ( respuesta ) {
    //           this._archivoDatabase.borraDato(this.id);
    //           this.retornaPagAnterior();
    //         }

    //         this.confirmaBorrado = null;

    //     });

    }

    salvaDato() {
    //     let datos = this.datoGroup.getRawValue();

    //     datos = this._syncService.preparaParaSync(datos);

    //     this.#dbService.update('productos', datos).subscribe({
    //         next: (key) => {
    //             //todo poner un alerta avisando de que esta guardado
    //             console.log('Salvado:', key);

    //             this._syncService.notificarCambio()  //Notificacion de cambio para iniciar syncronizacion

    //             this._retornaPagAnterior() // volver a pagina anterior
    //         },
    //         error: (event: Event) => {
    //             //todo poner una alerta de error
    //             const request = event.target as IDBRequest;
    //             if (request.error?.name === 'ConstraintError') {
    //                 console.error('Clave duplicada');
    //             } else {
    //                 console.error('Otro error de IndexedDB:', request.error);
    //             }
    //         }
    //     });
    }

}