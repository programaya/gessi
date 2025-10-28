import { Component,
    OnInit,
    AfterViewInit, // Importa AfterViewInit
    OnDestroy,
    inject,
   } from '@angular/core';

import { Subscription } from 'rxjs';
import { NgIf, CommonModule } from '@angular/common';
import { FormBuilder, 
         FormControl, 
         FormGroup, 
         FormsModule, 
         ReactiveFormsModule, 
         Validators as AngularValidators } from '@angular/forms'; // Renombrar Validators de Angular para evitar conflicto
import { Subject as RxjsSubject, takeUntil as rxjsTakeUntil } from 'rxjs'


// Material
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { RouterLink } from '@angular/router';

//Datos
import { Producto  } from '@dbTabla/producto.model'
import { ProductosFormService } from '../productos.form.service';

// Chips
import { ProductosChipsComponent } from './chips-with-input/productos-chips.component';
import { Etiqueta } from './chips-with-input/productos-chips.component';
import { MatDialog } from '@angular/material/dialog';
import { CATEGORIAS_PRODUCTOS } from '../../share/categoria/categoria-producto';
import { TipoService } from '../../share/tipo/tipo-stock-service';
import { PlantillaTipo } from '../../share/tipo/tipo-stock.modelo';


@Component({
selector: 'app-tab-gral-product',
standalone: true,
imports: [
   RouterLink,
   ReactiveFormsModule,
   NgIf,
   CommonModule,

   // Material
   MatTabsModule,
   MatCardModule,
   MatButtonModule,
   FormsModule,
   MatFormFieldModule,
   MatInputModule,
   MatSelectModule,

   ProductosChipsComponent,

],
templateUrl: './productos-form-gral.component.html',
styleUrl: './productos-form-gral.component.scss'
})

export class ProductosFormGralComponent implements OnInit, OnDestroy { 

   // Datos del producto
   datosProducto: any

   // injectar servicio
   #formService = inject(ProductosFormService)
   #fb = inject(FormBuilder); 
   #tipoService = inject(TipoService)
   tipoPlantilla: PlantillaTipo | null = null;

   // Define tu FormGroup
   datoGroup!: FormGroup;

   private _productoSub!: Subscription;
   private _formChangesSub!: Subscription; 
   private _formValidSubscription: Subscription | undefined; 

   private _unsubscribeAll = new RxjsSubject<void>(); 

   // Categorias de Productos
   categorias = CATEGORIAS_PRODUCTOS;
   // Añadir propiedad para subcategorías actuales
   subcategorias: string[] = [];
   categoriaSeleccionada: string = '';
   subcategoriaSeleccionada: string = '';

   // Opciones para el estado
   estados: ('Activo' | 'Inactivo' | 'Descontinuado')[] = ['Activo', 'Inactivo', 'Descontinuado'];

   constructor() {

      this._unsubscribeAll = new RxjsSubject();

      // Lee Datos del producto
      this.datosProducto = this.#formService.getProducto()

   }

   // -----------------------------------------------------------------------------------------------------
   //* Ciclo de Vida
   // -----------------------------------------------------------------------------------------------------

   ngOnInit(): void {

      this.inicializaForm()
      this.construyeForm() 

      // Opcional: Suscribirse al producto del servicio para inicializar el formulario
      // o reaccionar a cambios externos si es necesario.
      this._productoSub = this.#formService.producto$
                              .pipe(rxjsTakeUntil(this._unsubscribeAll))
                              .subscribe(producto => {

         console.log('[HIJO - FormComponent] Producto recibido del servicio:', producto);

      });

      // Escuchar cambios en el FormGroup
      this._formChangesSub = this.datoGroup.valueChanges
                                 .pipe(rxjsTakeUntil(this._unsubscribeAll))
                                 .subscribe(formValues => {
         console.log('[HIJO - FormComponent] Valores del formulario cambiaron:', formValues);

         // Actualizar el producto global en el servicio con los valores del formulario
         // Es importante manejar el caso donde formValues.etiquetas podría ser null
         const etiquetasActualizadas: Etiqueta[] = formValues.etiquetas || [];
         const datosParaActualizar = {
                     ...formValues,
                     etiquetas: etiquetasActualizadas
                  };

         // Iterar y actualizar campos específicos del producto global en el servicio
         Object.keys(datosParaActualizar).forEach(key => {
         const valorActual = datosParaActualizar[key as keyof typeof datosParaActualizar];
              // Solo actualiza si pertenece a la responsabilidad de este hijo o si es seguro actualizarlo aquí
              // Por simplicidad, actualizamos todos los campos del hijo en el producto global
              // Asegúrate de que las claves coincidan con las de Producto
              if (key in this.datosProducto) { // Verifica que la clave sea válida para Producto
                  this.#formService.actualizarCampo(key as keyof Producto, valorActual);
              }
      });
      });

   }

   ngOnDestroy(): void {

      // Des-registrar este formulario hijo del servicio
      this.#formService.desRegistrarForm('general_datos'); // Usar el mismo ID que en registrarForm

      // Unsubscribe from all subscriptions
      this._productoSub?.unsubscribe();
      this._formChangesSub?.unsubscribe();
      // Cancelar la suscripción específica del formulario hijo
      this._formValidSubscription?.unsubscribe(); // Cancelar la suscripción de validación

      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
   }

   // -----------------------------------------------------------------------------------------------------
   //* Inicialización y Construcción del Formulario
   // -----------------------------------------------------------------------------------------------------

   inicializaForm(){

      // Inicializa la estructura básica del form (sin valores ni validadores si dependen de datos)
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

      // Construir el form con los valores y validadores
      this.datoGroup = this.#fb.group({

         nombre: [this.datosProducto.nombre || '', AngularValidators.required], // Usar AngularValidators
         sku: [this.datosProducto.sku || '', AngularValidators.required],      // Usar AngularValidators
         ean: [this.datosProducto.ean || ''],
         etiquetas: [etiquetasIniciales],
         descripcion: [this.datosProducto.descripcion || ''],

         categoria: [categoriaInicial],
         subcategoria: [{value: subcategoriaInicial, disabled: !categoriaInicial}], // Deshabilitar si no hay categoría
         estado: [this.datosProducto.estado || ''],
      });

      // Registrar el FormGroup hijo en el servicio *después* de construirlo completamente
      if (this._formValidSubscription) {
           this._formValidSubscription.unsubscribe(); // Cancelar la anterior si existía
      }
      this._formValidSubscription = this.#formService.registrarForm('general_datos', this.datoGroup); // Usar un ID único

      // Suscribirse a cambios en el campo 'categoria' para actualizar subcategorías y habilitar/deshabilitar el select
      this.datoGroup.get('categoria')?.valueChanges
                        .pipe(rxjsTakeUntil(this._unsubscribeAll))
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