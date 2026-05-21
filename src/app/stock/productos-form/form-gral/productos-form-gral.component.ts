
// stock/productos-form/form-gral/productos-form-gral.component.ts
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
import { EnterToTabDirective } from '@serv/directiva/enter-to-tab.directive'

//Datos
import { Producto } from '@dbTabla/producto.model'
import { ProductosFormService } from '../productos.form.service';
import { ProductosChipsComponent, Etiqueta } from './chips-with-input/productos-chips.component';
import { CATEGORIAS_PRODUCTOS } from '../../share/categoria/categoria-producto';
import { TipoService } from '../../share/tipo/tipo-stock.service';
import { PlantillaTipo, DatosTipoProducto, ConfiguracionCampo } from '../../share/tipo/tipo-stock.modelo';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

@Component({
   selector: 'app-tab-gral-product',
   standalone: true,
   imports: [
      RouterLink,
      ReactiveFormsModule,
      NgIf,
      CommonModule,

      EnterToTabDirective,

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
      NgxWebTourModule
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


   // Propiedad para almacenar la configuración de los campos de esta pestaña
   camposConfig: { [nombreCampo: string]: ConfiguracionCampo } = {};

   tipoPlantilla: PlantillaTipo | null = null;

   // Define tu FormGroup local
   datoGroup!: FormGroup;

   private _productoCambio!: Subscription;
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
   eanBalanza: boolean = false
   balanzaUnid: boolean = false
   pesoGr: boolean = true
   inactivo: boolean = false

   // Balanza la visibilidad
   mostrarBalanzaUnid: boolean = false;
   // pesoGr se muestra solo cuando balanzaUnid es false
   mostrarPesoGr: boolean = true; // Inicialmente true, pero se actualizará con el valor de balanzaUnid

   constructor() {
      this._unsubscribeAll = new RxjsSubject();
      this.datosProducto = this.#formService.getProducto()
   }

   // -----------------------------------------------------------------------------------------------------
   //* Ciclo de Vida
   // -----------------------------------------------------------------------------------------------------

   ngOnInit(): void {

      // Suscribirse a los cambios de plantilla para saber qué campos mostrar/ocultar
      this.#formService.plantillaTipo$
         .pipe(rxjsTakeUntil(this._unsubscribeAll))
         .subscribe(plantilla => {
            if (plantilla && plantilla.campos['general']) {
               this.camposConfig = plantilla.campos['general'];
               this.#tipoService.aplicarConfiguracion(this.datoGroup, plantilla, 'general', this.datosProducto);

            } else {
               this.camposConfig = {}; // Si no hay plantilla, se resetea
               this.#tipoService.aplicarConfiguracion(this.datoGroup, { pestañas: {}, campos: { general: {} } }, 'general', this.datosProducto);

            }
         });

      // Cambios en el form
      this._productoCambio = this.#formService.producto$
         .pipe(rxjsTakeUntil(this._unsubscribeAll))
         .subscribe(producto => {
            //     console.log('[HIJO - FormGral] Producto recibido del servicio:', producto);

            // Datos
            if (producto.datos) {
               this.eanBalanza = this.#tipoService.tieneDatoPorNombre(producto.datos, 'eanBalanza');
               this.balanzaUnid = this.#tipoService.tieneDatoPorNombre(producto.datos, 'balanzaUnid');
               this.pesoGr = this.#tipoService.tieneDatoPorNombre(producto.datos, 'pesoGr');
               this.inactivo = this.#tipoService.tieneDatoPorNombre(producto.datos, 'inactivo');
            }

         });

      //this.inicializaForm()
      this.construyeForm()
   }

   /**
    * Helper para el template HTML. Verifica si un campo debe ser visible
    * según la plantilla del tipo de producto actual.
    * @param nombreCampo El nombre del campo a verificar.
    * @returns `true` si el campo debe ser visible, `false` en caso contrario.
    */
   esVisible(nombreCampo: string): boolean {
      const config = this.camposConfig[nombreCampo];
      return !(config && config.visible === false);
   }

   ngOnDestroy(): void {
      this._formValidationSub?.unsubscribe();

      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
   }

   // -----------------------------------------------------------------------------------------------------
   //* Inicialización y Construcción del Formulario
   // -----------------------------------------------------------------------------------------------------

   // inicializaForm(){
   //    this.datoGroup = new FormGroup({
   //       nombre:        new FormControl(),
   //       sku:           new FormControl(),
   //       ean:           new FormControl(),
   //       etiquetas:     new FormControl(),
   //       descripcion:   new FormControl(),
   //       categoria:     new FormControl(),
   //       subcategoria:  new FormControl({value: '', disabled: true}),
   //       inactivo:      new FormControl(),
   //       eanBalanza:    new FormControl(),
   //       balanzaUnid:   new FormControl(),
   //       pesoGr:        new FormControl(),
   //    });
   // }

   construyeForm() {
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
         // Si es para balanza, formatear el EAN a 5 dígitos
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
         nombre: [datosActuales.nombre || '', Validators.required],
         sku: [datosActuales.sku || '', Validators.required],
         ean: [eanInicial, eanBalanzaInicial ? [Validators.required] : null], // Validación condicional
         etiquetas: [etiquetasIniciales], // Ahora es del tipo correcto
         descripcion: [datosActuales.descripcion || ''],
         categoria: [categoriaInicial],
         subcategoria: [{ value: subcategoriaInicial, disabled: !categoriaInicial }],
         inactivo: [this.inactivo || false],
         eanBalanza: [eanBalanzaInicial || false],
         balanzaUnid: [this.balanzaUnid || false],
         pesoGr: [this.pesoGr || true],
      });


      // Registrar el formulario en el servicio para la validación centralizada
      this._formValidationSub = this.#formService.registrarForm('gral', this.datoGroup);

      //? Suscripción a los cambios de cada campo para notificar al servicio
      this.suscribirACambiosDeCampos();

      //Inicializar visibilidad basada en valores iniciales
      this._onEanBalanzaChange(eanBalanzaInicial);
      this._onBalanzaUnidChange(this.datoGroup.get('balanzaUnid')?.value); // Usar el valor del form control
   }

   private suscribirACambiosDeCampos(): void {
      const camposAObservar: (keyof Producto | keyof DatosTipoProducto)[] = [
         'nombre', 'sku', 'ean', 'descripcion', 'categoria', 'subcategoria',
         'inactivo', 'eanBalanza', 'balanzaUnid', 'pesoGr'
      ];

      // Suscripción para campos que son flags de 'datos'
      (['inactivo', 'eanBalanza', 'balanzaUnid', 'pesoGr'] as const).forEach(flagName => {
         this.datoGroup.get(flagName)?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
         ).subscribe(value => {
            this.#formService.actualizarDatoFlag(flagName, value);

            // Lógica de interdependencia de flags
            if (flagName === 'eanBalanza') {
               this._onEanBalanzaChange(value);
               if (!value) { // Si se desactiva eanBalanza, desactivar los otros
                  this.datoGroup.get('balanzaUnid')?.setValue(false, { emitEvent: true });
                  this.datoGroup.get('pesoGr')?.setValue(true, { emitEvent: true });
               }
            }
            if (flagName === 'balanzaUnid') {
               this._onBalanzaUnidChange(value);
               if (value) { // Si se activa balanzaUnid, desactivar pesoGr
                  this.datoGroup.get('pesoGr')?.setValue(true, { emitEvent: true });
               }
            }
         });
      });

      // Suscripción para campos directos del producto
      (['nombre', 'sku', 'ean', 'descripcion', 'categoria', 'subcategoria'] as const).forEach(fieldName => {
         this.datoGroup.get(fieldName)?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
         ).subscribe(value => {
            this.#formService.actualizarCampo(fieldName, value);
            if (fieldName === 'categoria') {
               this._onCategoriaChangeFromForm(value);
            }
         });
      });

      // Suscripción especial para etiquetas (que es un array de objetos)
      this.datoGroup.get('etiquetas')?.valueChanges.pipe(
         rxjsTakeUntil(this._unsubscribeAll),
         distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
      ).subscribe((etiquetas: Etiqueta[]) => {
         const nombresEtiquetas = etiquetas.map(e => e.nombre);
         this.#formService.actualizarCampo('etiquetas', nombresEtiquetas);
      });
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

         // Formatear el valor actual a 5 dígitos (solo si es válido)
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

      // Longitud máxima: 5 dígitos (el usuario no puede escribir más de 5)
      if (value.length > 5) {
         return { eanBalanzaLongInvalida: true };
      }

      return null;
   }

   private _onBalanzaUnidChange(valor: boolean): void {
      // pesoGr se muestra solo cuando balanzaUnid es false
      this.mostrarPesoGr = this.mostrarBalanzaUnid && !valor

   }

   //Función para formatear EAN a 5 dígitos con ceros a la izquierda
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

      if (str.length > 5) {
         return str; // aunque el validador debería impedirlo
      }

      // Formatear a 5 dígitos con ceros a la izquierda
      return num.toString().padStart(5, '0');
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
      // Esta lógica ahora es llamada únicamente desde la suscripción reactiva del formulario.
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