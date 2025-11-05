// productos-form-gral.component.ts
import { Component, OnInit, OnDestroy, inject, AfterViewInit } from '@angular/core';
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
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { NgxCurrencyDirective } from "ngx-currency";

import { RouterLink } from '@angular/router';

//Datos
import { Producto  } from '@dbTabla/producto.model'
import { ProductosFormService } from '../productos.form.service';
import { CATEGORIAS_PRODUCTOS } from '../../share/categoria/categoria-producto';
import { TipoService } from '../../share/tipo/tipo-stock-service';
import { PlantillaTipo } from '../../share/tipo/tipo-stock.modelo';
import { alicuotas } from '@base/src/app/common/service/afip/afip.interfase';
import { DatosStockService } from '../../share/datos/datos-stock-service';

@Component({
selector: 'app-tab-precio-product',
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
   MatButtonToggleModule,
   MatSlideToggleModule,
   NgxCurrencyDirective,

],
templateUrl: './productos-form-precio.component.html',
styleUrl: './productos-form-precio.component.scss'
})

export class ProductosFormPrecioComponent implements OnInit, OnDestroy, AfterViewInit {

   // Datos del producto
   datosProducto: any

   // injectar servicio
   #formService = inject(ProductosFormService)
   #fb = inject(FormBuilder);
   #tipoService = inject(TipoService)
   #datosService = inject(DatosStockService)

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

   // Datos Precios
   enDolares: boolean = false
   mayorista: boolean = false


   // Opciones para el estado
   estados: ('Activo' | 'Inactivo' | 'Descontinuado')[] = ['Activo', 'Inactivo', 'Descontinuado'];

   // IVA
   alicuotas: any = alicuotas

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
 //         console.log('[HIJO - FormGral] Plantilla recibida del servicio:', plantilla);
          this.tipoPlantilla = plantilla;
          if (this.datoGroup) {
             this.construyeForm();
          }
      });

      this._productoSub = this.#formService.producto$
                              .pipe(rxjsTakeUntil(this._unsubscribeAll))
                              .subscribe(producto => {
  //       console.log('[HIJO - FormGral] Producto recibido del servicio:', producto);

         // Datos
         if (producto.datos) {
          this.enDolares = this.#datosService.tieneDatoPorNombre(producto.datos, 'enDolares');
          this.mayorista = this.#datosService.tieneDatoPorNombre(producto.datos, 'mayorista');
       }


      });

      this.inicializaForm()
      this.construyeForm()
   }

   ngOnDestroy(): void {
//      this.#formService.desRegistrarForm('stk_datos');
      this._productoSub?.unsubscribe();
      this._formChangesSub?.unsubscribe();
      this._plantillaSub?.unsubscribe();
      this._formValidSubscription?.unsubscribe();
      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
   }

   ngAfterViewInit() {
      // Suscribirse al cambio de valor del control y formatearlo
      this.datoGroup.get('precioPublico')?.valueChanges
      .pipe(rxjsTakeUntil(this._unsubscribeAll))
      .subscribe((value) => {
        if (typeof value === 'number' && !isNaN(value)) {
          // Formatear a 2 decimales y actualizar sin emitir evento para evitar bucles
          const formattedValue = parseFloat(value.toFixed(2));
          if (formattedValue !== value) {
            this.datoGroup.get('precioPublico')?.setValue(formattedValue, { emitEvent: false });
          }
        }
      });

      this.datoGroup.get('precioxMayor')?.valueChanges
      .pipe(rxjsTakeUntil(this._unsubscribeAll))
      .subscribe((value) => {
        if (typeof value === 'number' && !isNaN(value)) {
          // Formatear a 2 decimales y actualizar sin emitir evento para evitar bucles
          const formattedValue = parseFloat(value.toFixed(2));
          if (formattedValue !== value) {
            this.datoGroup.get('precioxMayor')?.setValue(formattedValue, { emitEvent: false });
          }
        }
      });
    }

   // -----------------------------------------------------------------------------------------------------
   //* Inicialización y Construcción del Formulario
   // -----------------------------------------------------------------------------------------------------

   inicializaForm(){
      this.datoGroup = new FormGroup({
         enDolares:     new FormControl(),
         precioPublico: new FormControl(),
         mayorista:     new FormControl(),
         precioxMayor:  new FormControl(),
         // sku: new FormControl(),
         // ean: new FormControl(),
         // etiquetas: new FormControl(), // Asegúrate que este campo sea FormControl<Etiqueta[] | null>
         // descripcion: new FormControl(),
         // categoria: new FormControl(),
         // subcategoria: new FormControl({value: '', disabled: true}),
         // estado: new FormControl(),
      });
   }

   construyeForm(){
      const datosActuales = this.#formService.getProducto();
      this.datosProducto = datosActuales;

      // const categoriaInicial = datosActuales?.categoria || '';
      // let subcategoriaInicial = datosActuales?.subcategoria || '';
      // this.subcategorias = [];

      // if (categoriaInicial) {
      //    const cat = this.categorias.find(c => c.id === categoriaInicial);
      //    if (cat && cat.subcategorias) {
      //        this.subcategorias = cat.subcategorias;
      //        if (subcategoriaInicial && !this.subcategorias.includes(subcategoriaInicial)) {
      //            subcategoriaInicial = '';
      //        }
      //    }
      // }

      if (this.datoGroup) {
         this.datoGroup.reset();
      }

      this.datoGroup = this.#fb.group({
         enDolares: [this.enDolares || false],
         precioPublico: [datosActuales.precioPublico || '0'],
         mayorista: [this.mayorista || false],
         precioxMayor: [datosActuales.precioxMayor || '0'],
         // sku: [datosActuales.sku || '', AngularValidators.required],
         // ean: [datosActuales.ean || ''],
         // descripcion: [datosActuales.descripcion || ''],
         // categoria: [categoriaInicial],
         // subcategoria: [{value: subcategoriaInicial, disabled: !categoriaInicial}],
         // estado: [datosActuales.estado || ''],
      });

      if (this.tipoPlantilla) {
 //        console.log('[HIJO - FormGral] Aplicando configuración para pestaña general con plantilla:', this.tipoPlantilla);
         this.#tipoService.aplicarConfiguracion(this.datoGroup, this.tipoPlantilla, 'general', datosActuales);
      } else {
//         console.log('[HIJO - FormGral] No hay plantilla para aplicar configuración.');
      }

      if (this._formValidSubscription) {
           this._formValidSubscription.unsubscribe();
      }

//      this._formValidSubscription = this.#formService.registrarForm('stk_datos', this.datoGroup);

      // this.datoGroup.get('categoria')?.valueChanges
      //                   .pipe(rxjsTakeUntil(this._unsubscribeAll))
      //                   .subscribe(categoriaId => {
      //                      this._onCategoriaChangeFromForm(categoriaId);
      //                   });

      if (this._formChangesSub) {
          this._formChangesSub.unsubscribe();
      }

      this._formChangesSub = this.datoGroup.valueChanges
                                 .pipe(rxjsTakeUntil(this._unsubscribeAll))
                                 .subscribe(formValues => {
//         console.log('[HIJO - FormGral] Valores del formulario cambiaron:', formValues);

         const datosParaActualizar = {
                     ...formValues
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

   // private _onCategoriaChangeFromForm(categoriaId: string): void {
   //    if (categoriaId) {
   //          const categoriaSeleccionada = this.categorias.find(c => c.id === categoriaId);
   //          if (categoriaSeleccionada && categoriaSeleccionada.subcategorias) {
   //             this.subcategorias = categoriaSeleccionada.subcategorias;
   //             this.datoGroup.get('subcategoria')?.enable();
   //             if (!this.subcategorias.includes(this.datoGroup.get('subcategoria')?.value)) {
   //                this.datoGroup.get('subcategoria')?.setValue('');
   //             }
   //          } else {
   //             this.subcategorias = [];
   //             this.datoGroup.get('subcategoria')?.disable();
   //             this.datoGroup.get('subcategoria')?.setValue('');
   //          }
   //    } else {
   //          this.subcategorias = [];
   //          this.datoGroup.get('subcategoria')?.disable();
   //          this.datoGroup.get('subcategoria')?.setValue('');
   //    }
   // }

   // -----------------------------------------------------------------------------------------------------
   //* Metodos
   // -----------------------------------------------------------------------------------------------------

   // onCategoriaChange(nuevaCategoria: string): void {
   //    this.#formService.actualizarCampo("categoria", nuevaCategoria);
   //    this._onCategoriaChangeFromForm(nuevaCategoria)
   // }

   formatPrecio(controlName: string) {
      const control = this.datoGroup.get(controlName);
      const value = control?.value;
    
      if (value != null && !isNaN(value)) {
        control?.setValue(parseFloat(value.toFixed(2)), { emitEvent: false });
      }
    }

    formatCurrency(value: number | string | null | undefined): string {
      if (value == null || value === '') {
        return '';
      }
    
      const num = typeof value === 'string' ? parseFloat(value) : value;
    
      if (isNaN(num)) {
        return '';
      }
    
      // Formato de moneda: $1,500.00
      return new Intl.NumberFormat('es-AR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        style: 'currency',
        currency: 'ARS', // Cambia a USD o tu moneda si es necesario
      }).format(num);
    }

    onInput(event: any) {
      const rawValue = event.target.value;
      const numericValue = parseFloat(rawValue);
  
      if (!isNaN(numericValue)) {
        this.datoGroup.get('precioPublico')?.setValue(numericValue);
      } else {
        this.datoGroup.get('precioPublico')?.setValue(null);
      }
    }
}