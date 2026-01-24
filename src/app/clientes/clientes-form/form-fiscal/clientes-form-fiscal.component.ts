// stock/clientes-form/form-fiscal/clientes-form-fiscal.component.ts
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
// import { Cliente } from '@dbTabla/cliente.model'
// import { ClientesFormService } from '../clientes.form.service';
// import { CATEGORIAS_CLIENTES } from '../../share/categoria/categoria-cliente';
// import { TipoService } from '../../share/tipo/tipo-service';
// import { PlantillaTipo, DatosTipoCliente, ConfiguracionCampo } from '../../share/tipo/tipo-cliente.modelo';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from "@angular/material/tooltip";

@Component({
    selector: 'app-tab-fiscal-cliente',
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
    templateUrl: './clientes-form-fiscal.component.html',
    //    styleUrl: './clientes-form-fiscal.component.scss'
})

export class ClientesFormFiscalComponent implements OnInit, OnDestroy {

    // Datos del cliente
    // datosCliente: any

    // // injectar servicio
    // #formService = inject(ClientesFormService)
    // #fb = inject(FormBuilder);
    // #cdr = inject(ChangeDetectorRef); // Inyectar ChangeDetectorRef
    // #tipoService = inject(TipoService)

    // // Propiedad para almacenar la configuración de los campos de esta pestaña
    // camposConfig: { [nombreCampo: string]: ConfiguracionCampo } = {};

    // tipoPlantilla: PlantillaTipo | null = null;

    // // Define tu FormGroup local
    // datoGroup!: FormGroup;

    // private _clienteCambio!: Subscription;

    // // Suscripciones y observables 
    // private _formValidationSub!: Subscription;
    // private _unsubscribeAll = new RxjsSubject<void>();

    // // Responsabilidades fiscales
    // responsabilidadesFiscales = [
    //     { codigo: 'CF', descripcion: 'Consumidor Final' },
    //     { codigo: 'RI', descripcion: 'Responsable Inscripto' },
    //     { codigo: 'RM', descripcion: 'Responsable Monotributo' },
    //     { codigo: 'EX', descripcion: 'Exento' },
    //     { codigo: 'NC', descripcion: 'No Categorizado' }
    // ]

    // constructor() {
    //     this._unsubscribeAll = new RxjsSubject();
    //     this.datosCliente = this.#formService.getCliente()

    // }

    // -----------------------------------------------------------------------------------------------------
    //* Ciclo de Vida
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        this.construyeForm()

        // Suscribirse a los cambios de plantilla para saber qué campos mostrar/ocultar
        // this.#formService.plantillaTipo$
        //     .pipe(rxjsTakeUntil(this._unsubscribeAll))
        //     .subscribe(plantilla => {
        //         if (plantilla && plantilla.campos['fiscal']) {
        //             this.camposConfig = plantilla.campos['fiscal'];
        //             this.#tipoService.aplicarConfiguracion(this.datoGroup, plantilla, 'fiscal', this.datosCliente);
        //             this._aplicarDisableCampos()
        //             this.#cdr.detectChanges(); // Forzar detección de cambios
        //         } else {
        //             this.camposConfig = {}; // Si no hay plantilla, se resetea
        //             this.#tipoService.aplicarConfiguracion(this.datoGroup, { pestañas: {}, campos: { fiscal: {} } }, 'fiscal', this.datosCliente);
        //             this._aplicarDisableCampos()
        //             this.#cdr.detectChanges(); // Forzar detección de cambios

        //         }
        //     });

        // // Cambios en el form
        // this._clienteCambio = this.#formService.cliente$
        //     .pipe(rxjsTakeUntil(this._unsubscribeAll))
        //     .subscribe(cliente => {
        //         console.log('[HIJO - FISCAL] Cliente recibido del servicio:', cliente);

        //         this.datosCliente = cliente;

        //         // Datos
        //         if (cliente.datos) {
        //             // Puedes manejar flags específicos de cliente aquí si los necesitas
        //         }

        //     });

    }


    ngOnDestroy(): void {
        // this._formValidationSub?.unsubscribe();

        // this._unsubscribeAll.next();
        // this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    //* Inicialización y Construcción del Formulario
    // -----------------------------------------------------------------------------------------------------

    construyeForm() {
        // const datosActuales = this.#formService.getCliente();
        // this.datosCliente = datosActuales;

        // // Inicializa o actualiza el FormGroup
        // if (!this.datoGroup) {
        //     this.datoGroup = this.#fb.group({

        //         iva: [datosActuales.iva || 'CF', [Validators.required]],
        //         cuit: [datosActuales.cuit || '', [Validators.pattern(/^\d{2}-?\d{8}-?\d{1}$/)]], // Patrón para CUIT
        //         noIngBruto: [datosActuales.noIngBruto || ''],
        //         percepcionIva: [datosActuales.percepcionIva || 0, [Validators.min(0)]],
        //         percepcionGanancias: [datosActuales.percepcionGanancias || 0, [Validators.min(0)]],
        //         ingBr: [datosActuales.ingBr || 0, [Validators.min(0)]],

        //     });

        // } else {
        //     this.datoGroup.patchValue(datosActuales, { emitEvent: false });

        // };

        // //Cambios en el estado de los campos
        // this._aplicarDisableCampos();

        // // Registrar el formulario en el servicio para la validación centralizada
        // this._formValidationSub = this.#formService.registrarForm('cli_fiscal', this.datoGroup);

        // //? Suscripción a los cambios de cada campo para notificar al servicio
        // this.suscribirACambiosDeCampos();

        // Calcular el valor inicial del descuento
    }

    private _aplicarDisableCampos(): void {
        // Object.keys(this.camposConfig).forEach(nombreCampo => {
        //     const config = this.camposConfig[nombreCampo];
        //     const control = this.datoGroup.get(nombreCampo);

        //     if (control) {
        //         if (config && config.disable === true) {
        //             control.disable({ emitEvent: false });
        //         } else {
        //             control.enable({ emitEvent: false });
        //         }

        //     }
        // });
    }

    private suscribirACambiosDeCampos(): void {

        // // Suscripción para campos directos del cliente
        // ([
        //     'iva',
        //     'cuit',
        //     'noIngBruto',
        //     'percepcionIva',
        //     'percepcionGanancias',
        //     'ingBr',
        // ] as const).forEach(fieldName => {
        //     this.datoGroup.get(fieldName)?.valueChanges.pipe(
        //         rxjsTakeUntil(this._unsubscribeAll),
        //         distinctUntilChanged()
        //     ).subscribe(value => {

        //         // Si el valor es '0', trátalo como nulo para activar el validador 'required' si aplica
        //         const valorAEnviar = (value === 0 || value === '0') ? null : value;
        //         this.#formService.actualizarCampo(fieldName, valorAEnviar);


        //     });
        // });
    }


    // -----------------------------------------------------------------------------------------------------
    //* Metodos
    // -----------------------------------------------------------------------------------------------------

    /**
     * Helper para el template HTML. Verifica si un campo debe ser visible
     * según la plantilla del tipo de cliente actual.
     * @param nombreCampo El nombre del campo a verificar.
     * @returns `true` si el campo debe ser visible, `false` en caso contrario.
     */
    // esVisible(nombreCampo: string): boolean {
    //     const config = this.camposConfig[nombreCampo];
    //     return !(config && config.visible === false);
    // }

    // soloLectura(nombreCampo: string): boolean {
    //     const config = this.camposConfig[nombreCampo];
    //     return !(config && config.soloLectura === false);
    // }

    // esDisable(nombreCampo: string): boolean {
    //     const config = this.camposConfig[nombreCampo];
    //     return !(config && config.disable === false);
    // }

    // esObligatorio(nombreCampo: string): boolean {
    //     const config = this.camposConfig[nombreCampo];
    //     return !(config && config.obligatorio === false);
    // }


}