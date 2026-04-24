import { Component, OnInit, OnDestroy, inject, ViewChild, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { Subject as RxjsSubject, takeUntil as rxjsTakeUntil, distinctUntilChanged, take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';

// Material
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { CuitFormatPipe } from '@serv/arca/cuit/cuit-format.pipe';
import { Clientes, Cliente } from '@dbTabla/clientes.model';
import { ClientesChipsComponent, Etiqueta } from './chips-with-input/clientes-chips.component';
import { CuitService } from '@serv/arca/cuit/cuit.service';
import { responsables } from '@serv/arca/afip.interfase';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { ClienteService } from '@dbIx/clientes.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service';

// Importar nuevo componente y tipos
import { ClienteBusquedaComponent } from './cliente-busqueda/cliente-busqueda.component'
import { DatosFiscales } from '@serv/arca/services/padron/padron.service'
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

// Interfaz para el resultado de verificación de duplicados
interface ResultadoVerificacion {
    tieneDuplicado: boolean;
    cuitDuplicado: boolean;
}

@Component({
    selector: 'app-clientes-form',
    standalone: true,
    imports: [
        ReactiveFormsModule,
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

        ClientesChipsComponent,
        ClienteBusquedaComponent, // Nuevo componente
        NgxWebTourModule
    ],
    templateUrl: './clientes-form.component.html',
    styleUrls: ['./clientes-form.component.scss']
})
export class ClientesFormComponent implements OnInit, OnDestroy {

    // Eliminar @ViewChild del input CUIT (ya no se usa)
    // @ViewChild('cuitInput') cuitInput!: ElementRef<HTMLInputElement>;

    // Nuevos @ViewChildren para navegación con Enter
    @ViewChildren('apellidoInput, emailInput, telInput, domicilioInput, ciudadInput, provinciaInput, codPostalInput, ivaInput, categoriaInput, etiquetasInput, activoInput')
    formInputs!: QueryList<ElementRef>;

    // Variables de estado
    id: string | 'nuevo' | undefined;
    dato!: Cliente;
    datoNuevo: boolean = true;
    tituloVentana: string = '';

    esEmpresa: boolean = false;
    clienteDesdeAFIP: DatosFiscales | null = null; // Cliente obtenido de AFIP
    errorBusqueda: string | null = null;

    // Formulario principal
    datoGroup!: FormGroup;

    // Servicios
    #fb = inject(FormBuilder);
    #route = inject(ActivatedRoute);
    #router = inject(Router);
    #location = inject(Location);
    #clienteDB = inject(ClienteService);
    #dbService = inject(NgxIndexedDBService);
    #alertaService = inject(DipsAlertaService);
    #syncService = inject(SyncService);
    #cuitService = inject(CuitService);

    // Suscripciones y observables
    private _unsubscribeAll = new RxjsSubject<void>();

    // Categorías de Clientes
    categorias = [
        'Consumidor Final',
        'Minorista',
        'Mayorista',
        'Distribuidor'
    ];

    // IVA
    ivaSeleccionado: any;
    responsables: any = responsables;

    constructor() { }

    // -----------------------------------------------------------------------------------------------------
    //* Ciclo de Vida
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {
        this.id = this.#route.snapshot.params['id'];

        if (this.id === 'nuevo') {
            // Nuevo cliente
            this.datoNuevo = true;
            this.tituloVentana = 'Ingresando Cliente';
            this.dato = new Clientes();
            this.construyeForm();
        } else {
            // Editar cliente existente
            this.#clienteDB.getClienteById(this.id!)
                .pipe(rxjsTakeUntil(this._unsubscribeAll))
                .subscribe({
                    next: (item) => {
                        if (!item) {
                            console.error('Cliente no encontrado');
                            this.#location.back();
                            return;
                        }
                        this.datoNuevo = false;
                        this.tituloVentana = 'Editando Cliente';
                        this.dato = item;
                        this.construyeForm();
                    },
                    error: (err) => {
                        console.error('Error al cargar cliente:', err);
                        this.#location.back();
                    }
                });
        }
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    //* Inicialización y Construcción del Formulario
    // -----------------------------------------------------------------------------------------------------

    construyeForm() {
        const datosActuales = this.dato;

        // Etiquetas iniciales
        const etiquetasIniciales: Etiqueta[] = (datosActuales.etiquetas || []).map((nombre: string) => ({ nombre } as Etiqueta));

        // Categoría inicial
        const categoriaInicial = datosActuales.categoria || '';

        // Inicializar FormGroup
        this.datoGroup = this.#fb.group({
            cuit: [datosActuales.cuit || '', Validators.required],
            nombres: [datosActuales.nombres || '', !this.esEmpresa ? [] : [Validators.required]],
            apellido: [datosActuales.apellido || '', !this.esEmpresa ? [] : [Validators.required]],
            empresa: [datosActuales.empresa || '', this.esEmpresa ? [Validators.required] : []],
            email: [datosActuales.email || '', [Validators.email]],
            tel: [datosActuales.tel || ''],
            domicilio: [datosActuales.domicilio || ''],
            ciudad: [datosActuales.ciudad || ''],
            provincia: [datosActuales.provincia || ''],
            codPostal: [datosActuales.codPostal || ''],
            iva: [datosActuales.iva || '', Validators.required],
            categoria: [categoriaInicial],
            activo: [datosActuales.activo ?? true],
        });

        // Aplicar validadores condicionales iniciales
        this._aplicarValidadoresCondicionales(this.esEmpresa);

        // Suscribirse a cambios para actualizar validadores y manejar lógica
        this.suscribirACambiosDeCampos();

        // Inicializar valor de IVA seleccionado si existe
        if (datosActuales.iva) {
            this.ivaSeleccionado = datosActuales.iva;
        }
    }

    private _aplicarValidadoresCondicionales(esEmpresa: boolean): void {
        const nombresControl = this.datoGroup.get('nombres');
        const apellidoControl = this.datoGroup.get('apellido');
        const empresaControl = this.datoGroup.get('empresa');

        if (nombresControl && apellidoControl && empresaControl) {
            if (esEmpresa) {
                nombresControl.clearValidators();
                apellidoControl.clearValidators();
                empresaControl.setValidators([Validators.required]);
            } else {
                nombresControl.setValidators([Validators.required]);
                apellidoControl.setValidators([Validators.required]);
                empresaControl.clearValidators();
            }
            nombresControl.updateValueAndValidity();
            apellidoControl.updateValueAndValidity();
            empresaControl.updateValueAndValidity();
        }
    }

    private suscribirACambiosDeCampos(): void {
        // Suscribirse al cambio de 'iva' para actualizar la variable local
        this.datoGroup.get('iva')?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
        ).subscribe(value => {
            this.ivaSeleccionado = value;
        });
    }

    get etiquetasFormControl(): FormControl<Etiqueta[] | null> {
        return new FormControl<Etiqueta[]>([]);
    }

    // -----------------------------------------------------------------------------------------------------
    //* Manejo del nuevo componente de búsqueda de cliente
    // -----------------------------------------------------------------------------------------------------

    /**
     * Maneja el CUIT formateado emitido por el componente hijo
     */
    onCuitFormateado(cuitFormateado: string): void {
        console.log('CUIT formateado recibido del hijo:', cuitFormateado);

        // Actualizar el campo CUIT del formulario padre
        this.datoGroup.get('cuit')?.setValue(cuitFormateado, { emitEvent: true });

        // Determinar si es empresa o persona física
        this.esEmpresa = this.#cuitService.esCuitEmpresa(cuitFormateado);
        this._aplicarValidadoresCondicionales(this.esEmpresa);

        // this.esEmpresa = this.#cuitService.esPersonaJuridica(cuitFormateado);
        // this._aplicarValidadoresCondicionales(this.esEmpresa);

        // Actualizar campos del formulario con datos de AFIP
        //    this.actualizarCamposDesdeAFIP(cuitFormateado);

        // Enfocar el siguiente campo (nombres o empresa)
        setTimeout(() => {
            if (this.esEmpresa) {
                // Enfocar empresa
                const empresaControl = document.querySelector('[formcontrolname="empresa"]');
                if (empresaControl) {
                    (empresaControl as HTMLElement).focus();
                }
            } else {
                // Enfocar nombres
                const nombresControl = document.querySelector('[formcontrolname="nombres"]');
                if (nombresControl) {
                    (nombresControl as HTMLElement).focus();
                }
            }
        }, 100);
    }

    /**
     * Maneja la selección de un cliente desde el componente de búsqueda
     */
    // onClienteSeleccionado(cliente: DatosFiscales): void {
    //     this.errorBusqueda = null;
    //     this.clienteDesdeAFIP = cliente;

    //     console.log('Cliente seleccionado desde AFIP:', cliente);

    //     // Actualizar el campo CUIT del formulario
    //     this.datoGroup.get('cuit')?.setValue(cliente.numeroDocumento);

    //     // Verificar cuit duplicado
    //     const cuitDuplicado = this._cuitDuplicado(cliente.numeroDocumento);
    //     if (cuitDuplicado) {
    //         return; // Detener la operación
    //     }

    //     // Determinar si es empresa o persona física
    //     this.esEmpresa = this.esPersonaJuridica(cliente);
    //     this._aplicarValidadoresCondicionales(this.esEmpresa);

    //     // Actualizar campos del formulario con datos de AFIP
    //     this.actualizarCamposDesdeAFIP(cliente);

    //     // Enfocar el siguiente campo (nombres o empresa)
    //     setTimeout(() => {
    //         if (this.esEmpresa) {
    //             // Enfocar empresa
    //             const empresaControl = document.querySelector('[formcontrolname="empresa"]');
    //             if (empresaControl) {
    //                 (empresaControl as HTMLElement).focus();
    //             }
    //         } else {
    //             // Enfocar nombres
    //             const nombresControl = document.querySelector('[formcontrolname="nombres"]');
    //             if (nombresControl) {
    //                 (nombresControl as HTMLElement).focus();
    //             }
    //         }
    //     }, 100);
    // }

    /**
     * Maneja errores en la búsqueda de cliente
     */
    onClienteError(error: string): void {
        this.errorBusqueda = error;
        this.clienteDesdeAFIP = null;
        this.#alertaService.info(error, '', 5000, true);
    }

    /**
     * Determina si el cliente es persona jurídica
     */
    // private esPersonaJuridica(cliente: DatosFiscales): boolean {
    //     return cliente.tipoPersona?.toUpperCase() === 'JURIDICA' ||
    //         cliente.tipoClave === 'CUIT';
    // }

    /**
     * Actualiza los campos del formulario con datos de AFIP
     */
    private actualizarCamposDesdeAFIP(cliente: DatosFiscales): void {
        // Nombres y apellido para persona física
        if (!this.esEmpresa) {
            if (cliente.nombre) {
                this.datoGroup.get('nombres')?.setValue(cliente.nombre);
            }
            if (cliente.apellido) {
                this.datoGroup.get('apellido')?.setValue(cliente.apellido);
            }
        } else {
            // Empresa para persona jurídica
            if (cliente.razonSocial) {
                this.datoGroup.get('empresa')?.setValue(cliente.razonSocial);
            }
        }

        // Domicilio
        if (cliente.domicilioFiscal) {
            const dom = cliente.domicilioFiscal;
            if (dom.direccion) {
                this.datoGroup.get('domicilio')?.setValue(dom.direccion);
            }
            if (dom.localidad) {
                this.datoGroup.get('ciudad')?.setValue(dom.localidad);
            }
            if (dom.provincia) {
                this.datoGroup.get('provincia')?.setValue(dom.provincia);
            }
            if (dom.codPostal) {
                this.datoGroup.get('codPostal')?.setValue(dom.codPostal);
            }
        }

        // Condición IVA
        if (cliente.condicionIVA) {
            const ivaCod = this.obtenerCodigoIVA(cliente.condicionIVA);
            if (ivaCod) {
                this.datoGroup.get('iva')?.setValue(ivaCod);
                this.ivaSeleccionado = ivaCod;
            }
        }
    }

    /**
     * Obtiene el código de IVA según la descripción
     */
    private obtenerCodigoIVA(condicionIVA: string): string | null {
        const match = this.responsables.find((r: any) =>
            r.nombre.toLowerCase().includes(condicionIVA.toLowerCase())
        );
        return match ? match.cod : null;
    }


    // -----------------------------------------------------------------------------------------------------
    //* Métodos existentes adaptados
    // -----------------------------------------------------------------------------------------------------

    /**
     * Método adaptado - ahora se llama desde onClienteSeleccionado
     */
    private _cuitDuplicado(cuit: string): boolean {
        if (!cuit) {
            return false;
        }

        this._verificarCampoDuplicado('clientes', 'cuitIndex', cuit, this.dato.id)
            .then((cuitDuplicado) => {
                if (cuitDuplicado) {
                    this.#alertaService.info('CUIT ya existe.', '', 5000, true);
                    return true;
                }
                return false;
            })
            .catch(error => {
                console.error('Error verificando duplicado:', error);
                return false;
            });

        return false;
    }

    onIvaChange(event: any): void {
        this.ivaSeleccionado = event.value;
    }

    // -----------------------------------------------------------------------------------------------------
    //* Alta, Baja y Modificación
    // -----------------------------------------------------------------------------------------------------

    onSave() {
        if (this.datoGroup.invalid) {
            this.#alertaService.info('Por favor, complete todos los campos obligatorios.', '', 5000, true);
            return;
        }

        // Obtener valores del formulario
        let formData = this.datoGroup.value;
        let nombre = '';

        if (this.esEmpresa == undefined) {
            this.esEmpresa = false
        }

        // Limpiar campos no utilizados
        if (!this.esEmpresa) {
            formData.empresa = null;
            nombre = `${formData.apellido || ''}, ${formData.nombres || ''}`;
        } else {
            formData.nombres = null;
            formData.apellido = null;
            nombre = formData.empresa || '';
        }

        // Crear objeto cliente con valores del formulario y valores originales
        let clienteParaGuardar: Cliente = {
            ...this.dato,
            id: this.dato.id,
            cuit: formData.cuit,
            esEmpresa: this.esEmpresa,
            nombres: formData.nombres,
            apellido: formData.apellido,
            empresa: formData.empresa,
            nombre: nombre,
            email: formData.email,
            tel: formData.tel,
            domicilio: formData.domicilio,
            ciudad: formData.ciudad,
            provincia: formData.provincia,
            codPostal: formData.codPostal,
            iva: formData.iva,
            categoria: formData.categoria,
            activo: formData.activo,
            etiquetas: this.dato.etiquetas || [],
        };

        // Verificar cuit duplicado
        const cuitDuplicado = this._cuitDuplicado(clienteParaGuardar.cuit || '');
        if (cuitDuplicado) {
            return; // Detener la operación de guardado
        }

        // Preparar para sincronización si aplica
        clienteParaGuardar = this.#syncService.preparaParaSync(clienteParaGuardar);

        if (this.datoNuevo) {
            console.log('Cliente nuevo, agregando...', clienteParaGuardar);
            this.#dbService.add('clientes', clienteParaGuardar)
                .subscribe({
                    next: (key) => {
                        console.log('Cliente agregado con key: ', key);
                        this.#syncService.notificarCambio(); // Notificación de cambio para iniciar sincronización
                        this.#location.back();
                    },
                    error: (error) => {
                        console.error('Error al agregar cliente:', error);
                        this.#alertaService.info('Error al guardar el cliente.', '', 5000, true);
                    }
                });
        } else {
            console.log('Cliente existente, actualizando...', clienteParaGuardar);
            this.#dbService.update('clientes', clienteParaGuardar)
                .subscribe({
                    next: () => {
                        console.log('Cliente actualizado.');
                        this.#syncService.notificarCambio(); // Notificación de cambio para iniciar sincronización
                        this.#location.back();
                    },
                    error: (error) => {
                        console.error('Error al actualizar cliente:', error);
                        this.#alertaService.info('Error al guardar el cliente.', '', 5000, true);
                    }
                });
        }
    }

    // Método para verificar duplicados
    private async _verificarDuplicados(cliente: Cliente): Promise<ResultadoVerificacion> {
        const codigoDuplicado = false;
        let cuitDuplicado = false;

        if (cliente.cuit) {
            cuitDuplicado = await this._verificarCampoDuplicado('clientes', 'cuitIndex', cliente.cuit, cliente.id);
        }

        return {
            tieneDuplicado: cuitDuplicado,
            cuitDuplicado: cuitDuplicado
        };
    }

    // Método auxiliar para verificar si un campo ya existe
    private async _verificarCampoDuplicado(storeName: string, indexName: string, valor: string, idActual?: string): Promise<boolean> {
        if (!valor) {
            return false;
        }

        return new Promise<boolean>((resolve, reject) => {
            this.#dbService.getAllByIndex(storeName, indexName, IDBKeyRange.only(valor))
                .subscribe({
                    next: (resultados: unknown[]) => {
                        const clientes: Cliente[] = resultados.filter((item): item is Cliente => {
                            return typeof item === 'object' && item !== null && 'id' in item && 'cuit' in item;
                        }) as Cliente[];

                        if (clientes && clientes.length > 0) {
                            if (idActual) {
                                const existeOtroConMismoValor = clientes.some(item => item.id !== idActual);
                                resolve(existeOtroConMismoValor);
                            } else {
                                resolve(true);
                            }
                        } else {
                            resolve(false);
                        }
                    },
                    error: (error) => {
                        console.error('Error verificando duplicado:', error);
                        reject(error);
                    }
                });
        });
    }


    // -----------------------------------------------------------------------------------------------------
    //* Navegación con tecla Enter
    // -----------------------------------------------------------------------------------------------------

    /**
     * Maneja el evento Enter en el formulario para navegar entre campos
     */
    onFormEnter(event: Event): void {
        // Verificar que es un KeyboardEvent y prevenir submit
        if (event instanceof KeyboardEvent) {
            if (event.target instanceof HTMLInputElement ||
                event.target instanceof HTMLSelectElement) {
                event.preventDefault();
            }
        }
    }

    /**
     * Enfoca el siguiente campo en el formulario
     */
    focusNextField(fieldName: string): void {
        setTimeout(() => {
            const elements = this.formInputs.toArray();
            const currentIndex = elements.findIndex(el =>
                el.nativeElement === document.activeElement
            );

            if (currentIndex >= 0 && currentIndex < elements.length - 1) {
                const nextElement = elements[currentIndex + 1].nativeElement;
                if (nextElement && typeof nextElement.focus === 'function') {
                    nextElement.focus();
                }
            }
        }, 50);
    }




}