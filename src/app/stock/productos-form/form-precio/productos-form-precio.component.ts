// stock/productos-form/form-imp/productos-form-imp.component.ts
// productos-form-gral.component.ts
import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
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
import { NgxCurrencyDirective } from "ngx-currency";


//Datos
import { Producto } from '@dbTabla/producto.model'
import { ProductosFormService } from '../productos.form.service';
import { CATEGORIAS_PRODUCTOS } from '../../share/categoria/categoria-producto';
import { TipoService } from '../../share/tipo/tipo-stock.service';
import { PlantillaTipo, DatosTipoProducto, ConfiguracionCampo } from '../../share/tipo/tipo-stock.modelo';
import { alicuotas } from '@base/src/app/common/service/arca/afip.interfase';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from "@angular/material/tooltip";
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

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
      MatFormFieldModule,
      MatInputModule,
      MatSelectModule,
      MatButtonToggleModule,
      MatSlideToggleModule,
      MatInputModule,
      MatIcon,
      NgxCurrencyDirective,
      MatTooltip,
      NgxWebTourModule
   ],
   templateUrl: './productos-form-precio.component.html',
   styleUrl: './productos-form-precio.component.scss'
})

export class ProductosFormPrecioComponent implements OnInit, OnDestroy {

   // Datos del producto
   datosProducto: any

   // injectar servicio
   #formService = inject(ProductosFormService)
   #fb = inject(FormBuilder);
   #cdr = inject(ChangeDetectorRef); // Inyectar ChangeDetectorRef
   #tipoService = inject(TipoService)

   // Propiedad para almacenar la configuración de los campos de esta pestaña
   camposConfig: { [nombreCampo: string]: ConfiguracionCampo } = {};

   tipoPlantilla: PlantillaTipo | null = null;

   // Define tu FormGroup local
   datoGroup!: FormGroup;

   private _productoCambio!: Subscription;

   // Suscripciones y observables
   private _formValidationSub!: Subscription;
   private _unsubscribeAll = new RxjsSubject<void>();

   // Datos Precios
   enDolares: boolean = false
   mayorista: boolean = false
   actualizaPrecio: boolean = true

   // Texto campos
   txtCostoProducto: string = "Costo Producto"
   txtCostoAdicional: string = "Costo Adicional"
   txtCostoTotal: string = "Costo Reposición"

   constructor() {
      this._unsubscribeAll = new RxjsSubject();
      this.datosProducto = this.#formService.getProducto()
   }

   // -----------------------------------------------------------------------------------------------------
   //* Ciclo de Vida
   // -----------------------------------------------------------------------------------------------------

   ngOnInit(): void {

      this.construyeForm()

      // Suscribirse a los cambios de plantilla para saber qué campos mostrar/ocultar
      this.#formService.plantillaTipo$
         .pipe(rxjsTakeUntil(this._unsubscribeAll))
         .subscribe(plantilla => {
            if (plantilla && plantilla.campos['precios']) {
               this.camposConfig = plantilla.campos['precios'];
               this.#tipoService.aplicarConfiguracion(this.datoGroup, plantilla, 'precios', this.datosProducto);

               this._aplicarDisableCampos()
               this.#cdr.detectChanges(); // Forzar detección de cambios
            } else {
               this.camposConfig = {}; // Si no hay plantilla, se resetea
               this.#tipoService.aplicarConfiguracion(this.datoGroup, { pestañas: {}, campos: { precios: {} } }, 'precios', this.datosProducto);

               this._aplicarDisableCampos()
               this.#cdr.detectChanges(); // Forzar detección de cambios

            }
         });

      // Cambios en el form
      this._productoCambio = this.#formService.producto$
         .pipe(rxjsTakeUntil(this._unsubscribeAll))
         .subscribe(producto => {
            //    console.log('[HIJO - PRECIO] Producto recibido del servicio:', producto);

            this.datosProducto = producto;

            // Texto de Campos
            if (this.datosProducto.tipo == "servicio") {
               this.txtCostoProducto = "Costo Producto"
               this.txtCostoAdicional = "Costo Adicional"
               this.txtCostoTotal = "Costo Operativo"

            } else if (this.datosProducto.tipo == "fabricado") {
               this.txtCostoProducto = "Costo Insumos"
               this.txtCostoAdicional = "Costo Mano de Obra"
               this.txtCostoTotal = "Costo Total"

            } else {
               this.txtCostoProducto = "Costo Producto"
               this.txtCostoAdicional = "Costo Adicional"
               this.txtCostoTotal = "Costo Reposición"

            }

            // Datos
            if (producto.datos) {
               this.enDolares = this.#tipoService.tieneDatoPorNombre(producto.datos, 'enDolares');
               this.mayorista = this.#tipoService.tieneDatoPorNombre(producto.datos, 'mayorista');
               this.actualizaPrecio = this.#tipoService.tieneDatoPorNombre(producto.datos, 'actualizaPrecio');
            }

         });

   }


   ngOnDestroy(): void {
      this._formValidationSub?.unsubscribe();

      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
   }

   // -----------------------------------------------------------------------------------------------------
   //* Inicialización y Construcción del Formulario
   // -----------------------------------------------------------------------------------------------------

   construyeForm() {
      const datosActuales = this.#formService.getProducto();
      this.datosProducto = datosActuales;

      //? Datos Iniciales
      // Determinar el valor inicial de Mayorista
      const mayoristaInicial = this.mayorista; // Usar el valor obtenido del servicio
      const actualizaPrecioInicial = this.actualizaPrecio;


      // Inicializa o actualiza el FormGroup
      if (!this.datoGroup) {
         this.datoGroup = this.#fb.group({


            enDolares: [this.enDolares || false],
            precioPublico: [datosActuales.precioPublico || '', [Validators.required, Validators.min(0.01)]],
            margenPublico: [datosActuales.margenPublico || '', [Validators.min(0.01)]],
            descuentoMaximo: [datosActuales.descuentoMaximo || '', [Validators.max(100), Validators.min(0.01)]],
            publicoConDescuento: [0], // Lo mantenemos habilitado para que se actualice la vista
            mayorista: [this.mayorista || false],
            precioxMayor: [datosActuales.precioxMayor, mayoristaInicial ? [Validators.required, Validators.min(0.01)] : null],
            margenxMayor: [datosActuales.margenxMayor || ''],
            minimoxMayor: [datosActuales.minimoxMayor || '', [Validators.min(0.01)]],
            costoProducto: [datosActuales.costoProducto || '', [Validators.min(0.01)]],
            costoAdicional: [datosActuales.costoAdicional || '', [Validators.min(0.01)]],
            costoTotal: [datosActuales.costoTotal || '', [Validators.min(0.01)]],
            costoPromedio: [datosActuales.costoPromedio || '', [Validators.min(0.01)]],
            actualizaPrecio: [this.actualizaPrecio || true]

         });

      } else {
         this.datoGroup.patchValue(datosActuales, { emitEvent: false });

      };

      //Cambios en el estado de los campos
      this._aplicarDisableCampos();

      // Registrar el formulario en el servicio para la validación centralizada
      this._formValidationSub = this.#formService.registrarForm('precio', this.datoGroup);

      //? Suscripción a los cambios de cada campo para notificar al servicio
      this.suscribirACambiosDeCampos();

      //Inicializar visibilidad basada en valores iniciales
      this._onMayoristaChange(mayoristaInicial);

      // Calcular el valor inicial del descuento
      this.calcularPublicoConDescuento();
   }

   private _aplicarDisableCampos(): void {
      Object.keys(this.camposConfig).forEach(nombreCampo => {
         const config = this.camposConfig[nombreCampo];
         const control = this.datoGroup.get(nombreCampo);

         //! ANALIZAR
         // console.log(`Configuración para ${nombreCampo}:`, config);
         // console.log(`Control para ${nombreCampo}:`, control)

         if (control) {
            if (config && config.disable === true) {
               control.disable({ emitEvent: false });
            } else {
               control.enable({ emitEvent: false });
            }



         }
      });
   }



   private suscribirACambiosDeCampos(): void {
      //* Suscripción para campos que son flags de 'datos'
      ([
         'enDolares',
         'mayorista',
         'actualizaPrecio',
      ] as const).forEach(flagName => {
         this.datoGroup.get(flagName)?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
         ).subscribe(value => {
            this.#formService.actualizarDatoFlag(flagName, value);
            if (flagName === 'mayorista') {
               this._onMayoristaChange(value);
            }
         });
      });

      // Suscripción para campos directos del producto
      ([
         'precioPublico',
         'margenPublico',
         'descuentoMaximo',
         'precioxMayor',
         'margenxMayor',
         'minimoxMayor',
         'costoProducto',
         'costoAdicional',
         'costoTotal',
         'costoPromedio',
      ] as const).forEach(fieldName => {
         this.datoGroup.get(fieldName)?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
         ).subscribe(value => {

            // Si el precio es '0', trátalo como nulo para activar el validador 'required'
            const valorAEnviar = (value === 0 || value === '0') ? null : value;
            this.#formService.actualizarCampo(fieldName, valorAEnviar);

            // Si cambia el precio público o el descuento, recalcular
            if (fieldName === 'precioPublico' || fieldName === 'descuentoMaximo') {
               this.calcularPublicoConDescuento();
            }

            // Si cambia el precio público o el costo, recalcular
            if (fieldName === 'costoTotal') {
               this._calcularPrecioPublico();
               this._calcularMargenPublico();
               this._calcularPrecioxMayor();
               this._calcularMargenxMayor();
            }

            if (fieldName === 'precioPublico') {
               this._calcularMargenPublico();
            }

            if (fieldName === 'precioxMayor') {
               this._calcularMargenxMayor();
            }

            if (fieldName === 'margenPublico') {
               this._calcularPrecioPublico();
            }

            if (fieldName === 'margenxMayor') {
               this._calcularPrecioxMayor();
            }


         });
      });
   }

   //? Calculos
   private calcularPublicoConDescuento(): void {
      const precio = this.datoGroup.get('precioPublico')?.value || 0;
      const descuento = this.datoGroup.get('descuentoMaximo')?.value || 0;
      const precioConDescuento = precio - (precio * (descuento / 100));
      this.datoGroup.get('publicoConDescuento')?.setValue(precioConDescuento.toFixed(2), { emitEvent: false });
   }

   private _calcularPrecioPublico(): void {
      const costo = this.datoGroup.get('costoTotal')?.value || 0;
      const margen = this.datoGroup.get('margenPublico')?.value || 0;
      const precioPublico = costo + (costo * (margen / 100));
      this.datoGroup.get('precioPublico')?.setValue(precioPublico.toFixed(2), { emitEvent: false });
   }

   private _calcularMargenPublico(): void {
      const costo = this.datoGroup.get('costoTotal')?.value || 0;
      const precioPublico = this.datoGroup.get('precioPublico')?.value || 0;
      const margenPublico = ((precioPublico - costo) / costo) * 100;
      this.datoGroup.get('margenPublico')?.setValue(margenPublico.toFixed(2), { emitEvent: false });
   }

   private _calcularPrecioxMayor(): void {
      const costo = this.datoGroup.get('costoTotal')?.value || 0;
      const margen = this.datoGroup.get('margenxMayor')?.value || 0;
      const precioxMayor = costo + (costo * (margen / 100));
      this.datoGroup.get('precioxMayor')?.setValue(precioxMayor.toFixed(2), { emitEvent: false });
   }

   private _calcularMargenxMayor(): void {
      const costo = this.datoGroup.get('costoTotal')?.value || 0;
      const precioxMayor = this.datoGroup.get('precioxMayor')?.value || 0;
      const margenxMayor = ((precioxMayor - costo) / costo) * 100;
      this.datoGroup.get('margenxMayor')?.setValue(margenxMayor.toFixed(2), { emitEvent: false });
   }



   // ? Datos ---------------------------------------------------------------
   private _onMayoristaChange(valor: boolean): void {

      const precioxMayorControl = this.datoGroup.get('precioxMayor');
      if (!precioxMayorControl) return;

      if (valor) {
         // Mayorista: obligatorio
         precioxMayorControl.setValidators([Validators.required, Validators.min(0.01)]);

      } else {
         // No mayorista: opcional y se vacía el campo
         precioxMayorControl.clearValidators();
         precioxMayorControl.setValue(null, { emitEvent: false }); // Limpiar valor si se desactiva

      }

      precioxMayorControl.updateValueAndValidity({ onlySelf: true });
   }

   // ? fin Datos ---------------------------------------------------------------

   // -----------------------------------------------------------------------------------------------------
   //* Metodos
   // -----------------------------------------------------------------------------------------------------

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

   soloLectura(nombreCampo: string): boolean {
      const config = this.camposConfig[nombreCampo];
      return !(config && config.soloLectura === false);
   }

   esObligatorio(nombreCampo: string): boolean {
      const config = this.camposConfig[nombreCampo];
      return !(config && config.obligatorio === false);
   }



}