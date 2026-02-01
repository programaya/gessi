import { Component, OnInit, OnDestroy, inject, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { Subject as RxjsSubject, takeUntil as rxjsTakeUntil, distinctUntilChanged } from 'rxjs';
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

import { CuitFormatPipe } from '@serv/arca/cuit/cuit-format.pipe'; // Asegúrate de tener este pipe
import { Clientes, Cliente } from '@dbTabla/clientes.model'; // Asegúrate de tener este modelo
import { ClientesChipsComponent, Etiqueta } from './chips-with-input/clientes-chips.component'
import { CuitService } from '@serv/arca/cuit/cuit.service'; // Asegúrate de tener este servicio
import { responsables } from '@serv/arca/afip.interfase'; // Asegúrate de tener esta interfaz
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service'; // Asegúrate de tener este servicio
import { ClienteService } from '@dbIx/clientes.service'; // Asegúrate de tener este servicio
import { NgxIndexedDBService } from 'ngx-indexed-db'; // Asegúrate de tener este servicio
import { SyncService } from '@dbSync/sync.service'; // Asegúrate de tener este servicio

// Interfaz para el resultado de verificación de duplicados
interface ResultadoVerificacion {
    tieneDuplicado: boolean;
    codigoDuplicado: boolean;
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
    ],
    templateUrl: './clientes-form.component.html',
    styleUrls: ['./clientes-form.component.scss'] // Ruta relativa al archivo SCSS
})
export class ClientesFormComponent implements OnInit, OnDestroy {

    @ViewChild('cuitInput') cuitInput!: ElementRef<HTMLInputElement>;

    // Variables de estado
    id: string | 'nuevo' | undefined;
    dato!: Cliente;
    datoNuevo: boolean = true;
    tituloVentana: string = '';

    esEmpresa: boolean = false;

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
            this.dato = new Clientes(); // Asumiendo que Cliente() crea un objeto con valores por defecto
            this.construyeForm();
        } else {
            // Editar cliente existente
            this.#clienteDB.getClienteById(this.id!)
                .pipe(rxjsTakeUntil(this._unsubscribeAll))
                .subscribe({
                    next: (item) => {
                        if (!item) {
                            // Si no se encuentra, podría redirigir o manejar el error
                            console.error('Cliente no encontrado');
                            this.#location.back(); // O redirigir a lista
                            return;
                        }
                        this.datoNuevo = false;
                        this.tituloVentana = 'Editando Cliente';
                        this.dato = item;
                        this.construyeForm();
                    },
                    error: (err) => {
                        console.error('Error al cargar cliente:', err);
                        this.#location.back(); // Manejar error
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

        // Valor inicial de esEmpresa
        //  const esEmpresaInicial = datosActuales.esEmpresa || false;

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
            iva: [datosActuales.iva || '', Validators.required], // Suponiendo que el modelo tiene iva
            categoria: [categoriaInicial],
            activo: [datosActuales.activo ?? true], // Valor por defecto true si es indefinido
            // Campo nombre calculado o no editable directamente puede no estar aquí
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
        // Suscribirse al cambio de 'esEmpresa' para aplicar validadores condicionales
        this.datoGroup.get('esEmpresa')?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
        ).subscribe(value => {
            this._onEsEmpresaChange(value);
        });

        // Suscribirse al cambio de 'iva' para actualizar la variable local
        this.datoGroup.get('iva')?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
        ).subscribe(value => {
            this.ivaSeleccionado = value;
        });
    }

    // ? esEmpresa ---------------------------------------------------------------
    private _onEsEmpresaChange(valor: boolean): void {
        this._aplicarValidadoresCondicionales(valor);
    }
    // ? fin esEmpresa ---------------------------------------------------------------

    // Añadir la propiedad para acceder al FormControl de etiquetas
    get etiquetasFormControl(): FormControl<Etiqueta[] | null> {
        // Este campo debe estar gestionado por el componente hijo `app-cliente-chips-input`
        // Si el componente hijo no lo maneja internamente y lo necesitas aquí, debes ajustar la comunicación.
        // Por ahora, asumiremos que el componente hijo gestiona internamente su FormControl.
        // Si necesitas acceder a las etiquetas desde este padre, podrías tener que usar `@ViewChild` del componente hijo o un servicio compartido.
        // Para esta implementación simple, retornamos un FormControl vacío o null si no está en el FormGroup principal.
        // Si decides agregarlo al FormGroup principal:
        // this.datoGroup.addControl('etiquetas', this.#fb.control(etiquetasIniciales));
        // Y luego aquí:
        // return this.datoGroup.get('etiquetas') as FormControl<Etiqueta[] | null>;
        // Pero la integración con el componente hijo es más limpia si el manejo es interno.
        // Por lo tanto, este getter puede no ser directamente útil si el hijo lo gestiona.
        // La lógica de guardar debe obtener las etiquetas del componente hijo o del servicio compartido.
        // Por ahora, lo dejaremos como placeholder si se manejan internamente.
        // Si lo necesitas, debes decidir cómo compartir el control entre padre e hijo.
        // Opcional: Devolver un FormControl vacío si no se maneja aquí directamente.
        return new FormControl<Etiqueta[]>([]);
    }

    // -----------------------------------------------------------------------------------------------------
    //* Métodos
    // -----------------------------------------------------------------------------------------------------

    dniCUIT(): void {
        const cuit = this.datoGroup.get('cuit')?.value;
        if (cuit) {
            // Aseguramos que el input pierda foco antes de abrir el diálogo
            this.cuitInput.nativeElement.blur();

            // Llamamos al servicio que manejará el diálogo o la lógica de CUIT
            // Asumiendo que armaCUIT abre un diálogo y setCuitArmado lo establece
            this.#cuitService.armaCUIT(cuit);

            // Esperar el CUIT generado (esto depende de cómo esté implementado el servicio)
            // Si setCuitArmado no se llama internamente en armaCUIT, necesitarás un observable
            // o un callback para recibir el valor.
            // Por ejemplo, si tienes un observable getCuitArmado():
            /*
            this.#cuitService.getCuitArmado().pipe(
                rxjsTakeUntil(this._unsubscribeAll)
            ).subscribe((cuitGenerado: string) => {
                this.cuitInput.nativeElement.value = cuitGenerado;
                this.datoGroup.get('cuit')?.setValue(cuitGenerado);
            });
            */
            // Dado que la implementación exacta del servicio CuitService no está clara en los snippets,
            // asumiré que armaCUIT maneja internamente la actualización del campo si es necesario.
            // Si no, deberás ajustar según tu implementación real del servicio.
        }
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
        const formData = this.datoGroup.value;

        // Crear objeto cliente con valores del formulario y valores originales
        let clienteParaGuardar: Cliente = {
            ...this.dato, // Mantener propiedades originales no editadas si es necesario
            id: this.dato.id, // Si es nuevo, no asignar ID
            cuit: formData.cuit,
            esEmpresa: formData.esEmpresa,
            nombres: formData.nombres,
            apellido: formData.apellido,
            empresa: formData.empresa,
            email: formData.email,
            tel: formData.tel,
            domicilio: formData.domicilio,
            ciudad: formData.ciudad,
            provincia: formData.provincia,
            codPostal: formData.codPostal,
            iva: formData.iva,
            categoria: formData.categoria,
            activo: formData.activo,
            // Suponiendo que etiquetas se manejan internamente o se obtienen del componente hijo
            // Aquí necesitas integrar cómo se obtienen las etiquetas del app-cliente-chips-input
            // Por ejemplo, si el componente hijo tiene un método para obtener etiquetas:
            // etiquetas: this.tabFormRef?.getEtiquetas() || this.dato.etiquetas,
            // O si usas un servicio compartido o ViewChild:
            etiquetas: this.dato.etiquetas || [], // Placeholder - ajustar según integración real
        };

        // Verificar si el código o CUIT ya existen (excepto para el cliente actual si es una edición)
        this._verificarDuplicados(clienteParaGuardar).then((resultadoVerificacion) => {
            if (resultadoVerificacion.tieneDuplicado) {
                let mensajeError = '';
                if (resultadoVerificacion.codigoDuplicado && resultadoVerificacion.cuitDuplicado) {
                    mensajeError = 'Código y CUIT ya existen.';
                } else if (resultadoVerificacion.codigoDuplicado) {
                    mensajeError = 'Código ya existe.';
                } else if (resultadoVerificacion.cuitDuplicado) {
                    mensajeError = 'CUIT ya existe.';
                }
                console.error('Error:', mensajeError);
                this.#alertaService.info(mensajeError, '', 5000, true);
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
                            this.#location.back(); // Regresar a la lista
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
                            this.#location.back(); // Regresar a la lista
                        },
                        error: (error) => {
                            console.error('Error al actualizar cliente:', error);
                            this.#alertaService.info('Error al guardar el cliente.', '', 5000, true);
                        }
                    });
            }
        }).catch((error) => {
            console.error('Error verificando duplicados:', error);
            this.#alertaService.info('Error al verificar duplicados.', '', 5000, true);
        });
    }

    onCancel() {
        this.#location.back(); // Regresar a la página anterior
    }

    // Método para verificar duplicados
    private async _verificarDuplicados(cliente: Cliente): Promise<ResultadoVerificacion> {
        // Verificar código duplicado (suponiendo que tienes un campo 'codigo' y un índice 'codigoIndex')
        // Si el modelo Cliente no tiene 'codigo', omitir esta verificación o ajustarla.
        // const codigoDuplicado = await this._verificarCampoDuplicado('clientes', 'codigoIndex', cliente.codigo, cliente.id);

        // Por ahora, asumo que el 'codigo' no es obligatorio o no se verifica como duplicado en este ejemplo simple
        const codigoDuplicado = false; // Placeholder - ajustar si se verifica código

        // Verificar CUIT duplicado (si tiene CUIT)
        let cuitDuplicado = false;
        if (cliente.cuit) {
            // Asumiendo que tienes un índice 'cuitIndex' en tu base de datos IndexedDB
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
            this.#dbService.getAllByIndex(storeName, indexName, IDBKeyRange.only(valor))
                .subscribe({
                    next: (resultados: unknown[]) => {
                        // Filtrar resultados para asegurar que sean del tipo Cliente
                        const clientes: Cliente[] = resultados.filter((item): item is Cliente => {
                            return typeof item === 'object' && item !== null && 'id' in item && 'cuit' in item; // Ajusta según las propiedades mínimas
                        }) as Cliente[];

                        if (clientes && clientes.length > 0) {
                            if (idActual) {
                                // Si es edición, verificar que no sea el mismo registro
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
                        console.error('Error verificando duplicado:', error);
                        reject(error);
                    }
                });
        });
    }
}