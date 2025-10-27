Claro, vamos a revisar la lógica para entender por qué el botón de guardar no se comporta como se espera.

**Problemas Identificados:**

1.  **`allFormsValid$` no está definido en el padre al inicio:** En el constructor del padre (`ProductosFormComponent`), `botonGuardarHabilitado$` se define antes de que `ngAfterViewInit` se ejecute, lo que significa que `this.allFormsValid$` es `undefined` en ese momento. El fallback `[true]` en `combineLatest` hace que el botón se considere habilitado si hay cambios, independientemente de la validez del formulario.
2.  **`allFormsValid$` no observa los controles del hijo:** `allFormsValid$` en el padre se basa en `@ViewChildren('tabForm') tabForms`, pero en el hijo (`ProductosFormGralComponent`) no hay un `@ViewChild` con el nombre `tabForm`, ni una propiedad `form` pública que `tabForms` pueda encontrar. El padre no está observando la validez del `FormGroup` del hijo.
3.  **Lógica de `botonGuardarHabilitado$` en el padre:** Actualmente, el botón se habilita si hay cambios (`hayCambios$`) Y los formularios son válidos (`allFormsValid$`). Si `allFormsValid$` no se evalúa correctamente (porque no encuentra los formularios hijos), el resultado dependerá del fallback y de `hayCambios$`.
4.  **El select de tipo en el padre:** El padre solo maneja el campo `tipo` en su propio `FormGroup`. Si este campo es requerido y está vacío, el formulario padre (aunque solo tiene un campo) estaría inválido. Si `allFormsValid$` incluyera correctamente la validez del padre, el botón debería deshabilitarse si `tipo` es inválido.

**Solución Propuesta:**

La estrategia más robusta es hacer que el **servicio** (`ProductosFormService`) sea el encargado de gestionar el estado de validez combinado de todos los formularios hijos. El padre se suscribirá a este estado del servicio para determinar si el botón debe estar habilitado.

**1. Actualización del Servicio (`ProductosFormService`):**

Este servicio debe manejar la lógica de validez de los formularios hijos.

```typescript
import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { Producto } from '@dbTabla/producto.model';
import { FormGroup } from '@angular/forms'; // Importar FormGroup

@Injectable({
  providedIn: 'root'
})
export class ProductosFormService {
  private productoSource = new BehaviorSubject<Producto | null>(null);
  producto$ = this.productoSource.asObservable();

  // BehaviorSubject para el estado de cambios
  private cambiosSource = new BehaviorSubject<boolean>(false);
  hayCambios$ = this.cambiosSource.asObservable();

  // BehaviorSubject para el estado de validez de los formularios hijos
  private validacionFormsSource = new BehaviorSubject<Record<string, boolean>>({});
  validacionForms$ = this.validacionForms$.asObservable();

  // Observable que combina si hay cambios Y si todos los formularios hijos son válidos
  botonGuardarHabilitado$: Observable<boolean> = combineLatest([
    this.hayCambios$,
    this.validacionForms$.pipe(
      map(validaciones => Object.values(validaciones).every(v => v)) // Verifica que todos sean true
    )
  ]).pipe(
    map(([hayCambios, todosValidos]) => hayCambios && todosValidos)
  );

  getProducto(): Producto | null {
    return this.productoSource.value;
  }

  setProducto(producto: Producto): void {
    this.productoSource.next(producto);
  }

  actualizarCampo(campo: keyof Producto, valor: any): void {
    const productoActual = this.getProducto();
    if (productoActual) {
      const nuevoProducto = { ...productoActual, [campo]: valor };
      this.productoSource.next(nuevoProducto);
      // Marcar que hubo un cambio
      this.cambiosSource.next(true);
    }
  }

  // Método para registrar/unregister un FormGroup hijo
  // 'id' puede ser un identificador único para cada componente hijo (ej. 'general', 'precios', etc.)
  registrarForm(id: string, formGroup: FormGroup): void {
    const validacion$ = formGroup.statusChanges.pipe(
      startWith(formGroup.valid), // Emite el estado actual inmediatamente
      map(status => status === 'VALID')
    );

    validacion$.subscribe(esValido => {
      const validacionesActuales = this.validacionFormsSource.value;
      this.validacionFormsSource.next({
        ...validacionesActuales,
        [id]: esValido
      });
    });
  }

  // Método para des-registrar un FormGroup hijo (útil en ngOnDestroy)
  desRegistrarForm(id: string): void {
    const validacionesActuales = this.validacionFormsSource.value;
    delete validacionesActuales[id];
    this.validacionFormsSource.next({ ...validacionesActuales });
  }
}
```

**2. Actualización del Componente Padre (`ProductosFormComponent`):**

```typescript
import { Component, inject, Inject, PLATFORM_ID, QueryList, ViewChildren, OnInit, OnDestroy } from '@angular/core';
import { isPlatformBrowser, NgIf, Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { ProductosFormService } from './productos.form.service'; // Asegúrate de la ruta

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
export class ProductosFormComponent implements OnInit, OnDestroy { // Implementar OnDestroy

    //variables
    id: any
    dato!: Producto //= new ProductoIni();
    datoNuevo: Boolean = true
    tituloVentana: any

    // Manejo de Form en tabs - Ya no se usa QueryList para la lógica de validez
    // @ViewChildren('tabForm') tabForms!: QueryList<any>;
    // allFormsValid$!: Observable<boolean> // Ya no se necesita aquí
    datoGroup!: FormGroup

    // Servicio de Producto
    #formService = inject(ProductosFormService)
    #tipoService = inject(TipoService)

    private _productoSub!: Subscription;

    // Tipos de Productos
    tipos = TIPOS_PRODUCTOS;
    tipoSeleccionado: string = '';
    tipoPlantilla: PlantillaTipo | null = null;
    tipoDato: DatosTipoProducto | null = null;

    //configActual: ConfiguracionTipo | null = null;

    private _botonSub!: Subscription; // Para suscribirnos al estado del botón
    private _unsubscribeAll = new Subject<void>();

    // Observable para saber si el botón debe estar habilitado - Ahora se obtiene del servicio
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
        this._botonSub = this.botonGuardarHabilitado$.subscribe(habilitado => {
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
        // Ya no se necesita la lógica de QueryList para allFormsValid$
        // Si el formulario padre tiene campos requeridos, se puede registrar aquí
        // this.#formService.registrarForm('padre', this.datoGroup); // Opcional, si tiene campos propios requeridos
    }


    ngOnDestroy(): void {
        // Cancelar suscripciones
        this._botonSub?.unsubscribe(); // Suscripción al estado del botón
        this._productoSub?.unsubscribe();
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
        this.datoGroup = new FormGroup({
            tipo: new FormControl('', Validators.required), // Asumiendo 'tipo' es requerido
        });
    }

    construyeForm(){

        if (this.datoGroup){
        this.datoGroup.reset();
        }

        this.datoGroup = this._formBuilder.group({
            tipo: [this.dato.tipo, Validators.required], // Asumiendo 'tipo' es requerido
        })

    }

    private _retornaPagAnterior(){
        this._location.back();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Alta Baja y Modificacion
  // -----------------------------------------------------------------------------------------------------

    onSave() {
        // Lógica de guardado puede permanecer aquí o delegarse
        // Asegúrate de que el botón solo se habilite si todos los formularios hijos son válidos
        console.log('Guardando datos...');
        // Aquí puedes tomar los datos de cada formulario o del servicio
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
```

**3. Actualización del Componente Hijo (`ProductosFormGralComponent`):**

```typescript
import { Component,
    ViewChildren,
    QueryList,
    OnInit,
    OnDestroy,
    inject,
    Inject,
    PLATFORM_ID } from '@angular/core';

import { map, Observable, startWith, Subscription } from 'rxjs';
import { isPlatformBrowser, NgIf, Location, CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms'; // Importar Validators
import { Subject, takeUntil } from 'rxjs';


// Material
import { MatTabsModule } from '@angular/material/tabs';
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
import { NgxEditorModule, Editor, Toolbar, Validators as NgxEditorValidators } from 'ngx-editor'; // Renombrar Validators si se usa NgxEditor

//Datos
import { Producto  } from '@dbTabla/producto.model'
import { ProductoService } from '@dbIx/producto.service'
import { SyncService } from '@dbSync/sync.service'
import { faker } from '@faker-js/faker';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { ProductosFormService } from '../productos.form.service';

// Chips
import { ProductosChipsComponent } from './chips-with-input/productos-chips.component';
import { Etiqueta } from './chips-with-input/productos-chips.component';
import { MatDialog } from '@angular/material/dialog';
import { CATEGORIAS_PRODUCTOS } from '../../share/categoria/categoria-producto';


@Component({
selector: 'app-tab-gral-product',
standalone: true,
imports: [
   RouterLink,
   ReactiveFormsModule,
//   FileUploadModule,
//   NgxEditorModule,
   NgIf,
   CommonModule,

   // Material
   MatTabsModule,
   MatCardModule,
   // MatMenuModule,
   MatButtonModule,
   FormsModule,
   MatFormFieldModule,
   MatInputModule,
   MatSelectModule,
   // MatDatepickerModule,
   // MatNativeDateModule,

   ProductosChipsComponent,

],
templateUrl: './productos-form-gral.component.html',
styleUrl: './productos-form-gral.component.scss'
})

export class ProductosFormGralComponent implements OnInit, OnDestroy { // Implementar OnDestroy

// datoGroup!: FormGroup
   datosProducto: any

   #formService = inject(ProductosFormService)
   #fb = inject(FormBuilder); // Inyecta FormBuilder

   // Define tu FormGroup
   datoGroup!: FormGroup;

  private _productoSub!: Subscription;
  private _formChangesSub!: Subscription; // Para escuchar cambios en el formulario

  private _unsubscribeAll = new Subject<void>();

   // Categorias de Productos
   categorias = CATEGORIAS_PRODUCTOS;
   // Añadir propiedad para subcategorías actuales
   subcategorias: string[] = [];
   categoriaSeleccionada: string = '';
   subcategoriaSeleccionada: string = '';

   // Opciones para el estado
   estados: ('Activo' | 'Inactivo' | 'Descontinuado')[] = ['Activo', 'Inactivo', 'Descontinuado'];


   constructor(
      //@Inject(PLATFORM_ID) private platformId: Object,
      // private _route: ActivatedRoute,
      // private _productoDB: ProductoService,
      // private _syncService: SyncService,
   //      private _dbService: NgxIndexedDBService,
      //private _formBuilder: FormBuilder,
   //       private _location: Location
      private dialog: MatDialog,
   ) {

      this._unsubscribeAll = new Subject();

      // Lee Datos del producto
      this.datosProducto = this.#formService.getProducto()

      console.log("datos del producto", this.datosProducto)

      //? ANALIZAR
      // Inicializa el FormGroup con los campos que necesitas
      // this.datoGroup = this.#fb.group({
      //    campoEspecifico: ['', NgxEditorValidators.required], // Ejemplo de validador
      //    otroCampo: [0, NgxEditorValidators.min(1)],
      //    // Añade más controles según tus necesidades
      //  });


   }

   // -----------------------------------------------------------------------------------------------------
   //* Ciclo de Vida
   // -----------------------------------------------------------------------------------------------------

   ngOnInit(): void {

      this.inicializaForm();
      this.construyeForm();

      // Registrar este formulario hijo con el servicio
      this.#formService.registrarForm('general', this.datoGroup);

      // Opcional: Suscribirse al producto del servicio para inicializar el formulario
      // o reaccionar a cambios externos si es necesario.
      this._productoSub = this.#formService.producto$
                              .pipe(takeUntil(this._unsubscribeAll))
                              .subscribe(producto => {

         console.log('[HIJO - FormComponent] Producto recibido del servicio:', producto);


         // Puedes actualizar valores del formulario si cambian externamente
         // o si el producto cambia globalmente y este formulario debe reflejarlo.
         // this.form.patchValue({
         //   campoEspecifico: producto.campoEspecifico,
         //   otroCampo: producto.otroCampo,
         // });
         // En este caso, asumimos que los hijos manejan su parte localmente,
         // y el padre decide qué parte del producto le interesa a cada hijo.
      });

      // Crucial: Escuchar cambios en el FormGroup
      this._formChangesSub = this.datoGroup.valueChanges
                                 .pipe(takeUntil(this._unsubscribeAll))
                                 .subscribe(formValues => {
         console.log('[HIJO - FormComponent] Valores del formulario cambiaron:', formValues);

         // Actualizar el producto global en el servicio con los valores del formulario
         // Es importante manejar el caso donde formValues.etiquetas podría ser null
         const etiquetasActualizadas: Etiqueta[] = formValues.etiquetas || [];
         const datosParaActualizar = {
                     ...formValues,
                     etiquetas: etiquetasActualizadas
                     };

         // Aquí actualizas el estado central en el servicio.
         // Puedes hacerlo campo por campo si es complejo,
         // o enviar el objeto completo si es simple y no afecta otros campos.
         // Opción 1: Actualizar campo por campo (recomendado si solo hay unos pocos campos específicos)
         // Asumiendo que `formValues` contiene solo los campos relevantes para este hijo
         // y que el padre/método del servicio sabe cómo integrarlos en el producto global.
         // Este es un ejemplo simplificado. Puedes necesitar una estrategia más específica
         // para mapear los campos del hijo al producto global.

         // Por ejemplo, si el hijo maneja solo una parte del producto, podrías tener
         // una estrategia como:
         // const productoActual = this.#formService.getProducto();
         // const productoActualizado = { ...productoActual, ...formValues };
         // this.#formService.setProducto(productoActualizado);

         // Opción 2 (más común y segura si el hijo maneja una parte específica):
         // Define un objeto con los campos específicos de este hijo y actualízalos en el servicio.
         // Esto implica que el padre o el servicio sepa qué campos pertenecen a qué hijo.
         // Por ejemplo, si el padre sabe que este hijo maneja 'parteDelProductoA':
         // this.#formService.actualizarCampo('parteDelProductoA', formValues);

         // Opción 3 (la más directa para este flujo de validación/cambio):
         // Si el formulario del hijo refleja directamente campos del Producto global,
         // puedes iterar sobre los valores del formulario y actualizarlos uno por uno.
         // Esto asume que las claves del FormGroup coinciden con las claves del Producto.
         // Si no coinciden, necesitas un mapeo.

         // Ejemplo asumiendo coincidencia directa de claves (ajusta según tu modelo):
         Object.keys(formValues).forEach(key => {
         // Solo actualiza si el valor ha cambiado realmente o si el campo pertenece a este hijo
         // (puedes agregar lógica de mapeo aquí si las claves no coinciden directamente)
         const valorActual = formValues[key];
      });
      });

   }

   ngAfterViewInit() {

      // asigna valor de id
      //this.id = this._route.snapshot.params['id']

   //    console.log("ingreso form", this.id)

      // if (isPlatformBrowser(this.platformId)) {
      //     // Initialize the editor only in the browser
      //     //this.editor = new Editor();
      // }

      //this.inicializaForm();

      //Traer datos


         // Observar el estado de todos los formularios
      // this.allFormsValid$ = this.tabForms.changes.pipe(
      //         startWith(this.tabForms),
      //         map(forms => forms.toArray()),
      //         map(formComponents => formComponents.every((comp: any) => comp.form.valid))
      //     );


   }

   ngOnDestroy(): void {
      // if (isPlatformBrowser(this.platformId) && this.editor) {
      //     this.editor.destroy();
      // }

      // Des-registrar este formulario hijo del servicio
      this.#formService.desRegistrarForm('general');

      // Unsubscribe from all subscriptions
      this._productoSub?.unsubscribe();
      this._formChangesSub?.unsubscribe();
      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
   }

   // -----------------------------------------------------------------------------------------------------
   //* Inicialización y Construcción del Formulario
   // -----------------------------------------------------------------------------------------------------

   inicializaForm(){

      this.datoGroup = new FormGroup({

         nombre: new FormControl('', Validators.required), // Añadir validación si es requerido
         sku: new FormControl('', Validators.required),   // Añadir validación si es requerido
         ean: new FormControl(''), // No requerido
         etiquetas: new FormControl([]), // No requerido
         descripcion: new FormControl(''), // No requerido

         categoria: new FormControl(''), // No requerido
         subcategoria: new FormControl({value: '', disabled: true}), // No requerido, inicialmente deshabilitado
         estado: new FormControl(''), // No requerido

      });

   }

   construyeForm(){

      const etiquetasIniciales: Etiqueta[] = this.datosProducto?.etiquetas || [];

      console.log("etiquetas iniciales", etiquetasIniciales)
      console.log("categoria iniciales", this.categorias)

      // Obtener la categoría inicial y la subcategoría inicial
      const categoriaInicial = this.datosProducto?.categoria || '';
      let subcategoriaInicial = this.datosProducto?.subcategoria || ''; // Asumiendo que tu modelo Producto también tiene 'subcategoria'
      this.subcategorias = []; // Inicializar

      if (categoriaInicial) {
         // Si hay una categoría inicial, cargar las subcategorías correspondientes
          const cat = this.categorias.find(c => c.id === categoriaInicial);
          if (cat && cat.subcategorias) {
             this.subcategorias = cat.subcategorias;
             // Si la subcategoría inicial no está en la lista, limpiarla
             if (subcategoriaInicial && !this.subcategorias.includes(subcategoriaInicial)) {
                 subcategoriaInicial = '';
             }
          }
      }

      this.datoGroup = this.#fb.group({

         nombre: [this.datosProducto.nombre || '', Validators.required], // Añadir validación si es requerido
         sku: [this.datosProducto.sku || '', Validators.required],       // Añadir validación si es requerido
         ean: [this.datosProducto.ean || ''],
         etiquetas: [etiquetasIniciales],
         descripcion: [this.datosProducto.descripcion || ''],

         categoria: [categoriaInicial],
         subcategoria: [{value: subcategoriaInicial, disabled: !categoriaInicial}], // Deshabilitar si no hay categoría
         estado: [this.datosProducto.estado || ''],
      });

      // Suscribirse a cambios en el campo 'categoria' para actualizar subcategorías y habilitar/deshabilitar el select
      this.datoGroup.get('categoria')?.valueChanges
                        .pipe(takeUntil(this._unsubscribeAll))
                        .subscribe(categoriaId => {
                           this._onCategoriaChangeFromForm(categoriaId);
                        });
   }

   // Método para manejar el cambio de categoría desde el formulario
   private _onCategoriaChangeFromForm(categoriaId: string): void {
      if (categoriaId) {
            const categoriaSeleccionada = this.categorias.find(c => c.id === categoriaId);
            if (categoriaSeleccionada && categoriaSeleccionada.subcategorias) {
               this.subcategorias = categoriaSeleccionada.subcategorias;
               this.datoGroup.get('subcategoria')?.enable(); // Habilitar el select de subcategoría
               // Opcional: Limpiar la subcategoría seleccionada si ya no es válida
               if (!this.subcategorias.includes(this.datoGroup.get('subcategoria')?.value)) {
                  this.datoGroup.get('subcategoria')?.setValue(''); // O un valor por defecto
               }
            } else {
               this.subcategorias = [];
               this.datoGroup.get('subcategoria')?.disable(); // Deshabilitar si no hay subcategorías
               this.datoGroup.get('subcategoria')?.setValue(''); // Limpiar valor
            }
      } else {
            this.subcategorias = [];
            this.datoGroup.get('subcategoria')?.disable(); // Deshabilitar si no hay categoría
            this.datoGroup.get('subcategoria')?.setValue(''); // Limpiar valor
      }
   }

   // Añadir la propiedad para acceder al FormControl de etiquetas con el tipo correcto
   get etiquetasFormControl(): FormControl<Etiqueta[] | null> {
      // Asumiendo que 'etiquetas' es un FormControl dentro de 'datoGroup'
      // El '!' asume que 'etiquetas' siempre existe en el FormGroup después de construirlo.
      // Si hay posibilidad de que no exista, maneja el caso nulo.
      // Importante: Hacer la conversión de tipo explícita aquí.
      return this.datoGroup.get('etiquetas') as FormControl<Etiqueta[] | null>;
   }

   // -----------------------------------------------------------------------------------------------------
   //* Metodos
   // -----------------------------------------------------------------------------------------------------

   onCategoriaChange(nuevaCategoria: string): void {
      this.#formService.actualizarCampo("categoria", nuevaCategoria);

      // Actualizar el FormControl de subcategoría también
      this._onCategoriaChangeFromForm(nuevaCategoria)

   }

}
```

**Cambios realizados:**

1.  **`ProductosFormService`:**
    *   Se agregó un `BehaviorSubject` para manejar el estado de validez de los formularios hijos (`validacionFormsSource`).
    *   Se creó un nuevo `Observable` combinado (`botonGuardarHabilitado$`) que emite `true` solo si hay cambios globales Y todos los formularios registrados son válidos.
    *   Se añadieron métodos `registrarForm` y `desRegistrarForm` para que los componentes hijos puedan notificar su estado de validez al servicio.

2.  **`ProductosFormComponent` (Padre):**
    *   Se eliminó la lógica de `@ViewChildren` y `allFormsValid$` para la validación de formularios hijos.
    *   Se obtiene el observable `botonGuardarHabilitado$` directamente desde el servicio.
    *   Se suscribe a este observable en `ngOnInit`.
    *   Se implementó `OnDestroy` y se canceló la suscripción al estado del botón.
    *   Se agregó `Validators.required` al campo `tipo` del formulario padre, si es que debe ser requerido.

3.  **`ProductosFormGralComponent` (Hijo):**
    *   Se implementó `OnDestroy`.
    *   En `ngOnInit`, se registra el `datoGroup` con el servicio usando `this.#formService.registrarForm('general', this.datoGroup);`.
    *   En `ngOnDestroy`, se des-registra el `datoGroup` del servicio usando `this.#formService.desRegistrarForm('general');`.
    *   Se agregaron `Validators.required` a los campos `nombre` y `sku` si son requeridos (ajusta según sea necesario).
    *   Se cancelaron las suscripciones `_productoSub` y `_formChangesSub` en `ngOnDestroy`.

Con esta estructura, el botón "Guardar" solo se habilitará cuando:
*   Se hayan producido cambios en el producto global (manejado por `ProductosFormService`).
*   **Y** todos los formularios hijos registrados (`general`, y futuros como `precios`, `stock`, etc.) estén válidos.