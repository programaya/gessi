// productos-form.component.ts
import { Component, inject, OnDestroy, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { combineLatest, distinctUntilChanged, map, Observable, startWith, Subject, Subscription, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common'; // Importa Location
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { MatTabsModule } from "@angular/material/tabs";
import { TIPOS_PRODUCTOS } from '../share/tipo/tipo-producto';
import { DatosTipoProducto, PlantillaTipo } from '../share/tipo/tipo-stock.modelo';
import { Producto, Productos } from '@dbTabla/producto.model';
import { ProductoService } from '@dbIx/producto.service';
import { ProductosFormService } from './productos.form.service';
import { TipoService } from '../share/tipo/tipo-stock-service'; // Importa TipoService

// Pestañas de formulario de producto
import { ProductosFormGralComponent } from './form-gral/productos-form-gral.component';
import { ProductosFormPrecioComponent } from './form-precio/productos-form-precio.component'
import { DatosStockService } from '../share/datos/datos-stock-service';
//import { ProductosFormStockComponent } from './form-stock/productos-form-stock.component';  

@Component({
    selector: 'app-e-edit-product',
    imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatTabsModule,
    MatButtonModule,
    MatSelectModule,

    // Pestañas
    ProductosFormGralComponent,
    ProductosFormPrecioComponent,
    //ProductosFormStockComponent,
],
    templateUrl: './productos-form.component.html',
    styleUrl: './productos-form.component.scss'
})
export class ProductosFormComponent implements OnInit, OnDestroy {

    //variables
    id: any
    dato!: Producto //= new ProductoIni();
    datoNuevo: Boolean = true
    tituloVentana: any

    datoGroup!: FormGroup

    // Servicios 
    #formService = inject(ProductosFormService)
    #tipoService = inject(TipoService) // Inyecta TipoService
    #datosService = inject(DatosStockService)
    #dbService = inject(NgxIndexedDBService);

    // Suscripciones y Observables
    private _productoSub!: Subscription;
    private _formValidSub: Subscription | undefined;

    private _unsubscribeAll = new Subject<void>();
    botonGuardarHabilitado$!: Observable<boolean>;

    // Tipos de Productos
    tipos = TIPOS_PRODUCTOS;
    tipoSeleccionado: string = '';
    tipoPlantilla: PlantillaTipo | null = null;
    tipoDato: DatosTipoProducto | null = null;

    constructor(
        private _route: ActivatedRoute,
        private _productoDB: ProductoService,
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
        // Asignar el observable de Boton Salvar
         this.botonGuardarHabilitado$ = this.#formService.botonGuardarHabilitado$;

        // asigna valor de id
        this.id = this._route.snapshot.params['id']

       //Traer datos
        if (this.id == 'nuevo') {    //Nuevo dato
            this.datoNuevo = true
            this.tituloVentana = "Ingresando Producto"
            this.dato = new Productos()

            // Inicializa
            this.#formService.setProductoOriginal(this.dato)
            this.#datosService.init(this.dato.datos || 0);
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

                    // Inicializa
                    this.#formService.setProductoOriginal(this.dato)
                    this.#datosService.init(this.dato.datos || 0);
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

                    // NOTIFICAR LA PLANTILLA AL SERVICIO
                    this.#formService.setPlantillaTipo(this.tipoPlantilla);
                }
            });
    }

    ngOnDestroy(): void {
        // Cancelar suscripciones
        this._productoSub?.unsubscribe();
        this._formValidSub?.unsubscribe();
        this.#formService.desRegistrarForm('stk_datos'); // desregistro form local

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
        // Asegura que el form esté inicializado antes de registrarlo, aunque vacío temporalmente
        this.datoGroup = this._formBuilder.group({
            tipo: [''], // Inicialmente vacío, se llenará en construyeForm
        });
    }

    construyeForm(){
        // Reiniciar el form con los valores actuales del dato
        if (this.datoGroup){
        this.datoGroup.reset();
        }

        // Construir el form con los datos del producto y validadores
        this.datoGroup = this._formBuilder.group({
            tipo: [this.dato.tipo || '', Validators.required], // Asumiendo 'tipo' necesita validación
        });

        // Registrar el FormGroup padre en el servicio
        if (this._formValidSub) {
            this._formValidSub.unsubscribe(); // Cancelar la anterior si existía
        }
       this._formValidSub = this.#formService.registrarForm('stk_datos', this.datoGroup); //Registra form local
    }

    private _retornaPagAnterior(){
        this._location.back();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Alta Baja y Modificacion
  // -----------------------------------------------------------------------------------------------------

    onSave() {
        console.log('Guardando datos...');
    }

}