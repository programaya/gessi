// stock/cliente-form/clientes-form.component.ts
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
//import { TIPOS_CLIENTES } from '../share/tipo/tipo-cliente';
//import {
//     DatosTipoCliente,
//     PlantillaTipo,
//     TipoClienteId
// } from '../share/tipo/tipo-cliente.modelo';

import { Cliente, Clientes } from '@dbTabla/clientes.model'
import { ClienteService } from '@dbIx/clientes.service'
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// Service
import { ClientesFormService } from './clientes-form.service'
//import { TipoService } from '../share/tipo/tipo-service'; // Importa TipoService
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

// Pestañas de formulario de cliente
import { ClientesFormGralComponent } from './form-gral/clientes-form-gral.component';
import { ClientesFormFiscalComponent } from './form-fiscal/clientes-form-fiscal.component';
//import { ClientesFormCreditoComponent } from './form-credito/clientes-form-credito.component';

interface ResultadoVerificacion {
    tieneDuplicado: boolean;
    codigoDuplicado: boolean;
    cuitDuplicado: boolean;
}

@Component({
    selector: 'app-e-edit-cliente',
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
        ClientesFormGralComponent,
        ClientesFormFiscalComponent,
        //      ClientesFormCreditoComponent
    ],
    templateUrl: './clientes-form.component.html',
    styleUrl: './clientes-form.component.scss'
})
export class ClientesFormComponent implements OnInit, OnDestroy {

    //variables
    id: any
    dato!: Cliente //= new ClienteIni();
    datoNuevo: Boolean = true
    tituloVentana: any

    datoGroup!: FormGroup

    // Servicios 
    #formService = inject(ClientesFormService)
    //#tipoService = inject(TipoService)
    #syncService = inject(SyncService)
    #dbService = inject(NgxIndexedDBService);
    #alertaService = inject(DipsAlertaService);

    // Suscripciones y Observables
    private _clienteSub!: Subscription;
    private _formValidSub: Subscription | undefined;

    private _unsubscribeAll = new Subject<void>();
    botonGuardarHabilitado$!: Observable<boolean>;

    // Tipos de Clientes
    //tipos = TIPOS_CLIENTES;
    //   tipoSeleccionado: string = '';
    //tipoPlantilla: PlantillaTipo | null = null;
    //tipoDato: DatosTipoCliente | null = null;

    constructor(
        private _route: ActivatedRoute,
        private _clienteDB: ClienteService,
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
        // this.botonGuardarHabilitado$ = this.#formService.botonGuardarHabilitado$;

        // // asigna valor de id
        // this.id = this._route.snapshot.params['id']

        // //Traer datos
        // if (this.id == 'nuevo') {    //Nuevo dato
        //     this.datoNuevo = true
        //     this.tituloVentana = "Ingresando Cliente"
        //     this.dato = new Clientes()

        //     // Inicializa
        //     this.#formService.setClienteOriginal(this.dato)
        //     this.construyeForm();

        // } else {                    //Edita dato
        //     this._clienteDB.getClienteById(this.id)
        //         .pipe(takeUntil(this._unsubscribeAll))
        //         .subscribe((item) => {
        //             console.log("ITEM TRAIDO", item)

        //             if (item == undefined) {    //Nuevo dato
        //                 this.datoNuevo = true
        //                 this.tituloVentana = "Ingresando Cliente"
        //                 this.dato = new Clientes()
        //             } else {                    //Edita dato
        //                 this.datoNuevo = false
        //                 this.tituloVentana = "Editando Cliente"
        //                 this.dato = item
        //             }

        //             // Inicializa
        //             this.#formService.setClienteOriginal(this.dato)
        //             this.construyeForm();
        //         })
        // }
    }

    ngOnDestroy(): void {
        // // Cancelar suscripciones
        // this._clienteSub?.unsubscribe();
        // this._formValidSub?.unsubscribe();
        // this.#formService.desRegistrarForm('cli_datos'); // desregistro form local

        // this._unsubscribeAll.next();
        // this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    //* Metodos
    // -----------------------------------------------------------------------------------------------------

    //? onTipoChange(nuevoTipo: TipoClienteId): void {

    //     const tipoConfig = this.tipos.find(t => t.id === nuevoTipo);
    //     if (tipoConfig) {
    //         const datoNumero = this.#tipoService.getDatosNumero(tipoConfig.datos);

    //         // Actualizar 'tipo' y 'datos' con los valores por defecto del nuevo tipo.
    //         this.#formService.actualizarClienteCompleto({
    //             tipo: nuevoTipo,
    //             datos: datoNumero
    //         });
    //     }
    // }

    // mostrarPestana(nombre: keyof PlantillaTipo['pestañas']): boolean {
    //     return this.tipoPlantilla ? this.tipoPlantilla.pestañas[nombre] : false;
    // }

    inicializaForm() {
        // Asegura que el form esté inicializado antes de registrarlo, aunque vacío temporalmente
        this.datoGroup = this._formBuilder.group({
            //            tipo: [''], // Inicialmente vacío, se llenará en construyeForm
        });
    }

    construyeForm() {

        this.actualizaPlantilla()

        // Reiniciar el form con los valores actuales del dato
        if (this.datoGroup) {
            this.datoGroup.reset();
        }

        // Construir el form con los datos del cliente y validadores
        this.datoGroup = this._formBuilder.group({
            //        tipo: [this.dato.tipo || '', Validators.required], // Asumiendo 'tipo' necesita validación
        });

        // Registrar el FormGroup padre en el servicio
        if (this._formValidSub) {
            this._formValidSub.unsubscribe(); // Cancelar la anterior si existía
        }
        //       this._formValidSub = this.#formService.registrarForm('cli_datos', this.datoGroup); //Registra form local
    }

    private _retornaPagAnterior() {
        this._location.back();
    }

    actualizaPlantilla(): void {
        //?
        // // Analiza Cambios en clientes
        // this._clienteSub = this.#formService.cliente$
        //     .pipe(takeUntil(this._unsubscribeAll))
        //     .subscribe(cliente => {

        //         console.log("CLIENTE RECIBIDO", cliente)

        //         // Si el tipo ha cambiado, actualizamos la plantilla
        //         if (cliente.tipo !== this.tipoSeleccionado) {
        //             this.tipoSeleccionado = cliente.tipo || '';
        //             const tipoConfig = this.tipos.find(t => t.id === this.tipoSeleccionado);
        //             this.tipoPlantilla = tipoConfig ? tipoConfig.plantilla : null;
        //             // NOTIFICAR LA PLANTILLA AL SERVICIO
        //             this.#formService.setPlantillaTipo(this.tipoPlantilla);
        //         }
        //     });
    }
    // -----------------------------------------------------------------------------------------------------
    //* Alta Baja y Modificacion
    // -----------------------------------------------------------------------------------------------------


    onSave() {
        // let cliente = this.#formService.getCliente();

        // console.log('Guardando datos...', cliente);

        // // Verificar si el código o CUIT ya existen (excepto para el cliente actual si es una edición)
        // this._verificarDuplicados(cliente).then((resultadoVerificacion) => {
        //     if (resultadoVerificacion.tieneDuplicado) {
        //         // Mostrar mensaje específico según el campo duplicado
        //         let mensajeError = '';
        //         if (resultadoVerificacion.codigoDuplicado) {
        //             mensajeError = 'Código ya existe';
        //         } else if (resultadoVerificacion.cuitDuplicado) {
        //             mensajeError = 'CUIT ya existe';
        //         } else if (resultadoVerificacion.codigoDuplicado && resultadoVerificacion.cuitDuplicado) {
        //             mensajeError = 'Códigos y CUIT ya existen';
        //         }

        //         console.error('Error:', mensajeError);

        //         this.#alertaService.info(mensajeError, '', 5000, true);
        //         return; // Detener la operación de guardado
        //     }

        //     // Continuar con el proceso de guardado
        //     cliente = this.#syncService.preparaParaSync(cliente);

        //     if (this.datoNuevo) {
        //         console.log('Cliente nuevo, agregando...');
        //         this.#dbService.add('clientes', cliente)
        //             .subscribe((key) => {
        //                 console.log('key: ', key);
        //                 this._retornaPagAnterior();
        //             });
        //     } else {
        //         this.#dbService.update('clientes', cliente)
        //             .subscribe(() => {
        //                 this._retornaPagAnterior();
        //             });
        //     }
        // }).catch((error) => {
        //     console.error('Error verificando duplicados:', error);
        //     // Manejar el error de verificación
        // });
    }

    // Método para verificar duplicados
    private async _verificarDuplicados(cliente: Cliente): Promise<ResultadoVerificacion> {
        // Verificar código duplicado
        const codigoDuplicado = await this._verificarCampoDuplicado('clientes', 'codigoIndex', cliente.codigo, cliente.id);

        // Verificar CUIT duplicado (si tiene CUIT)
        let cuitDuplicado = false;
        if (cliente.cuit) {
            cuitDuplicado = await this._verificarCampoDuplicado('clientes', 'cuitIndex', cliente.cuit, cliente.id);
        }

        return {
            tieneDuplicado: codigoDuplicado || cuitDuplicado,
            codigoDuplicado: codigoDuplicado,
            cuitDuplicado: cuitDuplicado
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
                        const clientes: Cliente[] = resultados.filter((item): item is Cliente => {
                            return typeof item === 'object' &&
                                item !== null &&
                                'id' in item &&
                                'codigo' in item;
                        });

                        if (clientes && clientes.length > 0) {
                            // Si estamos editando, verificar que no sea el mismo registro
                            if (idActual) {
                                const existeOtroConMismoValor = clientes.some(item => item.id !== idActual);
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