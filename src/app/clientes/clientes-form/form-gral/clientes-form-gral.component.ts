/** GESSI-DEV-001: sección General de Clientes. Conserva búsqueda CUIT, validaciones,
 * etiquetas y navegación; comparte cambios en memoria y delega el guardado al padre. */
import { Component, OnInit, OnDestroy, inject, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject as RxjsSubject, takeUntil as rxjsTakeUntil, distinctUntilChanged } from 'rxjs';
import { CommonModule } from '@angular/common';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { Cliente } from '@dbTabla/clientes.model';
import { ClientesChipsComponent, Etiqueta } from '../chips-with-input/clientes-chips.component';
import { CuitService } from '@serv/arca/cuit/cuit.service';
import { responsables } from '@serv/arca/afip.interfase';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

// Importar nuevo componente y tipos
import { ClienteBusquedaComponent } from '../cliente-busqueda/cliente-busqueda.component'
import { DatosFiscales } from '@serv/arca/services/padron/padron.service'
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

import { ClientesFormService } from '../clientes.form.service';
import { Output, EventEmitter } from '@angular/core';
@Component({
    selector: 'app-clientes-form-gral', standalone: true,
    imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule,
        MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonToggleModule,
        MatSlideToggleModule, ClientesChipsComponent, ClienteBusquedaComponent, NgxWebTourModule],
    templateUrl: './clientes-form-gral.component.html',
    styleUrl: './clientes-form-gral.component.scss'
})
export class ClientesFormGralComponent implements OnInit, OnDestroy {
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


    #alertaService = inject(DipsAlertaService);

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

    readonly formService = inject(ClientesFormService);
    @Output() guardar = new EventEmitter<void>();
    readonly etiquetasFormControl = new FormControl<Etiqueta[]>([], { nonNullable: true });

    constructor() { }

    /** Publica exclusivamente campos generales; nunca modifica saldo ni flags. */
    private publicar(): void {
        const valores = this.datoGroup.getRawValue();
        this.formService.actualizarGeneral({
            ...valores,
            nombres: this.esEmpresa ? '' : valores.nombres,
            apellido: this.esEmpresa ? '' : valores.apellido,
            empresa: this.esEmpresa ? valores.empresa : '',
            nombre: this.esEmpresa ? valores.empresa : `${valores.apellido || ''}, ${valores.nombres || ''}`,
            esEmpresa: this.esEmpresa,
            etiquetas: this.etiquetasFormControl.value.map(e => e.nombre)
        });
    }

    /** Solicita al padre el único guardado del formulario. */
    onSave(): void { this.guardar.emit(); }


    // -----------------------------------------------------------------------------------------------------
    //* Ciclo de Vida
    // -----------------------------------------------------------------------------------------------------

    /** Inicializa la sección cuando el padre ya cargó el cliente. */
    ngOnInit(): void {
        this.dato = this.formService.cliente;
        this.esEmpresa = (this.dato as Cliente & { esEmpresa?: boolean }).esEmpresa
            ?? this.#cuitService.esCuitEmpresa(this.dato.cuit);
        this.construyeForm();
        this.formService.registrarForm('general', this.datoGroup);
        this.datoGroup.valueChanges.pipe(rxjsTakeUntil(this._unsubscribeAll)).subscribe(() => this.publicar());
    }

    /** Libera controles registrados y suscripciones de la sección. */
    ngOnDestroy(): void {
        this.formService.desRegistrarForm('general');
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    //* Inicialización y Construcción del Formulario
    // -----------------------------------------------------------------------------------------------------

    /** Construye controles y validadores originales de General. */
    construyeForm() {
        const datosActuales = this.dato;

        // Etiquetas iniciales
        const etiquetasIniciales: Etiqueta[] = (datosActuales.etiquetas || []).map((nombre: string) => ({ nombre } as Etiqueta));

        // Categoría inicial
        this.etiquetasFormControl.setValue(etiquetasIniciales, { emitEvent: false });
        this.etiquetasFormControl.valueChanges.pipe(rxjsTakeUntil(this._unsubscribeAll)).subscribe(() => this.publicar());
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

    /** Exige razón social o nombre y apellido según el tipo de persona. */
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

    /** Mantiene la presentación de IVA sincronizada con su control. */
    private suscribirACambiosDeCampos(): void {
        // Suscribirse al cambio de 'iva' para actualizar la variable local
        this.datoGroup.get('iva')?.valueChanges.pipe(
            rxjsTakeUntil(this._unsubscribeAll),
            distinctUntilChanged()
        ).subscribe(value => {
            this.ivaSeleccionado = value;
        });
    }

    // -----------------------------------------------------------------------------------------------------
    //* Manejo del nuevo componente de búsqueda de cliente
    // -----------------------------------------------------------------------------------------------------

    /**
     * Maneja el CUIT formateado emitido por el componente hijo
     */
    onCuitFormateado(cuitFormateado: string): void {


        // Actualizar el campo CUIT del formulario padre
        this.datoGroup.get('cuit')?.setValue(cuitFormateado, { emitEvent: true });

        // Determinar si es empresa o persona física
        this.esEmpresa = this.#cuitService.esCuitEmpresa(cuitFormateado);
        this._aplicarValidadoresCondicionales(this.esEmpresa);
        this.publicar();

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
     * Maneja errores en la búsqueda de cliente
     */
    onClienteError(error: string): void {
        this.errorBusqueda = error;
        this.clienteDesdeAFIP = null;
        this.#alertaService.info(error, '', 5000, true);
    }

    /** Conserva la selección de IVA mostrada en el template. */
    onIvaChange(event: any): void {
        this.ivaSeleccionado = event.value;
    }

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
