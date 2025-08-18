import { Component, inject, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, NgIf, Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';

import { RouterLink, ActivatedRoute } from '@angular/router';
import { FileUploadModule, FileUploadValidators } from '@iplab/ngx-file-upload';
import { NgxEditorModule, Editor, Toolbar } from 'ngx-editor';

//Datos
import { Producto, ProductoIni } from '@dbTabla/producto.model'
import { ProductoService } from '@dbIx/producto.service'
import { SyncService } from '@dbSync/sync.service'
import { faker } from '@faker-js/faker';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'app-fac-emite',
    imports: [
        RouterLink, 
        ReactiveFormsModule, 
        FileUploadModule, 
        NgxEditorModule, 
        NgIf,
        
        // Material
        MatCardModule, 
        MatMenuModule, 
        MatButtonModule, 
        FormsModule, 
        MatFormFieldModule, 
        MatInputModule, 
        MatSelectModule, 
        MatDatepickerModule, 
        MatNativeDateModule, 
        MatIcon

    ],
    templateUrl: './factura-emite.component.html',
    styleUrl: './factura-emite.component.scss'
})
export class FacturacionComponent {

    //variables
    id: any
    dato!: Producto //= new ProductoIni();
    datoNuevo: Boolean = true
    tituloVentana: any

    datoGroup!: FormGroup

    private _unsubscribeAll: Subject<any>;

    #dbService = inject(NgxIndexedDBService);

    constructor(
        @Inject(PLATFORM_ID) private platformId: Object,
        private _route: ActivatedRoute,
        private _productoDB: ProductoService,
        private _syncService: SyncService,
//        private _dbService: NgxIndexedDBService,
        private _formBuilder: FormBuilder,
        private _location: Location
    ) {

        this._unsubscribeAll = new Subject();
    }

    // Select Value
    productTypeSelected = 'option1';
    brandTypeSelected = 'option1';
    categorySelected = 'option1';
    vendorSelected = 'option1';
    collectionSelected = 'option1';

    // Text Editor
    editor!: Editor | null;  // Make it nullable
    toolbar: Toolbar = [
        ['bold', 'italic'],
        ['underline', 'strike'],
        ['code', 'blockquote'],
        ['ordered_list', 'bullet_list'],
        [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
        ['link', 'image'],
        ['text_color', 'background_color'],
        ['align_left', 'align_center', 'align_right', 'align_justify'],
    ];

  // -----------------------------------------------------------------------------------------------------
  //* Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        // asigna valor de id
        this.id = this._route.snapshot.params['id']

        console.log("ingreso form", this.id)

        if (isPlatformBrowser(this.platformId)) {
            // Initialize the editor only in the browser
            this.editor = new Editor();
        }

        this.inicializaForm();

        //Traer datos
        this._productoDB.getProductoById(this.id)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((item) => {

                if (item == undefined) {    //Nuevo dato
                    this.datoNuevo = true
                    this.tituloVentana = "Ingresando Producto"
                    this.dato = new ProductoIni() 

                } else {                    //Edita dato
                    this.datoNuevo = false
                    this.tituloVentana = "Editando Producto"
                    this.dato = item
                   
                }

                console.log("DATOS", this.dato)

                this.construyeForm();
        })


    }

    ngOnDestroy(): void {
        if (isPlatformBrowser(this.platformId) && this.editor) {
            this.editor.destroy();
        }

        // Unsubscribe from all subscriptions
        // this._unsubscribeAll.next();
        // this._unsubscribeAll.complete();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Metodos
  // -----------------------------------------------------------------------------------------------------

    inicializaForm(){
        this.datoGroup = new FormGroup({
            id: new FormControl(),
            nombre: new FormControl(),
            descripcion: new FormControl(),
            sku: new FormControl(),
            precio: new FormControl(),
            categoria: new FormControl(),
            imagenUrl: new FormControl(), 
        });

    }

    construyeForm(){

        if (this.datoGroup){
        this.datoGroup.reset();
        }

        this.datoGroup = this._formBuilder.group({
            id: [this.dato.id],
            nombre: [this.dato.nombre],
            descripcion: [this.dato.descripcion],
            sku: [this.dato.sku],
            precio: [this.dato.precio],
            categoria: [this.dato.categoria],
            imagenUrl: [this.dato.imagenUrl], 
        })

    }

    private _retornaPagAnterior(){
        this._location.back();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Alta Baja y Modificacion
  // -----------------------------------------------------------------------------------------------------

    sumaDato() {

        let datos = this.datoGroup.getRawValue();

        datos = this._syncService.preparaParaSync(datos);

        //! PROVISORIO
//        datos.sku = this._syncService.generaId()

        console.log("DATOS A INGRESAR", datos)

        this.#dbService.add('productos', datos).subscribe({
            next: (key) => {
                //todo poner un alerta avisando de que esta guardado
                //todo tal vez que el alerta lo haga el de sincronozacion
                console.log('Guardado:', key);

                this._syncService.notificarCambio()  //Notificacion de cambio para iniciar syncronizacion

                this._retornaPagAnterior() // volver a pagina anterior
            },
            error: (event: Event) => {
                //todo poner una alerta de error
                const request = event.target as IDBRequest;
                if (request.error?.name === 'ConstraintError') {
                    console.error('Clave duplicada');
                } else {
                    console.error('Otro error de IndexedDB:', request.error);
                }
            }
        });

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
        let datos = this.datoGroup.getRawValue();

        datos = this._syncService.preparaParaSync(datos);

        this.#dbService.update('productos', datos).subscribe({
            next: (key) => {
                //todo poner un alerta avisando de que esta guardado
                console.log('Salvado:', key);

                this._syncService.notificarCambio()  //Notificacion de cambio para iniciar syncronizacion

                this._retornaPagAnterior() // volver a pagina anterior
            },
            error: (event: Event) => {
                //todo poner una alerta de error
                const request = event.target as IDBRequest;
                if (request.error?.name === 'ConstraintError') {
                    console.error('Clave duplicada');
                } else {
                    console.error('Otro error de IndexedDB:', request.error);
                }
            }
        });
    }

}