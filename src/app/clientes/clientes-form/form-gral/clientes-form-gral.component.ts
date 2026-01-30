// stock/clientes-form/form-gral/clientes-form-gral.component.ts
import { Component, OnInit, OnDestroy, inject, ViewChild, ElementRef } from '@angular/core';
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
import { CuitFormatPipe } from '@serv/arca/cuit/cuit-format.pipe';

//Datos
import { Cliente } from '@dbTabla/clientes.model'
import { ClientesFormService } from '../clientes-form.service'
import { ClientesChipsComponent, Etiqueta } from './chips-with-input/clientes-chips.component';
import { CuitService } from '@serv/arca/cuit/cuit.service';

import { responsables } from '@serv/arca/afip.interfase';

// import { CATEGORIAS_CLIENTES } from '../../share/categoria/categoria-cliente';
// import { TipoService } from '../../share/tipo/tipo-service';
// import { PlantillaTipo, DatosTipoCliente, ConfiguracionCampo } from '../../share/tipo/tipo-cliente.modelo';

@Component({
    selector: 'app-tab-gral-cliente',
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

        ClientesChipsComponent,
    ],
    templateUrl: './clientes-form-gral.component.html',
    //  styleUrl: './clientes-form-gral.component.scss'
})

export class ClientesFormGralComponent implements OnInit, OnDestroy {

    @ViewChild('cuitInput') cuitInput!: ElementRef<HTMLInputElement>;

    // Datos del cliente
    datosCliente: any

    // injectar servicio
    #formService = inject(ClientesFormService)
    #fb = inject(FormBuilder);
    #cuit = inject(CuitService)
    //   #tipoService = inject(TipoService)

    // Propiedad para almacenar la configuración de los campos de esta pestaña
    // camposConfig: { [nombreCampo: string]: ConfiguracionCampo } = {};

    // tipoPlantilla: PlantillaTipo | null = null;

    // Define tu FormGroup local
    datoGroup!: FormGroup;

    private _clienteCambio!: Subscription;

    // Suscripciones y observables 
    private _formValidationSub!: Subscription;
    private _unsubscribeAll = new RxjsSubject<void>();

    // Categorias de Clientes
    categorias = [
        'Consumidor-Final',
        'Minorista',
        'Mayorista',
        'Distribuidor'
    ];
    categoriaSeleccionada: string = '';

    // Datos del cliente
    esEmpresa: boolean = false
    activo: boolean = true

    // IVA
    ivaSeleccionado: any
    responsables: any = responsables


    constructor() {
        this._unsubscribeAll = new RxjsSubject();
        //       this.datosCliente = this.#formService.getCliente()
    }

    // -----------------------------------------------------------------------------------------------------
    //* Ciclo de Vida
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        // Suscribirse a los cambios de plantilla para saber qué campos mostrar/ocultar
        // this.#formService.plantillaTipo$
        //     .pipe(rxjsTakeUntil(this._unsubscribeAll))
        //     .subscribe(plantilla => {
        //         if (plantilla && plantilla.campos['general']) {
        //             this.camposConfig = plantilla.campos['general'];
        //             this.#tipoService.aplicarConfiguracion(this.datoGroup, plantilla, 'general', this.datosCliente);

        //         } else {
        //             this.camposConfig = {}; // Si no hay plantilla, se resetea
        //             this.#tipoService.aplicarConfiguracion(this.datoGroup, { pestañas: {}, campos: { general: {} } }, 'general', this.datosCliente);

        //         }
        //     });

        // Cambios en el form
        // this._clienteCambio = this.#formService.cliente$
        //     .pipe(rxjsTakeUntil(this._unsubscribeAll))
        //     .subscribe(cliente => {
        //         //     console.log('[HIJO - FormGral] Cliente recibido del servicio:', cliente);

        //         // Datos
        //         if (cliente.datos) {
        //             this.esEmpresa = this.#tipoService.tieneDatoPorNombre(cliente.datos, 'esEmpresa');
        //             this.activo = this.#tipoService.tieneDatoPorNombre(cliente.datos, 'activo');
        //         }

        //     });

        this.construyeForm()

    }

    /**
     * Helper para el template HTML. Verifica si un campo debe ser visible
     * según la plantilla del tipo de cliente actual.
     * @param nombreCampo El nombre del campo a verificar.
     * @returns `true` si el campo debe ser visible, `false` en caso contrario.
     */
    // esVisible(nombreCampo: string): boolean {
    //     // const config = this.camposConfig[nombreCampo];
    //     // return !(config && config.visible === false);
    // }

    ngOnDestroy(): void {
        this._formValidationSub?.unsubscribe();

        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    //* Inicialización y Construcción del Formulario
    // -----------------------------------------------------------------------------------------------------

    construyeForm() {
        const datosActuales = this.#formService.getCliente();
        this.datosCliente = datosActuales;

        //? Datos Iniciales
        // Etiquetas
        const etiquetasIniciales: Etiqueta[] = (datosActuales?.etiquetas || []).map((nombre: string) => ({ nombre } as Etiqueta));

        // Categorias
        const categoriaInicial = datosActuales?.categoria || '';

        // if (categoriaInicial) {
        //     const cat = this.categorias.find(c => c.id === categoriaInicial);
        //     if (cat && cat.subcategorias) {
        //         this.subcategorias = cat.subcategorias;
        //         if (subcategoriaInicial && !this.subcategorias.includes(subcategoriaInicial)) {
        //             subcategoriaInicial = '';
        //         }
        //     }
        // }

        // Determinar el valor inicial de esEmpresa
        const esEmpresaInicial = this.esEmpresa; // Usar el valor obtenido del servicio

        // Reinicializa Form
        // if (this.datoGroup) {
        //     // Si el form se reconstruye, desregistrar el anterior para evitar fugas
        //     this._formValidationSub?.unsubscribe();
        //     this.#formService.desRegistrarForm('cli_gral');

        //     this.datoGroup.reset();
        // }

        this.datoGroup = this.#fb.group({
            cuit: [datosActuales.cuit || '', Validators.required],
            esEmpresa: [esEmpresaInicial || false],
            nombres: [datosActuales.nombres || '', esEmpresaInicial ? null : [Validators.required]],
            apellido: [datosActuales.apellido || '', esEmpresaInicial ? null : [Validators.required]],
            empresa: [datosActuales.empresa || '', esEmpresaInicial ? [Validators.required] : null],
            nombre: [datosActuales.nombre || '', Validators.required],
            email: [datosActuales.email || '', [Validators.email]],
            tel: [datosActuales.tel || ''],
            domicilio: [datosActuales.domicilio || ''],
            ciudad: [datosActuales.ciudad || ''],
            provincia: [datosActuales.provincia || ''],
            codPostal: [datosActuales.codPostal || ''],
            etiquetas: [etiquetasIniciales],
            categoria: [categoriaInicial],
            activo: [this.activo || true],
        });

        // Aplicar validadores condicionales
        this._aplicarValidadoresCondicionales(esEmpresaInicial);

        // Registrar el formulario en el servicio para la validación centralizada
        //    this._formValidationSub = this.#formService.registrarForm('cli_gral', this.datoGroup);

        //? Suscripción a los cambios de cada campo para notificar al servicio
        this.suscribirACambiosDeCampos();

        //Inicializar visibilidad basada en valores iniciales
        this._onEsEmpresaChange(esEmpresaInicial);
    }

    private _aplicarValidadoresCondicionales(esEmpresa: boolean): void {
        const nombresControl = this.datoGroup.get('nombres');
        const apellidoControl = this.datoGroup.get('apellido');
        const empresaControl = this.datoGroup.get('empresa');

        if (nombresControl) {
            if (esEmpresa) {
                nombresControl.clearValidators();
                apellidoControl?.clearValidators();
                empresaControl?.setValidators([Validators.required]);
            } else {
                nombresControl.setValidators([Validators.required]);
                apellidoControl?.setValidators([Validators.required]);
                empresaControl?.clearValidators();
            }
            nombresControl.updateValueAndValidity();
            apellidoControl?.updateValueAndValidity();
            empresaControl?.updateValueAndValidity();
        }
    }

    private suscribirACambiosDeCampos(): void {
        // const camposAObservar: (keyof Cliente | keyof DatosTipoCliente)[] = [
        //     'codigo', 'nombres', 'apellido', 'empresa', 'nombre', 'email', 'tel',
        //     'domicilio', 'ciudad', 'provincia', 'codPostal', 'categoria', 'subcategoria',
        //     'activo', 'esEmpresa'
        // ];

        // Suscripción para campos que son flags de 'datos'
        (['activo', 'esEmpresa'] as const).forEach(flagName => {
            this.datoGroup.get(flagName)?.valueChanges.pipe(
                rxjsTakeUntil(this._unsubscribeAll),
                distinctUntilChanged()
            ).subscribe(value => {
                //                this.#formService.actualizarDatoFlag(flagName, value);

                // Lógica de interdependencia de flags
                if (flagName === 'esEmpresa') {
                    this._onEsEmpresaChange(value);
                }
            });
        });

        // Suscripción para campos directos del cliente
        (['cuit', 'nombres', 'apellido', 'empresa', 'nombre', 'email', 'tel',
            'domicilio', 'ciudad', 'provincia', 'codPostal', 'categoria'] as const).forEach(fieldName => {
                this.datoGroup.get(fieldName)?.valueChanges.pipe(
                    rxjsTakeUntil(this._unsubscribeAll),
                    distinctUntilChanged()
                ).subscribe(value => {
                    //                    this.#formService.actualizarCampo(fieldName, value);
                    if (fieldName === 'categoria') {
                        //                       this._onCategoriaChangeFromForm(value);
                    }
                });
            });

        // Suscripción especial para etiquetas (que es un array de objetos)
        this.datoGroup.get('etiquetas')?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged((prev, curr) => JSON.stringify(prev) === JSON.stringify(curr))
        ).subscribe((etiquetas: Etiqueta[]) => {
            const nombresEtiquetas = etiquetas.map(e => e.nombre);
            //            this.#formService.actualizarCampo('etiquetas', nombresEtiquetas);
        });
    }

    onIvaChange(event: any): void {
        this.ivaSeleccionado = event.value;
    }

    // ? esEmpresa ---------------------------------------------------------------
    private _onEsEmpresaChange(valor: boolean): void {
        this._aplicarValidadoresCondicionales(valor);
    }

    // ? fin esEmpresa ---------------------------------------------------------------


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

    dniCUIT(): void {
        const cuit = this.datoGroup.get('cuit')?.value;
        if (cuit) {
            // Aseguramos que el input pierda foco antes de abrir el diálogo
            this.cuitInput.nativeElement.blur();

            // Llamamos al servicio que manejará el diálogo
            this.#cuit.armaCUIT(cuit);

            // Esperar el CUIT generado
            this.#cuit.getCuitArmado().subscribe(async (cuit: any) => {
                this.cuitInput.nativeElement.value = cuit;
                this.datoGroup.get('cuit')?.setValue(cuit);
            });
        }

    }

    // private _onCategoriaChangeFromForm(categoriaId: string): void {
    //     // Esta lógica ahora es llamada únicamente desde la suscripción reactiva del formulario.
    //     if (categoriaId) {
    //         // const categoriaSeleccionada = this.categorias.find(c => c.id === categoriaId);
    //         // if (categoriaSeleccionada && categoriaSeleccionada.subcategorias) {
    //         //     this.subcategorias = categoriaSeleccionada.subcategorias;
    //         //     this.datoGroup.get('subcategoria')?.enable();
    //         //     if (!this.subcategorias.includes(this.datoGroup.get('subcategoria')?.value)) {
    //         //         this.datoGroup.get('subcategoria')?.setValue('');
    //         //     }
    //         // } else {
    //         //     this.subcategorias = [];
    //         //     this.datoGroup.get('subcategoria')?.disable();
    //         //     this.datoGroup.get('subcategoria')?.setValue('');
    //         // }
    //     } else {
    //         this.subcategorias = [];
    //         this.datoGroup.get('subcategoria')?.disable();
    //         this.datoGroup.get('subcategoria')?.setValue('');
    //     }
    // }
}