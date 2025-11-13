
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
import { Producto  } from '@dbTabla/producto.model'
import { ProductosFormService } from '../productos.form.service';
import { CATEGORIAS_PRODUCTOS } from '../../share/categoria/categoria-producto';
import { TipoService } from '../../share/tipo/tipo-stock.service';
import { PlantillaTipo, DatosTipoProducto, ConfiguracionCampo } from '../../share/tipo/tipo-stock.modelo';
import { alicuotas } from '@base/src/app/common/service/afip/afip.interfase';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from "@angular/material/tooltip";

@Component({
selector: 'app-tab-stock-product',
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
    MatTooltip
],
templateUrl: './productos-form-stock.component.html',
styleUrl: './productos-form-stock.component.scss'
})

export class ProductosFormStockComponent implements OnInit, OnDestroy {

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

   // Datos Existencia
   gestionaStock: boolean = true
   stockNegativo: boolean = false

   // Texto campos
   txtUnidad: string  = "Unidad Venta"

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
            if (plantilla && plantilla.campos['stock']) {
               this.camposConfig = plantilla.campos['stock'];
               this.#tipoService.aplicarConfiguracion(this.datoGroup, plantilla, 'stock', this.datosProducto);
               this._aplicarDisableCampos()
               this.#cdr.detectChanges(); // Forzar detección de cambios
            } else {
               this.camposConfig = {}; // Si no hay plantilla, se resetea
               this.#tipoService.aplicarConfiguracion(this.datoGroup, { pestañas: {}, campos: { stock: {} } }, 'stock', this.datosProducto);
               this._aplicarDisableCampos()
               this.#cdr.detectChanges(); // Forzar detección de cambios

            }
         });

      // Cambios en el form
      this._productoCambio = this.#formService.producto$
                              .pipe(rxjsTakeUntil(this._unsubscribeAll))
                              .subscribe(producto => {
         console.log('[HIJO - STOCK] Producto recibido del servicio:', producto);

         this.datosProducto = producto;

         // Texto de Campos
         if (this.datosProducto.tipo == "insumo") {
            this.txtUnidad = "Unidad de Uso"

         } else {
            this.txtUnidad = "Unidad Venta"
 
         }   


         // Datos
         if (producto.datos) {
            this.gestionaStock = this.#tipoService.tieneDatoPorNombre(producto.datos, 'gestionaStock');
            this.stockNegativo = this.#tipoService.tieneDatoPorNombre(producto.datos, 'stockNegativo');
         }

      });

 //     this.inicializaForm()

   }


   ngOnDestroy(): void {
      this._formValidationSub?.unsubscribe();

      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
   }

   // -----------------------------------------------------------------------------------------------------
   //* Inicialización y Construcción del Formulario
   // -----------------------------------------------------------------------------------------------------

   construyeForm(){
      const datosActuales = this.#formService.getProducto();
      this.datosProducto = datosActuales;

      // //? Datos Iniciales
      // Determinar el valor inicial de gestionaStock
      const gestionaStockInicial = this.gestionaStock; // Usar el valor obtenido del servicio
      const stockNegativoInicial = this.stockNegativo; // Usar el valor obtenido del servicio

      // Inicializa o actualiza el FormGroup
      if (!this.datoGroup) {
        this.datoGroup = this.#fb.group({

         gestionaStock: [gestionaStockInicial || true],
         stockNegativo: [stockNegativoInicial || false],
         stock:      [datosActuales.stock || '', [Validators.required, Validators.min(0.001)]],
         stkMinimo:  [datosActuales.stkMinimo || '', [Validators.min(0.001)]],
         stkMaximo:  [datosActuales.stkMaximo || '', [Validators.min(0.001)]],
         unidCompra: [datosActuales.unidCompra || ''],
         unidVenta:  [datosActuales.unidVenta || ''],
         factor:     [datosActuales.factor || 1, [Validators.min(0.000001)]],
         ubicacion:  [datosActuales.ubicacion || ''],
         peso:       [datosActuales.peso || ''],
         volumen:    [datosActuales.volumen || ''],
        });

      } else {
        this.datoGroup.patchValue(datosActuales, { emitEvent: false });

      };

      //Cambios en el estado de los campos
      this._aplicarDisableCampos();
      
      // Registrar el formulario en el servicio para la validación centralizada
      this._formValidationSub = this.#formService.registrarForm('stock', this.datoGroup);

      //? Suscripción a los cambios de cada campo para notificar al servicio
      this.suscribirACambiosDeCampos();

      //Inicializar visibilidad basada en valores iniciales
      // this._onGestionaStockChange(gestionaStockInicial);

   }

   private _aplicarDisableCampos(): void {
      Object.keys(this.camposConfig).forEach(nombreCampo => {
        const config = this.camposConfig[nombreCampo];
        const control = this.datoGroup.get(nombreCampo);
    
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
         'gestionaStock', 
         'stockNegativo', 
      ] as const).forEach(flagName => {
         this.datoGroup.get(flagName)?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
         ).subscribe(value => {
            this.#formService.actualizarDatoFlag(flagName, value);
            if (flagName === 'gestionaStock') {
               // this._onGestionaStockChange(value);
            }
         });
      });

      // Suscripción para campos directos del producto
      ([
         'stock', 
         'stkMinimo', 
         'stkMaximo',
         'unidCompra', 
         'unidVenta', 
         'factor',
         'ubicacion',
         'peso',
         'volumen',

      ] as const).forEach(fieldName => {
         this.datoGroup.get(fieldName)?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
         ).subscribe(value => {
            // Si el precio es '0', trátalo como nulo para activar el validador 'required'
            const valorAEnviar = (value === 0 || value === '0') ? null : value;
            this.#formService.actualizarCampo(fieldName, valorAEnviar);

            // Si cambia el precio público o el descuento, recalcular
            // if (fieldName === 'precioPublico' || fieldName === 'descuentoMaximo') {
            //    this.calcularPublicoConDescuento();
            // }

         });
      });
   }


// ? Datos ---------------------------------------------------------------
   // private _onMayoristaChange(valor: boolean): void {

   //    const precioxMayorControl = this.datoGroup.get('precioxMayor');
   //    if (!precioxMayorControl) return;

   //    if (valor) {
   //       // Mayorista: obligatorio
   //       precioxMayorControl.setValidators([Validators.required, Validators.min(0.01)]);

   //    } else {
   //       // No mayorista: opcional y se vacía el campo
   //       precioxMayorControl.clearValidators();
   //       precioxMayorControl.setValue(null, { emitEvent: false }); // Limpiar valor si se desactiva

   //    }

   //    precioxMayorControl.updateValueAndValidity({ onlySelf: true });
   // }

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

   esDisable(nombreCampo: string): boolean {
      const config = this.camposConfig[nombreCampo];
      return !(config && config.disable === false);
   }

   esObligatorio(nombreCampo: string): boolean {
      const config = this.camposConfig[nombreCampo];
      return !(config && config.obligatorio === false);
   }


  
}