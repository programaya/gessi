import { Component, inject, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { Location, NgFor, NgIf } from '@angular/common';

import {
    FormBuilder,
    FormControl,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators
} from '@angular/forms';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonToggleModule, MatButtonToggleChange } from '@angular/material/button-toggle';

//Datos
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { Cuentas } from '@dbTabla/cuenta.model'
import { DipsUtils } from '@comun/utils'

import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';

import { FileUploadModule } from '@iplab/ngx-file-upload';
import { NgxEditorModule } from 'ngx-editor';
import { es } from '@faker-js/faker';
import { isEqual } from 'lodash';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { responsables } from '@serv/arca/afip.interfase';
//import { AllProjectsComponent } from '@base/src/app/common/service/arca/afip.interfase';
//import { AllProjectsComponent } from' '@base/src/app/common/service/alerta/dips-alerta.service';

// CUIT
import { CuitFormatDirective } from '@serv/arca/cuit/cuit-format.directive';
import { CuitFormatPipe } from '@serv/arca/cuit/cuit-format.pipe';
import { cuitValidator } from '@serv/arca/cuit/cuit.validator';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CuentaDatosService } from '@dbTabla/cuenta-datos.service'
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

@Component({
    selector: 'app-negocio-otro',
    imports: [
        MatCardModule,
        MatButtonModule,
        MatMenuModule,
        ReactiveFormsModule,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatSlideToggleModule,
        MatButtonToggleModule,
        FileUploadModule,
        NgxEditorModule,
        NgFor,
        NgIf,
        CuitFormatDirective,
        CuitFormatPipe,
        NgxWebTourModule
    ],
    templateUrl: './negocio-otro.component.html',
    styleUrl: './negocio-otro.component.scss'
})
export class NegocioOtroComponent implements OnInit, OnDestroy {

    //cuentaDatos: any
    //dato!: Cuentas
    datoGroup!: FormGroup
    cuentaDatos: any
    cuentaDatosOriginal: any

    // IVA
    ivaSeleccionado: any
    responsables: any = responsables
    responsablesConCuit: any = []

    _facturaM: boolean = false
    _esTicket: boolean = false

    private _unsubscribeAll = new Subject<void>();

    // injectar servicio
    #cuentaDatoService = inject(CuentaDatosService)

    constructor(
        //public themeService: CustomizerSettingsService,
        private _usuarioService: DipsUsuarioService,
        private _formBuilder: FormBuilder,
        private _location: Location,
        private _alerta: DipsAlertaService
    ) {
        // Dato original
        this.cuentaDatosOriginal = this._usuarioService.getCuenta
        console.log("****this.cuentaDatosOriginal", this.cuentaDatosOriginal)
    }

    // -----------------------------------------------------------------------------------------------------
    //* Ciclo de Vida
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        this.inicializaForm();

        // Datos de cuenta
        this._usuarioService.cuenta$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((cuenta) => {
                this.cuentaDatos = cuenta

                this.cuentaDatos.nombre = this.cuentaDatos.nombre.trim()
                this.cuentaDatos.email = this.cuentaDatos.email.trim()
                this.cuentaDatos.busqueda = DipsUtils.buscaNombreMail(this.cuentaDatos.nombre, this.cuentaDatos.email)
            })

        // //Traer datos
        // this.dato = this._dipsUsuarioService.getCuenta

        this._facturaM = this.#cuentaDatoService.hasFlag(this.cuentaDatos.datos, '2');
        this._esTicket = this.#cuentaDatoService.hasFlag(this.cuentaDatos.datos, '1');

        // Construye el formulario
        this.construyeForm();

        // Suscribirse a los cambios del formulario
        this.datoGroup.valueChanges
            .pipe(
                takeUntil(this._unsubscribeAll),
                debounceTime(300), // Espera 300ms después del último cambio
                distinctUntilChanged((prev, curr) => isEqual(prev, curr)) // Solo emite si el valor es diferente
            )
            .subscribe(formData => {
                console.log('Formulario cambió:', formData);
                //this._usuarioService.setCuenta(formData);
                // Actualizar cuentaDatos con los valores del formulario
                this._actualizarCuentaDesdeForm(formData);
            });

        this.filtrarResponsablesConCuit();


    }

    ngOnDestroy(): void {

        // Datos invalidos
        if (this.datoGroup.invalid) {
            const cuitControl = this.datoGroup.get('fiscal.cuit'); // Asegúrate de que el nombre del control sea 'cuit'

            // Verificar si hay campos requeridos vacíos (prioridad más alta)
            const hasRequiredErrors = Object.keys(this.datoGroup.controls).some(key => {
                const control = this.datoGroup.get(key);
                return control?.hasError('required') && control?.touched; // o solo control?.invalid si no te importa touched
            });

            if (hasRequiredErrors) {
                // Mostrar mensaje genérico si faltan campos obligatorios
                this._alerta.danger("Faltan datos obligatorios de la Empresa", "", 5000, true);

            } else if (cuitControl?.hasError('cuitInvalid')) {
                // Si no hay requireds, pero el CUIT es inválido → mostrar mensaje específico
                const message = cuitControl.getError('message') || 'CUIT inválido';
                this._alerta.danger(message, "", 5000, true);

            } else {
                // Otros errores no manejados (opcional)
                this._alerta.danger("Hay errores en el formulario", "", 5000, true);
            }
        }

        // Si hay cambios, salvar
        // console.log('Comparando datos para salvar - Negocio Datos', this._hayCambios());
        // if (this._hayCambios()) {
        //     console.log('Hay cambios - Negocio Datos', this.cuentaDatos);
        this._usuarioService.salvaCuenta(this.cuentaDatos) // salvaCuenta
        //        }

        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    private _retornaPagAnterior() {
        this._location.back();
    }

    filtrarResponsablesConCuit() {
        this.responsablesConCuit = this.responsables.filter(
            (responsable: any) => responsable.cuit === true
        );
    }

    // -----------------------------------------------------------------------------------------------------
    //* Metodos
    // -----------------------------------------------------------------------------------------------------

    inicializaForm() {
        this.datoGroup = new FormGroup({
            id: new FormControl(),
            // facturaM: new FormControl(),

        });

    }

    construyeForm() {

        if (this.datoGroup) {
            this.datoGroup.reset();
        }

        // Repormatea cuit

        // Construye el formulario
        this.datoGroup = this._formBuilder.group({
            id: [this.cuentaDatos.uid],
            facturaM: [this._facturaM],
            esTicket: [this._esTicket],
        })

    }

    cambioFacturaM(event: MatSlideToggleChange): void {
        const nuevoEstado = event.checked; // true o false
        // this.miLogica(nuevoEstado);
        this.cuentaDatos.datos = this.#cuentaDatoService.toggleFlag(this.cuentaDatos.datos, 2);


    }

    impresoraAncho(event: MatButtonToggleChange): void {
        if (event.value === 'Standard') {
            this.cuentaDatos.datos = this.#cuentaDatoService.clearFlag(this.cuentaDatos.datos, 1) // Limpia el flag de impresoraTicket
        } else {
            this.cuentaDatos.datos = this.#cuentaDatoService.setFlag(this.cuentaDatos.datos, 1) // Activa el flag de impresoraTicket
        }
    }

    // Método para actualizar cuentaDatos desde el formulario
    private _actualizarCuentaDesdeForm(formData: any): void {
        if (!this.cuentaDatos) return;

        // Actualizar campos básicos
        this.cuentaDatos.uid = formData.id;

        // Actualizar el flag facturaM en el campo datos
        //        this.facturaM = formData.facturaM || false;
        //       this.facturaM = this.#cuentaDatoService.toggleFlag(this.cuentaDatos.datos, this.#cuentaDatoService.getFlagPorNombre('facturaM'), formData.facturaM || false);

        console.log('cuentaDatos actualizado:', this.cuentaDatos);
    }



    // Método para verificar si hay cambios
    private _hayCambios(): boolean {
        console.log('this.cuentaDatosOriginal', this.cuentaDatosOriginal)
        console.log('this.cuentaDatos', this.cuentaDatos)

        return !isEqual(this.cuentaDatosOriginal, this.cuentaDatos);
    }

}
