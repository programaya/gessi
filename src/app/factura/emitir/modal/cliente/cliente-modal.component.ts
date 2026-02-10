import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

// Componentes
import { ClienteBusquedaComponent } from '@base/src/app/clientes/clientes-form/cliente-busqueda/cliente-busqueda.component'

// Servicios
import { CuitService } from '@serv/arca/cuit/cuit.service';
import { ClienteService } from '@dbIx/clientes.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

// Modelos
import { Cliente } from '@dbTabla/clientes.model';

export interface ClienteModalData {
    clienteActual?: any; // Datos del cliente ya cargado (si existe)
}

@Component({
    selector: 'app-cliente-modal',
    templateUrl: './cliente-modal.component.html',
    styleUrls: ['./cliente-modal.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,

        // Material
        MatCardModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatSlideToggleModule,

        // Componentes
        ClienteBusquedaComponent
    ]
})
export class ClienteModalComponent implements OnInit {

    clienteForm: FormGroup;
    esEmpresa: boolean = false;
    loading: boolean = false;
    clienteDesdeAFIP: any = null;

    // Responsables de IVA (para el select)
    responsables = [
        { cod: 'CF', nombre: 'Consumidor Final' },
        { cod: 'RI', nombre: 'Responsable Inscripto' },
        { cod: 'RS', nombre: 'Responsable Monotributo' },
        { cod: 'EX', nombre: 'Exento' },
        { cod: 'NC', nombre: 'No Categorizado' }
    ];

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<ClienteModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: ClienteModalData,
        private cuitService: CuitService,
        private clienteService: ClienteService,
        private alertaService: DipsAlertaService
    ) {
        this.clienteForm = this.fb.group({
            // CUIT será manejado por el componente hijo
            cuit: ['', Validators.required],

            // Datos personales
            nombres: [{ value: '', disabled: false }, []],
            apellido: [{ value: '', disabled: false }, []],
            empresa: [{ value: '', disabled: false }, []],

            // Contacto
            email: ['', [Validators.email]],
            telefono: [''],

            // Domicilio
            calle: [''],
            ciudad: [''],
            provincia: [''],
            pais: ['Argentina'],
            codPostal: [''],

            // Fiscal
            tipo: [''],
            iva: ['CF', Validators.required],
            noIngBruto: ['']
        });
    }

    ngOnInit(): void {
        // Si hay un cliente actual, cargar sus datos
        if (this.data?.clienteActual) {
            this.cargarDatosCliente(this.data.clienteActual);
        }
    }

    /**
     * Carga los datos de un cliente existente en el formulario
     */
    private cargarDatosCliente(cliente: any): void {
        const esEmpresa = cliente.empresa && cliente.empresa.trim() !== '';
        this.esEmpresa = esEmpresa;

        this.clienteForm.patchValue({
            cuit: cliente.doc || cliente.cuit || '',
            nombres: cliente.nombres || '',
            apellido: cliente.apellido || '',
            empresa: cliente.empresa || '',
            email: cliente.email || '',
            telefono: cliente.telefono || cliente.tel || '',
            calle: cliente.direccion?.calle || cliente.domicilio || '',
            ciudad: cliente.direccion?.ciudad || cliente.ciudad || '',
            provincia: cliente.direccion?.provincia || cliente.provincia || '',
            pais: cliente.direccion?.pais || 'Argentina',
            codPostal: cliente.direccion?.codPostal || cliente.codPostal || '',
            tipo: cliente.tipo || '',
            iva: cliente.iva || 'CF',
            noIngBruto: cliente.noIngBruto || ''
        });

        // Aplicar estado de campos según tipo de cliente
        this.actualizarEstadoCampos(esEmpresa);
    }

    /**
     * Maneja el CUIT formateado desde el componente de búsqueda
     */
    onCuitFormateado(cuitFormateado: string): void {
        console.log('CUIT formateado recibido:', cuitFormateado);

        // Actualizar el campo CUIT del formulario
        this.clienteForm.get('cuit')?.setValue(cuitFormateado, { emitEvent: true });

        // Determinar si es empresa o persona física
        this.esEmpresa = this.cuitService.esCuitEmpresa(cuitFormateado);
        this.actualizarEstadoCampos(this.esEmpresa);

        // Enfocar el siguiente campo
        setTimeout(() => {
            if (this.esEmpresa) {
                const empresaControl = document.querySelector('[formcontrolname="empresa"]');
                if (empresaControl) {
                    (empresaControl as HTMLElement).focus();
                }
            } else {
                const nombresControl = document.querySelector('[formcontrolname="nombres"]');
                if (nombresControl) {
                    (nombresControl as HTMLElement).focus();
                }
            }
        }, 100);
    }

    /**
     * Actualiza el estado de los campos según si es empresa o persona física
     */
    private actualizarEstadoCampos(esEmpresa: boolean): void {
        const nombresCtrl = this.clienteForm.get('nombres');
        const apellidoCtrl = this.clienteForm.get('apellido');
        const empresaCtrl = this.clienteForm.get('empresa');

        if (nombresCtrl && apellidoCtrl && empresaCtrl) {
            if (esEmpresa) {
                nombresCtrl.disable();
                apellidoCtrl.disable();
                empresaCtrl.enable();
            } else {
                nombresCtrl.enable();
                apellidoCtrl.enable();
                empresaCtrl.disable();
            }
        }
    }

    /**
     * Maneja errores desde el componente de búsqueda
     */
    onClienteError(error: string): void {
        this.alertaService.warning(error, '', 3000, true);
    }

    /**
     * Guarda los datos del cliente
     */
    guardar(): void {
        if (this.clienteForm.invalid) {
            this.alertaService.info('Por favor, complete todos los campos obligatorios.', '', 3000, true);
            return;
        }

        // Obtener valores del formulario
        const formValue = this.clienteForm.getRawValue();

        // Construir objeto cliente según el modelo de factura
        const cliente = {
            id: '', // Se generará al guardar
            nombres: formValue.nombres || '',
            apellido: formValue.apellido || '',
            empresa: formValue.empresa || '',
            tipo: formValue.tipo || (this.esEmpresa ? 'JURIDICA' : 'FISICA'),
            doc: formValue.cuit,
            email: formValue.email || '',
            telefono: formValue.telefono || '',
            direccion: {
                calle: formValue.calle || '',
                ciudad: formValue.ciudad || '',
                provincia: formValue.provincia || '',
                pais: formValue.pais || 'Argentina',
                codPostal: formValue.codPostal || ''
            },
            noIngBruto: formValue.noIngBruto || ''
        };

        // Cerrar el modal y devolver los datos
        this.dialogRef.close(cliente);
    }

    /**
     * Cancela y cierra el modal sin guardar
     */
    cancelar(): void {
        this.dialogRef.close(null);
    }

    /**
     * Manejo de tecla Enter para navegación
     */
    onFormEnter(event: Event): void {
        if (event instanceof KeyboardEvent) {
            if (event.target instanceof HTMLInputElement ||
                event.target instanceof HTMLSelectElement) {
                event.preventDefault();
            }
        }
    }
}