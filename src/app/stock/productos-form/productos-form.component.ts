import { Component, inject, Inject, OnDestroy, OnInit, PLATFORM_ID, QueryList, ViewChildren } from '@angular/core';
import { isPlatformBrowser, NgIf, Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms'; // Importa AbstractControl
import { combineLatest, distinctUntilChanged, map, Observable, startWith, Subject, Subscription, takeUntil } from 'rxjs';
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

import { TIPOS_PRODUCTOS } from '../share/tipo/tipo-producto';
import { DatosTipoProducto, PlantillaTipo } from '../share/tipo/tipo-stock.modelo';

//import { ConfiguracionTipo } from './tipo-config'; //ConfiguracionTipo } from '../share/tipo-config'
//import { PlantillaTipoProducto } from '../share/tipo-config';

// Tab
import { ProductosFormGralComponent } from './form-gral/productos-form-gral.component';
import { TipoService } from '../share/tipo/tipo-stock-service';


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
export class ProductosFormComponent implements OnInit, OnDestroy {

    //variables
    id: any
    dato!: Producto //= new ProductoIni();
    datoNuevo: Boolean = true
    tituloVentana: any

    // Manejo de Form en tabs
    // @ViewChildren('tabForm') tabForms!: QueryList<any>;
    // allFormsValid$!: Observable<boolean>
    datoGroup!: FormGroup

    // Servicio de Producto
    #formService = inject(ProductosFormService)
    #tipoService = inject(TipoService)

    private _productoSub!: Subscription;
    private _formValidSubscription: Subscription | undefined; // Nuevo: Para manejar la suscripción al estado del form padre

    // Tipos de Productos
    tipos = TIPOS_PRODUCTOS;
    tipoSeleccionado: string = '';
    tipoPlantilla: PlantillaTipo | null = null;
    tipoDato: DatosTipoProducto | null = null;

    //configActual: ConfiguracionTipo | null = null;

    private _botonSub!: Subscription; // Para suscribirnos al estado del botón
    private _unsubscribeAll = new Subject<void>();

    botonGuardarHabilitado$!: Observable<boolean>;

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

        // Asignar el observable del servicio
        this.botonGuardarHabilitado$ = this.#formService.botonGuardarHabilitado$;

        // Suscribirse al observable del botón si es necesario para otros fines
        this._botonSub = this.botonGuardarHabilitado$
                        .pipe(distinctUntilChanged())
                        .subscribe(habilitado => {
                            console.log('Estado del botón Guardar:', habilitado);
                        });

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
        this._productoSub = this.#formService.producto$
                                .pipe(takeUntil(this._unsubscribeAll))
                                .subscribe(producto => {

                // Si el tipo ha cambiado
                if (producto.tipo !== this.tipoSeleccionado) {
                    this.tipoSeleccionado = producto.tipo || '';
                    const tipoConfig = this.tipos.find(t => t.id === this.tipoSeleccionado);
                    this.tipoPlantilla = tipoConfig ? tipoConfig.plantilla : null;

                    // Salva Datos
                    this.tipoDato = tipoConfig ? tipoConfig.datos : null;
                    if (this.tipoDato) {
                        const tipoDato = this.#tipoService.getDatosNumero(this.tipoDato)
                        this.#formService.actualizarCampo("tipoDatos", tipoDato);
                    }

                    //this.#tipoService.aplicarConfiguracion(this.datoGroup, this.tipoPlantilla);
                    console.log("PLANTILLA", this.tipoPlantilla)
                    console.log("DATO", this.tipoDato)
                }
            });

    }

    ngAfterViewInit() {

        // // Crear el observable allFormsValid$ después de que las vistas hijas estén inicializadas
        // if (this.tabForms) {
        //     this.allFormsValid$ = this.tabForms.changes.pipe(
        //             startWith(this.tabForms), // Emite la lista inicial
        //             map(forms => forms.toArray()),
        //             map(formComponents => formComponents.every((comp: any) => comp.form?.valid))
        //         );

        //     // Ahora que allFormsValid$ está definido, combineLatest puede usarlo
        //     // Actualizamos el observable del botón para que use el valor real de allFormsValid$
        //     this.botonGuardarHabilitado$ = combineLatest([
        //             this.#formService.hayCambios$,
        //             this.allFormsValid$ // Ya no es null
        //         ]).pipe(takeUntil(this._unsubscribeAll)).pipe(
        //             map(([hayCambios, formulariosValidos]) => hayCambios && formulariosValidos)
        //         );

        // }
    }


    ngOnDestroy(): void {

        // Cancelar suscripciones
        this._botonSub?.unsubscribe(); // Suscripción al estado del botón
        this._productoSub?.unsubscribe();
        // Cancelar la suscripción específica del formulario padre
        this._formValidSubscription?.unsubscribe();
        // Des-registrar el formulario padre del servicio
        this.#formService.desRegistrarForm('padre_datos'); // Usar el mismo ID que en registrarForm
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Metodos
  // -----------------------------------------------------------------------------------------------------

    onTipoChange(nuevoTipo: string): void {
        this.#formService.actualizarCampo("tipo", nuevoTipo);
    }

    mostrarPestana(nombre: keyof PlantillaTipo['pestañas']): boolean {
        return this.tipoPlantilla ? this.tipoPlantilla.pestañas[nombre] : false;
    }

    inicializaForm(){
        // Asegura que el form esté inicializado antes de registrarlo, aunque vacío temporalmente
        this.datoGroup = this._formBuilder.group({
            // Inicializar con valores vacíos o por defecto si es necesario para la estructura
            // Por ejemplo, si 'tipo' es el único campo aquí:
            tipo: [''], // Inicialmente vacío, se llenará en construyeForm
        });
        // No registres aquí, porque el form aún no tiene los valores correctos ni validadores si aplica
    }

    construyeForm(){

        // Reiniciar el form con los valores actuales del dato
        if (this.datoGroup){
        this.datoGroup.reset();
        }

        // Construir el form con los datos del producto y validadores
        this.datoGroup = this._formBuilder.group({
            tipo: [this.dato.tipo || '', Validators.required], // Asumiendo 'tipo' necesita validación
            // Añadir otros campos del formulario padre aquí si existen
        });

        // Registrar el FormGroup padre en el servicio
        // IMPORTANTE: Asegúrate de que 'this.datoGroup' esté completamente construido antes de registrar.
        // La mejor ubicación es aquí, justo después de construirlo.
        if (this._formValidSubscription) {
             this._formValidSubscription.unsubscribe(); // Cancelar la anterior si existía
        }
        this._formValidSubscription = this.#formService.registrarForm('padre_datos', this.datoGroup); // Usar un ID único

    }

    private _retornaPagAnterior(){
        this._location.back();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Alta Baja y Modificacion
  // -----------------------------------------------------------------------------------------------------

    onSave() {
        //if (this.allFormsValid$) {
        console.log('Guardando datos...');
        // Aquí puedes tomar los datos de cada formulario o del servicio
       // }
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