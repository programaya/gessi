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
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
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
import { NgxEditorModule, Editor, Toolbar, Validators } from 'ngx-editor';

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

export class ProductosFormGralComponent {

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
      //    campoEspecifico: ['', Validators.required], // Ejemplo de validador
      //    otroCampo: [0, Validators.min(1)],
      //    // Añade más controles según tus necesidades
      //  });


   }

   // -----------------------------------------------------------------------------------------------------
   //* Ciclo de Vida
   // -----------------------------------------------------------------------------------------------------

   ngOnInit(): void {

      this.inicializaForm();
      this.construyeForm();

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

         nombre: new FormControl(),
         sku: new FormControl(),
         ean: new FormControl(),
         etiquetas: new FormControl(),
         descripcion: new FormControl(),

         categoria: new FormControl(),
         subcategoria: new FormControl({value: '', disabled: true}),
         estado: new FormControl(),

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

         nombre: [this.datosProducto.nombre || '', Validators.required],
         sku: [this.datosProducto.sku || '', Validators.required],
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