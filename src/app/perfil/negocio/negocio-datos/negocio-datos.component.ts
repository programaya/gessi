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
import { PerfilSucursalesComponent } from "./sucursales/sucursales.component";
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { CuentaDatosService } from '../../share/cuenta-dato.service';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

@Component({
    selector: 'app-negocio-datos',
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
        FileUploadModule,
        NgxEditorModule,
        NgFor,
        NgIf,
        CuitFormatDirective,
        CuitFormatPipe,
        PerfilSucursalesComponent,
        NgxWebTourModule
    ],
    templateUrl: './negocio-datos.component.html',
    styleUrl: './negocio-datos.component.scss'
})
export class NegocioDatosComponent implements OnInit, OnDestroy {

    //cuentaDatos: any
    //dato!: Cuentas
    datoGroup!: FormGroup
    cuentaDatos: any
    cuentaDatosOriginal: any

    // IVA
    ivaSeleccionado: any
    responsables: any = responsables
    responsablesConCuit: any = []

    facturaM: boolean = false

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

                this.facturaM = this.#cuentaDatoService.tieneDatoPorNombre(cuenta.datos, 'facturaM')

            })

        // //Traer datos
        // this.dato = this._dipsUsuarioService.getCuenta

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

        this.cuentaDatos.fiscal.cuit = this._limpiaCUIT(this.cuentaDatos.fiscal?.cuit || '')
        //     console.log('ngOnDestroy - Negocio Datos', this.cuentaDatos.fiscal?.cuit);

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
            nombre: new FormControl(),
            eslogan: new FormControl(),
            email: new FormControl(),
            fantasia: new FormControl(),
            foto: new FormControl(),

            // Direccion
            direccion: new FormGroup({
                calle: new FormControl(),
                ciudad: new FormControl(),
                provincia: new FormControl(),
                pais: new FormControl(),
                codPostal: new FormControl(),
                telefono: new FormControl(),
                web: new FormControl(),
            }),


            // Fiscal
            fiscal: new FormGroup({
                iva: new FormControl(),
                cuit: new FormControl(),
                ingBruto: new FormControl(),
                establecimiento: new FormControl(),
                sede: new FormControl(),
                inicioActividad: new FormControl(),
                percepcion: new FormControl(),
                retencion: new FormControl(),
            }),

            facturaM: new FormControl(),

        });

    }

    construyeForm() {

        if (this.datoGroup) {
            this.datoGroup.reset();
        }

        // Repormatea cuit
        if (this.cuentaDatos.fiscal?.cuit) {
            this.cuentaDatos.fiscal.cuit = this._formatCUIT(this.cuentaDatos.fiscal.cuit.toString())
        }

        // Construye el formulario
        this.datoGroup = this._formBuilder.group({
            id: [this.cuentaDatos.uid],
            nombre: [this.cuentaDatos.nombre, [Validators.required, Validators.minLength(3)]],
            email: [this.cuentaDatos.email, [Validators.required, Validators.email]],
            fantasia: [this.cuentaDatos.fantasia],
            eslogan: [this.cuentaDatos.eslogan],
            foto: [this.cuentaDatos.foto],

            // Direccion
            direccion: this._formBuilder.group({
                calle: [this.cuentaDatos.direccion?.calle ? this.cuentaDatos.direccion.calle : null],
                ciudad: [this.cuentaDatos.direccion?.ciudad ? this.cuentaDatos.direccion.ciudad : null],
                provincia: [this.cuentaDatos.direccion?.provincia ? this.cuentaDatos.direccion.provincia : null],
                pais: [this.cuentaDatos.direccion?.pais ? this.cuentaDatos.direccion.pais : null],
                codPostal: [this.cuentaDatos.direccion?.codPostal ? this.cuentaDatos.direccion.codPostal : null],
                telefono: [this.cuentaDatos.direccion?.telefono ? this.cuentaDatos.direccion.telefono : null],
                web: [this.cuentaDatos.direccion?.web ? this.cuentaDatos.direccion.web : null],
            }),

            // Fiscal
            fiscal: this._formBuilder.group({
                iva: [this.cuentaDatos.fiscal?.iva ? this.cuentaDatos.fiscal.iva : null],
                cuit: [this.cuentaDatos.fiscal?.cuit ? this.cuentaDatos.fiscal.cuit : null, [Validators.required, cuitValidator()]],
                ingBruto: [this.cuentaDatos.fiscal?.ingBruto ? this.cuentaDatos.fiscal.ingBruto : null],
                establecimiento: [this.cuentaDatos.fiscal?.establecimiento ? this.cuentaDatos.fiscal.establecimiento : null],
                sede: [this.cuentaDatos.fiscal?.sede ? this.cuentaDatos.fiscal.sede : null],
                inicioActividad: [DipsUtils.formatoFecha(this.cuentaDatos.fiscal?.inicioActividad ? this.cuentaDatos.fiscal.inicioActividad : null)],
                percepcion: [this.cuentaDatos.fiscal?.percepcion ? this.cuentaDatos.fiscal.percepcion : null],
                retencion: [this.cuentaDatos.fiscal?.retencion ? this.cuentaDatos.fiscal.retencion : null],
            }),

            facturaM: [this.cuentaDatos.facturaM],
        })

    }

    // Método para actualizar cuentaDatos desde el formulario
    private _actualizarCuentaDesdeForm(formData: any): void {
        if (!this.cuentaDatos) return;

        // Actualizar campos básicos
        this.cuentaDatos.uid = formData.id;
        this.cuentaDatos.nombre = formData.nombre;
        this.cuentaDatos.email = formData.email;
        this.cuentaDatos.fantasia = formData.fantasia;
        this.cuentaDatos.eslogan = formData.eslogan;
        this.cuentaDatos.foto = formData.foto;

        // Actualizar dirección
        this.cuentaDatos.direccion = {
            calle: formData.direccion?.calle || '',
            ciudad: formData.direccion?.ciudad || '',
            provincia: formData.direccion?.provincia || '',
            pais: formData.direccion?.pais || '',
            codPostal: formData.direccion?.codPostal || '',
            telefono: formData.direccion?.telefono || '',
            web: formData.direccion?.web || '',
        };

        // Actualizar fiscal
        this.cuentaDatos.fiscal = {
            iva: formData.fiscal?.iva || null,
            cuit: formData.fiscal?.cuit || '',
            ingBruto: formData.fiscal?.ingBruto || '',
            establecimiento: formData.fiscal?.establecimiento || '',
            sede: formData.fiscal?.sede || '',
            inicioActividad: formData.fiscal?.inicioActividad || null,
            percepcion: formData.fiscal?.percepcion || '',
            retencion: formData.fiscal?.retencion || '',
        };

        // Actualizar el flag facturaM en el campo datos
        const datosObj = this.#cuentaDatoService.getTipoObj(this.cuentaDatos.datos);
        datosObj.facturaM = formData.facturaM || false;
        this.cuentaDatos.datos = this.#cuentaDatoService.getDatosNumero(datosObj);

        console.log('cuentaDatos actualizado:', this.cuentaDatos);
    }

    onIvaChange(event: any) {
        console.log('IVA seleccionado:', event);

    }

    // Método para verificar si hay cambios
    private _hayCambios(): boolean {
        console.log('this.cuentaDatosOriginal', this.cuentaDatosOriginal)
        console.log('this.cuentaDatos', this.cuentaDatos)

        return !isEqual(this.cuentaDatosOriginal, this.cuentaDatos);
    }

    private _limpiaCUIT(input: string): number {
        // 1. Eliminar todos los guiones "-"
        // 2. Eliminar espacios en blanco (inicio y final, o todos si prefieres)
        // 3. Convertir a número
        const cleaned = input.replace(/-/g, '').trim();
        return Number(cleaned);
    }

    private _formatCUIT(digits: string): string {
        if (digits.length <= 2) return digits;
        if (digits.length <= 10) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
        return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10, 11)}`;
    }


}
