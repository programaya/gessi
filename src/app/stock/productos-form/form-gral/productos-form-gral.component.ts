// productos-form-gral.component.ts
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { NgIf, CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators as AngularValidators } from '@angular/forms'; // Añadir FormControl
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
import { ProductosChipsComponent, Etiqueta } from './chips-with-input/productos-chips.component'; // Asegúrate de importar Etiqueta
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
   // FormsModule, // No es necesario si solo usas Reactive Forms
   MatFormFieldModule,
   MatInputModule,
   MatSelectModule,

   ProductosChipsComponent, // Asegúrate de importar el componente que define Etiqueta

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
   private _plantillaSub!: Subscription;

   private _unsubscribeAll = new RxjsSubject<void>();

   // Categorias de Productos
   categorias = CATEGORIAS_PRODUCTOS;
   subcategorias: string[] = [];
   categoriaSeleccionada: string = '';
   subcategoriaSeleccionada: string = '';

   // Opciones para el estado
   estados: ('Activo' | 'Inactivo' | 'Descontinuado')[] = ['Activo', 'Inactivo', 'Descontinuado'];

   constructor() {
      this._unsubscribeAll = new RxjsSubject();
      this.datosProducto = this.#formService.getProducto()
   }

   // -----------------------------------------------------------------------------------------------------
   //* Ciclo de Vida
   // -----------------------------------------------------------------------------------------------------

   ngOnInit(): void {
      this._plantillaSub = this.#formService.plantillaTipo$
                                .pipe(rxjsTakeUntil(this._unsubscribeAll))
                                .subscribe(plantilla => {
          console.log('[HIJO - FormGral] Plantilla recibida del servicio:', plantilla);
          this.tipoPlantilla = plantilla;
          if (this.datoGroup) {
             this.construyeForm();
          }
      });

      this._productoSub = this.#formService.producto$
                              .pipe(rxjsTakeUntil(this._unsubscribeAll))
                              .subscribe(producto => {
         console.log('[HIJO - FormGral] Producto recibido del servicio:', producto);
      });

      this.inicializaForm()
      this.construyeForm()
   }

   ngOnDestroy(): void {
      this.#formService.desRegistrarForm('general_datos');
      this._productoSub?.unsubscribe();
      this._formChangesSub?.unsubscribe();
      this._plantillaSub?.unsubscribe();
      this._formValidSubscription?.unsubscribe();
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
         etiquetas: new FormControl(), // Asegúrate que este campo sea FormControl<Etiqueta[] | null>
         descripcion: new FormControl(),
         categoria: new FormControl(),
         subcategoria: new FormControl({value: '', disabled: true}),
         estado: new FormControl(),
      });
   }

   construyeForm(){
      const datosActuales = this.#formService.getProducto();
      this.datosProducto = datosActuales;

      // Asumiendo que datosProducto.etiquetas es string[] y Etiqueta tiene { nombre: string }
      // Si Etiqueta tiene otra estructura, ajusta el mapeo
      const etiquetasIniciales: Etiqueta[] = (datosActuales?.etiquetas || []).map((nombre: string) => ({ nombre } as Etiqueta));

      console.log("etiquetas iniciales", etiquetasIniciales)
      console.log("categoria iniciales", this.categorias)

      const categoriaInicial = datosActuales?.categoria || '';
      let subcategoriaInicial = datosActuales?.subcategoria || '';
      this.subcategorias = [];

      if (categoriaInicial) {
         const cat = this.categorias.find(c => c.id === categoriaInicial);
         if (cat && cat.subcategorias) {
             this.subcategorias = cat.subcategorias;
             if (subcategoriaInicial && !this.subcategorias.includes(subcategoriaInicial)) {
                 subcategoriaInicial = '';
             }
         }
      }

      if (this.datoGroup) {
         this.datoGroup.reset();
      }

      this.datoGroup = this.#fb.group({
         nombre: [datosActuales.nombre || '', AngularValidators.required],
         sku: [datosActuales.sku || '', AngularValidators.required],
         ean: [datosActuales.ean || ''],
         etiquetas: [etiquetasIniciales], // Ahora es del tipo correcto
         descripcion: [datosActuales.descripcion || ''],
         categoria: [categoriaInicial],
         subcategoria: [{value: subcategoriaInicial, disabled: !categoriaInicial}],
         estado: [datosActuales.estado || ''],
      });

      if (this.tipoPlantilla) {
         console.log('[HIJO - FormGral] Aplicando configuración para pestaña general con plantilla:', this.tipoPlantilla);
         this.#tipoService.aplicarConfiguracion(this.datoGroup, this.tipoPlantilla, 'general', datosActuales);
      } else {
         console.log('[HIJO - FormGral] No hay plantilla para aplicar configuración.');
      }

      if (this._formValidSubscription) {
           this._formValidSubscription.unsubscribe();
      }
      this._formValidSubscription = this.#formService.registrarForm('general_datos', this.datoGroup);

      this.datoGroup.get('categoria')?.valueChanges
                        .pipe(rxjsTakeUntil(this._unsubscribeAll))
                        .subscribe(categoriaId => {
                           this._onCategoriaChangeFromForm(categoriaId);
                        });

      if (this._formChangesSub) {
          this._formChangesSub.unsubscribe();
      }
      this._formChangesSub = this.datoGroup.valueChanges
                                 .pipe(rxjsTakeUntil(this._unsubscribeAll))
                                 .subscribe(formValues => {
         console.log('[HIJO - FormGral] Valores del formulario cambiaron:', formValues);

         // Asumiendo que formValues.etiquetas es Etiqueta[] y necesitas un string[]
         const etiquetasActualizadas: string[] = (formValues.etiquetas || []).map((etiqueta: Etiqueta) => etiqueta.nombre);

         const datosParaActualizar = {
                     ...formValues,
                     etiquetas: etiquetasActualizadas // Asignar el array de strings
                  };

         Object.keys(datosParaActualizar).forEach(key => {
             const valorActual = datosParaActualizar[key as keyof typeof datosParaActualizar];
             // Asegúrate de que 'etiquetas' sea parte del modelo Producto
             if (key in datosActuales) {
                 this.#formService.actualizarCampo(key as keyof Producto, valorActual);
             }
         });
      });
   }

   private _onCategoriaChangeFromForm(categoriaId: string): void {
      if (categoriaId) {
            const categoriaSeleccionada = this.categorias.find(c => c.id === categoriaId);
            if (categoriaSeleccionada && categoriaSeleccionada.subcategorias) {
               this.subcategorias = categoriaSeleccionada.subcategorias;
               this.datoGroup.get('subcategoria')?.enable();
               if (!this.subcategorias.includes(this.datoGroup.get('subcategoria')?.value)) {
                  this.datoGroup.get('subcategoria')?.setValue('');
               }
            } else {
               this.subcategorias = [];
               this.datoGroup.get('subcategoria')?.disable();
               this.datoGroup.get('subcategoria')?.setValue('');
            }
      } else {
            this.subcategorias = [];
            this.datoGroup.get('subcategoria')?.disable();
            this.datoGroup.get('subcategoria')?.setValue('');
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
      this._onCategoriaChangeFromForm(nuevaCategoria)
   }

}