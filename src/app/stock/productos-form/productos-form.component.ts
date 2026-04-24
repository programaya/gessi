// stock/producto-form/productos-form.component.ts
import { AfterViewInit, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from "@angular/material/tabs";


// Datos
import { TIPOS_PRODUCTOS } from '../share/tipo/tipo-producto';
import {
    DatosTipoProducto,
    PlantillaTipo,
    TipoProductoId
} from '../share/tipo/tipo-stock.modelo';
import { Producto, Productos } from '@dbTabla/producto.model';
import { ProductoService } from '@dbIx/producto.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// Service
import { ProductosFormService } from './productos.form.service';
import { TipoService } from '../share/tipo/tipo-stock.service'; // Importa TipoService
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

// Pestañas de formulario de producto
import { ProductosFormGralComponent } from './form-gral/productos-form-gral.component';
import { ProductosFormPrecioComponent } from './form-precio/productos-form-precio.component';
import { ProductosFormStockComponent } from './form-stock/productos-form-stock.component';
import { ProductosFormImpComponent } from './form-imp/productos-form-imp.component';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

interface ResultadoVerificacion {
    tieneDuplicado: boolean;
    skuDuplicado: boolean;
    eanDuplicado: boolean;
}

@Component({
    selector: 'app-e-edit-product',
    imports: [
        CommonModule,
        RouterLink,
        ReactiveFormsModule,

        // Material
        MatCardModule,
        MatTabsModule,
        MatButtonModule,
        MatSelectModule,

        // Pestañas
        ProductosFormGralComponent,
        ProductosFormPrecioComponent,
        ProductosFormStockComponent,
        ProductosFormImpComponent,
        NgxWebTourModule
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
    #tipoService = inject(TipoService)
    #syncService = inject(SyncService)
    #dbService = inject(NgxIndexedDBService);
    #alertaService = inject(DipsAlertaService);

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
                    this.construyeForm();
                })
        }



    }



    ngOnDestroy(): void {
        // Cancelar suscripciones
        this._productoSub.unsubscribe();
        this._formValidSub?.unsubscribe();
        this.#formService.desRegistrarForm('stk_datos'); // desregistro form local

        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    //* Metodos
    // -----------------------------------------------------------------------------------------------------

    onTipoChange(nuevoTipo: TipoProductoId): void {

        const tipoConfig = this.tipos.find(t => t.id === nuevoTipo);
        if (tipoConfig) {
            const datoNumero = this.#tipoService.getDatosNumero(tipoConfig.datos);

            // Actualizar 'tipo' y 'datos' con los valores por defecto del nuevo tipo.
            this.#formService.actualizarProductoCompleto({
                tipo: nuevoTipo,
                datos: datoNumero
            });
        }
    }

    mostrarPestana(nombre: keyof PlantillaTipo['pestañas']): boolean {
        return this.tipoPlantilla ? this.tipoPlantilla.pestañas[nombre] : false;
    }

    inicializaForm() {
        // Asegura que el form esté inicializado antes de registrarlo, aunque vacío temporalmente
        this.datoGroup = this._formBuilder.group({
            tipo: [''], // Inicialmente vacío, se llenará en construyeForm
        });
    }

    construyeForm() {

        this.actualizaPlantilla()

        // Reiniciar el form con los valores actuales del dato
        if (this.datoGroup) {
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

    private _retornaPagAnterior() {
        this._location.back();
    }

    actualizaPlantilla(): void {
        // Analiza Cambios en productos
        this._productoSub = this.#formService.producto$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(producto => {

                console.log("PRODUCTO RECIBIDO", producto)

                // Si el tipo ha cambiado, actualizamos la plantilla
                if (producto.tipo !== this.tipoSeleccionado) {
                    this.tipoSeleccionado = producto.tipo || '';
                    const tipoConfig = this.tipos.find(t => t.id === this.tipoSeleccionado);
                    this.tipoPlantilla = tipoConfig ? tipoConfig.plantilla : null;
                    // NOTIFICAR LA PLANTILLA AL SERVICIO
                    this.#formService.setPlantillaTipo(this.tipoPlantilla);
                }
            });
    }
    // -----------------------------------------------------------------------------------------------------
    //* Alta Baja y Modificacion
    // -----------------------------------------------------------------------------------------------------


    onSave() {
        let producto = this.#formService.getProducto();

        console.log('Guardando datos...', producto);

        // Verificar si el SKU o EAN ya existen (excepto para el producto actual si es una edición)
        this._verificarDuplicados(producto).then((resultadoVerificacion) => {

            if (resultadoVerificacion.tieneDuplicado) {
                // Mostrar mensaje específico según el campo duplicado
                let mensajeError = '';
                if (resultadoVerificacion.skuDuplicado) {
                    mensajeError = 'Código SKU ya existe';
                } else if (resultadoVerificacion.eanDuplicado) {
                    mensajeError = 'Código EAN ya existe';
                } else if (resultadoVerificacion.skuDuplicado && resultadoVerificacion.eanDuplicado) {
                    mensajeError = 'Códigos SKU y EAN ya existen';
                }

                console.error('Error:', mensajeError);

                this.#alertaService.info(mensajeError, '', 5000, true);
                return; // Detener la operación de guardado
            }

            // Continuar con el proceso de guardado
            producto = this.#syncService.preparaParaSync(producto);

            if (this.datoNuevo) {
                console.log('Producto nuevo, agregando...');
                this.#dbService.add('productos', producto)
                    .subscribe((key) => {
                        console.log('key: ', key);
                        this.#syncService.notificarCambio()  //Notificacion de cambio para iniciar syncronizacion
                        this._retornaPagAnterior();
                    });
            } else {
                this.#dbService.update('productos', producto)
                    .subscribe(() => {
                        this.#syncService.notificarCambio();  // Notificación de cambio para iniciar sincronización
                        this._retornaPagAnterior();
                    });
            }
        }).catch((error) => {
            console.error('Error verificando duplicados:', error);
            // Manejar el error de verificación
        });
    }

    // Método para verificar duplicados
    private async _verificarDuplicados(producto: Producto): Promise<ResultadoVerificacion> {
        // Verificar SKU duplicado
        const skuDuplicado = await this._verificarCampoDuplicado('productos', 'skuIndex', producto.sku, producto.id);

        // Verificar EAN duplicado (si tiene EAN)
        let eanDuplicado = false;
        if (producto.ean) {
            eanDuplicado = await this._verificarCampoDuplicado('productos', 'eanIndex', producto.ean, producto.id);
        }

        return {
            tieneDuplicado: skuDuplicado || eanDuplicado,
            skuDuplicado: skuDuplicado,
            eanDuplicado: eanDuplicado
        };
    }

    // Método auxiliar para verificar si un campo ya existe
    private async _verificarCampoDuplicado(storeName: string, indexName: string, valor: string, idActual?: string): Promise<boolean> {
        if (!valor) {
            return false; // Si no hay valor, no hay duplicado
        }

        return new Promise<boolean>((resolve, reject) => {
            // Usar el índice para buscar el valor
            this.#dbService.getAllByIndex(storeName, indexName, IDBKeyRange.only(valor))
                .subscribe({
                    next: (resultados: unknown[]) => {
                        // Validar y convertir los resultados
                        const productos: Producto[] = resultados.filter((item): item is Producto => {
                            return typeof item === 'object' &&
                                item !== null &&
                                'id' in item &&
                                'sku' in item;
                        });

                        if (productos && productos.length > 0) {
                            // Si estamos editando, verificar que no sea el mismo registro
                            if (idActual) {
                                const existeOtroConMismoValor = productos.some(item => item.id !== idActual);
                                resolve(existeOtroConMismoValor);
                            } else {
                                // Si es nuevo, cualquier coincidencia es un duplicado
                                resolve(true);
                            }
                        } else {
                            resolve(false);
                        }
                    },
                    error: (error) => {
                        reject(error);
                    }
                });
        });
    }

}