
// productos-form-gral.component.ts
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { NgIf, CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms'; // Añadir AbstractControl
import { Subject as RxjsSubject, takeUntil as rxjsTakeUntil, distinctUntilChanged } from 'rxjs' // Importa distinctUntilChanged

// Material
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';


import { RouterLink } from '@angular/router';

//Datos
import { Producto  } from '@dbTabla/producto.model'
import { ProductosFormService } from '../productos.form.service';
import { ProductosChipsComponent, Etiqueta } from './chips-with-input/productos-chips.component'; // Asegúrate de importar Etiqueta
import { CATEGORIAS_PRODUCTOS } from '../../share/categoria/categoria-producto';
import { TipoService } from '../../share/tipo/tipo-stock-service';
import { PlantillaTipo } from '../../share/tipo/tipo-stock.modelo';
import { DatosStockService } from '../../share/datos/datos-stock-service';
import { da } from '@faker-js/faker';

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
   MatFormFieldModule,
   MatInputModule,
   MatSelectModule,
   MatButtonToggleModule,
   MatSlideToggleModule,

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
   #datosService = inject(DatosStockService)

   tipoPlantilla: PlantillaTipo | null = null;

   // Define tu FormGroup local
   datoGroup!: FormGroup;

   private _productoCambio!: Subscription;
   private _formChanges!: Subscription;
   //formInvalido: boolean = false;

   // Suscripciones y observables 
   private _formValidationSub!: Subscription;
   private _unsubscribeAll = new RxjsSubject<void>();

   // Categorias de Productos
   categorias = CATEGORIAS_PRODUCTOS;
   subcategorias: string[] = [];
   categoriaSeleccionada: string = '';
   subcategoriaSeleccionada: string = '';

   // Datos Balanza
   eanBalanza:  boolean = false     
   balanzaUnid: boolean = false     
   pesoGr:      boolean = false
   inactivo:    boolean = false

   // Balanza la visibilidad
   mostrarBalanzaUnid: boolean = false;
   // pesoGr se muestra solo cuando balanzaUnid es false
   mostrarPesoGr: boolean = true; // Inicialmente true, pero se actualizará con el valor de balanzaUnid

   // Nueva propiedad para almacenar el valor anterior de cada control
   private _valoresAnteriores: { [key: string]: any } = {};

   constructor() {
      this._unsubscribeAll = new RxjsSubject();
      this.datosProducto = this.#formService.getProducto()
   }

   // -----------------------------------------------------------------------------------------------------
   //* Ciclo de Vida
   // -----------------------------------------------------------------------------------------------------

   ngOnInit(): void {

      // Cambios en el form
      this._productoCambio = this.#formService.producto$
                              .pipe(rxjsTakeUntil(this._unsubscribeAll))
                              .subscribe(producto => {
 //        console.log('[HIJO - FormGral] Producto recibido del servicio:', producto);

         // Datos
         if (producto.datos) {
            this.eanBalanza = this.#datosService.tieneDatoPorNombre(producto.datos, 'eanBalanza');
            this.balanzaUnid = this.#datosService.tieneDatoPorNombre(producto.datos, 'balanzaUnid');
            this.pesoGr = this.#datosService.tieneDatoPorNombre(producto.datos, 'pesoGr');
            this.inactivo = this.#datosService.tieneDatoPorNombre(producto.datos, 'inactivo');
         }

      });

      this.inicializaForm()
      this.construyeForm()
   }

   ngOnDestroy(): void {
      this._formValidationSub?.unsubscribe();
      this.#formService.desRegistrarForm('gral');

      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
   }

   // -----------------------------------------------------------------------------------------------------
   //* Inicialización y Construcción del Formulario
   // -----------------------------------------------------------------------------------------------------

   inicializaForm(){
      this.datoGroup = new FormGroup({
         nombre:        new FormControl(),
         sku:           new FormControl(),
         ean:           new FormControl(),
         etiquetas:     new FormControl(), 
         descripcion:   new FormControl(),
         categoria:     new FormControl(),
         subcategoria:  new FormControl({value: '', disabled: true}),
         inactivo:      new FormControl(),
         eanBalanza:    new FormControl(),
         balanzaUnid:   new FormControl(),
         pesoGr:        new FormControl(),
      });
   }

   construyeForm(){
      const datosActuales = this.#formService.getProducto();
      this.datosProducto = datosActuales;

      //? Datos Iniciales
      // Etiquetas
      const etiquetasIniciales: Etiqueta[] = (datosActuales?.etiquetas || []).map((nombre: string) => ({ nombre } as Etiqueta));

      // Categorias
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

      // Determinar el valor inicial de EAN según eanBalanza
      let eanInicial = datosActuales.ean || '';
      const eanBalanzaInicial = this.eanBalanza; // Usar el valor obtenido del servicio
      if (eanBalanzaInicial) {
         // Si es para balanza, formatear el EAN a 6 dígitos
         eanInicial = this._formatEanForBalanza(eanInicial);
      }

      // Reinicializa Form
      if (this.datoGroup) {
         // Si el form se reconstruye, desregistrar el anterior para evitar fugas
         this._formValidationSub?.unsubscribe();
         this.#formService.desRegistrarForm('gral');
         
         this.datoGroup.reset();
      }

      this.datoGroup = this.#fb.group({
         nombre:        [datosActuales.nombre || '', Validators.required],
         sku:           [datosActuales.sku || '', Validators.required],
         ean:           [eanInicial, eanBalanzaInicial ? [Validators.required] : null], // Validación condicional
         etiquetas:     [etiquetasIniciales], // Ahora es del tipo correcto
         descripcion:   [datosActuales.descripcion || ''],
         categoria:     [categoriaInicial],
         subcategoria:  [{value: subcategoriaInicial, disabled: !categoriaInicial}],
         inactivo:      [this.inactivo || false],
         eanBalanza:    [eanBalanzaInicial || false],
         balanzaUnid:   [this.balanzaUnid || false],
         pesoGr:        [this.pesoGr || false],
      });


      // Registrar el formulario en el servicio para la validación centralizada
      this._formValidationSub = this.#formService.registrarForm('gral', this.datoGroup);

      // Inicializar los valores anteriores con los valores iniciales
      this._valoresAnteriores = {};
      Object.keys(this.datoGroup.controls).forEach(key => {
         this._valoresAnteriores[key] = this.datoGroup.get(key)?.value;
      });

      //? Suscripción a los cambios
      // --- categoria ---
      this.datoGroup.get('categoria')?.valueChanges
                        .pipe(rxjsTakeUntil(this._unsubscribeAll))
                        .subscribe(categoriaId => {
                           this._onCategoriaChangeFromForm(categoriaId);
                        });

      // --- eanBalanza ---
      this.datoGroup.get('eanBalanza')?.valueChanges
                        .pipe(
                            rxjsTakeUntil(this._unsubscribeAll),
                            distinctUntilChanged() // Solo reacciona si el valor cambia
                        )
                        .subscribe(valorEanBalanza => {
                           this._onEanBalanzaChange(valorEanBalanza);
                        });

      // --- balanzaUnid ---
      this.datoGroup.get('balanzaUnid')?.valueChanges
                        .pipe(
                            rxjsTakeUntil(this._unsubscribeAll),
                            distinctUntilChanged() // Solo reacciona si el valor cambia
                        )
                        .subscribe(valorBalanzaUnid => {
                           this._onBalanzaUnidChange(valorBalanzaUnid);
                        });

      // Evita posible error de doble suscripcion                  
      if (this._formChanges) {
          this._formChanges.unsubscribe();
      }

      // Lectura de cambios en el form
      this._formChanges = this.datoGroup.valueChanges
                              .pipe(
                                 rxjsTakeUntil(this._unsubscribeAll),
                                 distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
                              )
                              .subscribe(formValues => {

                     //? DATOS ------------------------------------------------------------
                     // Aplicar reglas antes de procesar los cambios de datos del Producto
                     const eanBalanzaActual = formValues.eanBalanza;
                     const balanzaUnidActual = formValues.balanzaUnid;
                     const pesoGrActual = formValues.pesoGr;

                     // Regla 1: Si eanBalanza es false, tanto balanzaUnid como pesoGr deben ser false
                     if (!eanBalanzaActual && (balanzaUnidActual || pesoGrActual)) {
                        // Forzar los valores en el formulario si no coinciden con la regla
                        if (this.datoGroup.get('balanzaUnid')?.value !== false) {
                           this.datoGroup.get('balanzaUnid')?.setValue(false, { emitEvent: false }); // No emitir evento para evitar loop
                        }
                        if (this.datoGroup.get('pesoGr')?.value !== false) {
                           this.datoGroup.get('pesoGr')?.setValue(false, { emitEvent: false });
                        }
                        // Actualizar las variables locales para reflejar el cambio forzado
                        formValues.balanzaUnid = false;
                        formValues.pesoGr = false;
                     }
                     // Regla 2: Si balanzaUnid es true, pesoGr debe ser false
                     else if (balanzaUnidActual && pesoGrActual) {
                        // Forzar pesoGr a false en el formulario
                        if (this.datoGroup.get('pesoGr')?.value !== false) {
                           this.datoGroup.get('pesoGr')?.setValue(false, { emitEvent: false });
                        }
                        // Actualizar la variable local
                        formValues.pesoGr = false;
                     }  

                     // Actualizar datos del Producto
                     this.#datosService.objetoDatos.eanBalanza  = formValues.eanBalanza
                     this.#datosService.objetoDatos.balanzaUnid = formValues.balanzaUnid
                     this.#datosService.objetoDatos.pesoGr      = formValues.pesoGr
                     this.#datosService.objetoDatos.inactivo    = formValues.inactivo
                     const datoProducto = this.#datosService.getDatosNumero(this.#datosService.objetoDatos);
                     //? fin DATOS ------------------------------------------------------------

                     // - todos los datos a actualizar
                     const datosParaActualizar = {
                                 ...formValues,
                                 datos: datoProducto,
                                 //etiquetas: etiquetasActualizadas // Asignar el array de strings
                              };

                     Object.keys(datosParaActualizar).forEach(key => {
                        const valorActual = datosParaActualizar[key as keyof typeof datosParaActualizar];
                        const control = this.datoGroup.get(key);

                        // Verificar si el campo existe en el formulario y si su valor ha cambiado
                        if (control && valorActual !== this._valoresAnteriores[key]) {
                           // 1. Detectar y mostrar el campo que cambió y su nuevo valor
                           console.log(`Campo '${key}' cambió de '${this._valoresAnteriores[key]}' a '${valorActual}'`);

                           // 2. Actualizar el valor almacenado para la próxima comparación
                           this._valoresAnteriores[key] = valorActual;

                           // 3. Actualizar el servicio solo si el campo existe en el modelo Producto
                           if (key in this.datosProducto) {
                              console.log(`HIJO - Actualizando ${key} valor:`, valorActual);
                              this.#formService.actualizarCampo(key as keyof Producto, valorActual);
                           } 

                           // 4. Casos especiales: campos que afectan el campo 'datos'
                           else if (key === 'eanBalanza' || key === 'balanzaUnid' || key === 'pesoGr') {
                              // Si uno de estos campos cambia, actualizamos el campo 'datos' resultante
                              console.log(`HIJO - Campo '${key}' cambió, actualizando campo 'datos' a:`, datoProducto);
                              this.#formService.actualizarCampo('datos', datoProducto);
                           }
                        }
                     });         

               });

      //Inicializar visibilidad basada en valores iniciales
      this._onEanBalanzaChange(eanBalanzaInicial);
      this._onBalanzaUnidChange(this.datoGroup.get('balanzaUnid')?.value); // Usar el valor del form control
   }

// ? EAN Balanza ---------------------------------------------------------------
   private _onEanBalanzaChange(valor: boolean): void {
      this.mostrarBalanzaUnid = valor;
      this.mostrarPesoGr = valor && !this.datoGroup.get('balanzaUnid')?.value;

      const eanControl = this.datoGroup.get('ean');
      if (!eanControl) return;

      if (valor) {
         // Balanza: obligatorio + validador específico
         eanControl.setValidators([Validators.required, this._eanBalanzaValidator.bind(this)]);

         // Formatear el valor actual a 6 dígitos (solo si es válido)
         const raw = eanControl.value;
         if (raw && raw.toString().trim() !== '') {
            const formatted = this._formatEanForBalanza(raw);
            if (formatted !== eanControl.value) {
               eanControl.setValue(formatted, { emitEvent: false });
            }
         }
      } else {
         // No balanza: opcional + validador EAN-8/13
         eanControl.setValidators([this._eanGeneralValidator.bind(this)]);

      }

      eanControl.updateValueAndValidity({ onlySelf: true });
   }

   // Valida EAN cuando no es balanza: solo dígitos, entre 8 y 13 dígitos
   private _eanGeneralValidator(control: AbstractControl): { [key: string]: any } | null {
      const value = control.value?.toString().trim();
      if (!value) return null; // opcional → vacío es válido

      // Debe ser solo dígitos
      if (!/^\d+$/.test(value)) {
         return { eanNoNumerico: true };
      }

      // Solo 8 o 13 dígitos exactos
      const len = value.length;
      if (len !== 8 && len !== 13) {
         return { eanLongInvalida: true };
      }

      return null;
   }

   private _eanBalanzaValidator(control: AbstractControl): { [key: string]: any } | null {
      const value = control.value?.toString().trim();
      if (!value) {
         return { required: true }; // obligatorio
      }

      // Debe ser solo dígitos
      if (!/^\d+$/.test(value)) {
         return { eanNoNumerico: true };
      }

      const num = parseInt(value, 10);
      if (num <= 0) {
         return { eanBalanzaCero: true }; // 0 o negativo → inválido
      }

      // Longitud máxima: 6 dígitos (el usuario no puede escribir más de 6)
      if (value.length > 6) {
         return { eanBalanzaLongInvalida: true };
      }

      return null;
   }

   private _onBalanzaUnidChange(valor: boolean): void {
      // pesoGr se muestra solo cuando balanzaUnid es false
      this.mostrarPesoGr = this.mostrarBalanzaUnid && !valor
      
   }

   //Función para formatear EAN a 6 dígitos con ceros a la izquierda
   private _formatEanForBalanza(value: any): string {
      if (value == null || value === '' || value.toString().trim() === '') {
         return '';
      }

      const str = value.toString().trim();
      if (!/^\d+$/.test(str)) {
         return ''; // no formatear no-numéricos
      }

      const num = parseInt(str, 10);
      if (num <= 0) {
         return ''; // no formatear cero
      }

      if (str.length > 6) {
         return str; // aunque el validador debería impedirlo
      }

      // Formatear a 6 dígitos con ceros a la izquierda
      return num.toString().padStart(6, '0');
   }

// ? fin EAN Balanza ---------------------------------------------------------------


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
}