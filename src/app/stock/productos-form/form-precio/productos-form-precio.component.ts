
// productos-form-gral.component.ts
import { Component, OnInit, OnDestroy, inject, AfterViewInit } from '@angular/core';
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

export class ProductosFormPrecioComponent implements OnInit, OnDestroy {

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
   
   // Suscripciones y observables 
   private _formValidationSub!: Subscription;
   private _unsubscribeAll = new RxjsSubject<void>();

   // Datos Precios
   enDolares: boolean = false
   mayorista: boolean = false

   // IVA
   alicuotas: any = alicuotas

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
            this.enDolares = this.#datosService.tieneDatoPorNombre(producto.datos, 'enDolares');
            this.mayorista = this.#datosService.tieneDatoPorNombre(producto.datos, 'mayorista');
          }

      });

      this.inicializaForm()
      this.construyeForm()
   }

   ngOnDestroy(): void {
      this._formValidationSub?.unsubscribe();
      this.#formService.desRegistrarForm('precio');

      this._unsubscribeAll.next();
      this._unsubscribeAll.complete();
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
      });
   }

   construyeForm(){
      const datosActuales = this.#formService.getProducto();
      this.datosProducto = datosActuales;

      //? Datos Iniciales
      // Determinar el valor inicial de Mayorista
      const mayoristaInicial = this.mayorista; // Usar el valor obtenido del servicio

      // Reinicializa Form
      if (this.datoGroup) {
         // Si el form se reconstruye, desregistrar el anterior para evitar fugas
         this._formValidationSub?.unsubscribe();
         this.#formService.desRegistrarForm('precio');
         
         this.datoGroup.reset();
      }

      this.datoGroup = this.#fb.group({
         enDolares:     [this.enDolares || false],
         precioPublico: [datosActuales.precioPublico || '', [Validators.required]],
         mayorista:     [this.mayorista || false],
         precioxMayor:  [datosActuales.precioxMayor, mayoristaInicial ? [Validators.required] : null],
  
      });

      // Registrar el formulario en el servicio para la validación centralizada
      this._formValidationSub = this.#formService.registrarForm('precio', this.datoGroup);

      // Inicializar los valores anteriores con los valores iniciales
      this._valoresAnteriores = {};
      Object.keys(this.datoGroup.controls).forEach(key => {
         this._valoresAnteriores[key] = this.datoGroup.get(key)?.value;
      });

      //? Suscripción a los cambios de estado
      // --- mayorista ---
      this.datoGroup.get('mayorista')?.valueChanges
                        .pipe(
                            rxjsTakeUntil(this._unsubscribeAll),
                            distinctUntilChanged() // Solo reacciona si el valor cambia
                        )
                        .subscribe(valorMayorista => {
                           this._onMayoristaChange(valorMayorista);
                        })

      // Evita posible error de doble suscripcion                  
      if (this._formChanges) {
          this._formChanges.unsubscribe();
      }

      this._formChanges = this.datoGroup.valueChanges
                              .pipe(
                                 rxjsTakeUntil(this._unsubscribeAll),
                                 distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
                              )
                              .subscribe(formValues => {

                                 console.log("formValues: ", formValues)

                        // Si el precioPublico es cero vaciar         
                        if (this.datoGroup.get('precioPublico')?.value == '0') {
                           this.datoGroup.get('precioPublico')?.setValue(null, { emitEvent: false }); // No emitir evento para evitar loop                          
                        }        

                        // Si el precioPublico es cero vaciar         
                        if (this.datoGroup.get('precioxMayor')?.value == '0') {
                           this.datoGroup.get('precioxMayor')?.setValue(null, { emitEvent: false }); // No emitir evento para evitar loop                          
                        }        
                     

                     //? DATOS ------------------------------------------------------------
                     // Aplicar reglas antes de procesar los cambios de datos del Producto
                     const enDolares = formValues.enDolares;
                     const mayorista = formValues.mayorista;

                     // Actualizar datos del Producto
                     this.#datosService.objetoDatos.enDolares = enDolares
                     this.#datosService.objetoDatos.mayorista = mayorista
                      const datoProducto = this.#datosService.getDatosNumero(this.#datosService.objetoDatos);
                     //? fin DATOS ------------------------------------------------------------

                     // - todos los datos a actualizar
                     const datosParaActualizar = {
                                 ...formValues,
                                 datos: datoProducto,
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
                              this.#formService.actualizarCampo(key as keyof Producto, valorActual);
                           } 

                           // 4. Casos especiales: campos que afectan el campo 'datos'
                           else if (key === 'eanBalanza' || key === 'balanzaUnid' || key === 'pesoGr') {
                              // Si uno de estos campos cambia, actualizamos el campo 'datos' resultante
                               this.#formService.actualizarCampo('datos', datoProducto);
                           }
                        }
                     });         

               });

      //Inicializar visibilidad basada en valores iniciales
      this._onMayoristaChange(mayoristaInicial);
   }

// ? Datos ---------------------------------------------------------------
   private _onMayoristaChange(valor: boolean): void {

      const precioxMayorControl = this.datoGroup.get('precioxMayor');
      if (!precioxMayorControl) return;

      if (valor) {
         // Mayorista: obligatorio
         precioxMayorControl.setValidators([Validators.required]);

      } else {
         // No balanza: opcional + validador EAN-8/13
         precioxMayorControl.setValidators([]);

      }

      precioxMayorControl.updateValueAndValidity({ onlySelf: true });
   }

// ? fin Datos ---------------------------------------------------------------

   // -----------------------------------------------------------------------------------------------------
   //* Metodos
   // -----------------------------------------------------------------------------------------------------

  
}