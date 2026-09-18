// factura/emitir/modal/cliente/cliente-modal.component.ts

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
import { MatDividerModule } from '@angular/material/divider';

// Componentes
import { ClienteBusquedaComponent } from '@base/src/app/clientes/clientes-form/cliente-busqueda/cliente-busqueda.component'

// Servicios
import { CuitService } from '@serv/arca/cuit/cuit.service';
import { ClienteService } from '@dbIx/clientes.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

// Modelos
import { Cliente } from '@dbTabla/clientes.model';
import { responsables } from '@serv/arca/afip.interfase';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';
// import { ClienteFactura } from '@dbTabla/factura.model';
// import { Factura } from '@base/src/app/DBase/Modelos/factura.model';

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
        MatDividerModule,

        // Componentes
        ClienteBusquedaComponent,
        NgxWebTourModule
    ]
})
export class ClienteModalComponent implements OnInit {

    clienteForm: FormGroup;
    esEmpresa: boolean = false;
    loading: boolean = false;
    clienteDesdeAFIP: any = null;
    cargandoClienteDuplicado: boolean = false; // ← Flag para mostrar spinner

    // Responsables de IVA (para el select)
    responsables: any = responsables;


    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<ClienteModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: ClienteModalData,
        private cuitService: CuitService,
        private clienteService: ClienteService,
        private alertaService: DipsAlertaService
    ) {
        this.clienteForm = this.fb.group({
            id: [''],
            // CUIT será manejado por el componente hijo
            cuit: ['', Validators.required],

            // Datos personales
            nombres: [''],
            apellido: [''],
            empresa: [{ value: '', disabled: true }], // Deshabilitado por defecto

            // Contacto
            email: ['', [Validators.email]],
            telefono: [''],

            // Domicilio
            domicilio: [''],
            ciudad: [''],
            provincia: [''],
            pais: ['Argentina'],
            codPostal: [''],

            // Fiscal
            iva: ['', Validators.required],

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
        // ✅ Validar que el CUIT exista antes de usarlo
        const cuit = cliente.doc || cliente.cuit || '';

        if (cuit) {
            const esEmpresa = this.cuitService.esCuitEmpresa(cuit);
            this.esEmpresa = esEmpresa;
        } else {
            this.esEmpresa = false;
            console.warn('Cliente sin CUIT/CUIL definido');
        }

        this.clienteForm.patchValue({
            cuit: cuit,
            nombres: cliente.nombres || '',
            apellido: cliente.apellido || '',
            empresa: cliente.empresa || '',
            email: cliente.email || '',
            telefono: cliente.telefono || cliente.tel || '',
            domicilio: cliente.direccion?.domicilio || cliente.domicilio || '',
            ciudad: cliente.direccion?.ciudad || cliente.ciudad || '',
            provincia: cliente.direccion?.provincia || cliente.provincia || '',
            pais: cliente.direccion?.pais || 'Argentina',
            codPostal: cliente.direccion?.codPostal || cliente.codPostal || '',
            iva: cliente.iva || '',
        });

        // Aplicar estado de campos según tipo de cliente
        this.actualizarEstadoCampos(this.esEmpresa);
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
     * Maneja el ID del cliente duplicado recibido del hijo
     */
    async onClienteDuplicadoId(idCliente: string | null): Promise<void> {

        if (!idCliente) {
            // No hay duplicado, continuar normalmente
            return;
        }

        // Hay un cliente duplicado, buscar sus datos
        this.cargandoClienteDuplicado = true;

        try {
            const cliente = await this.clienteService.getClienteById(idCliente).toPromise();

            if (cliente) {
                this.usarDatosClienteDuplicado(cliente);
            }

        } catch (error) {
            console.error('Error al obtener datos del cliente duplicado:', error);
            this.alertaService.danger('Error al cargar datos del cliente existente', '', 5000, true);
        } finally {
            this.cargandoClienteDuplicado = false;
        }
    }

    /**
     * Carga los datos del cliente duplicado en el formulario
     */
    usarDatosClienteDuplicado(clienteDuplicado: Cliente): void {
        if (!clienteDuplicado) {
            return;
        }

        // Determinar si es empresa o persona física
        const esEmpresa = this.cuitService.esCuitEmpresa(clienteDuplicado.cuit)

        // Cargar datos en el formulario
        this.clienteForm.patchValue({
            id: clienteDuplicado.id || '',
            cuit: clienteDuplicado.cuit || '',
            nombres: clienteDuplicado.nombres || '',
            apellido: clienteDuplicado.apellido || '',
            empresa: clienteDuplicado.empresa || '',
            email: clienteDuplicado.email || '',
            telefono: clienteDuplicado.tel || '',
            domicilio: clienteDuplicado.domicilio || '',
            ciudad: clienteDuplicado.ciudad || '',
            provincia: clienteDuplicado.provincia || '',
            pais: clienteDuplicado.pais || 'Argentina',
            codPostal: clienteDuplicado.codPostal || '',
            iva: clienteDuplicado.iva || '',
        });

        // Actualizar estado de campos
        this.actualizarEstadoCampos(esEmpresa);
    }

    /**
     * Actualiza el estado de los campos según si es empresa o persona física
     */
    private actualizarEstadoCampos(esEmpresa: boolean): void {
        const nombresCtrl = this.clienteForm.get('nombres');
        const apellidoCtrl = this.clienteForm.get('apellido');
        const empresaCtrl = this.clienteForm.get('empresa');

        if (esEmpresa) {
            // Es empresa: deshabilitar nombres y apellido, habilitar empresa
            nombresCtrl?.disable();
            apellidoCtrl?.disable();
            empresaCtrl?.enable();
        } else {
            // Es persona física: habilitar nombres y apellido, deshabilitar empresa
            nombresCtrl?.enable();
            apellidoCtrl?.enable();
            empresaCtrl?.disable();
        }
    }

    /**
     * Maneja errores desde el componente de búsqueda
     */
    onClienteError(error: string): void {
        this.alertaService.warning(error, '', 5000, true);
    }

    /**
     * Guarda los datos del cliente
     */
    guardar(): void {
        if (this.clienteForm.invalid) {
            this.alertaService.info('Por favor, complete todos los campos obligatorios.', '', 5000, true);
            return;
        }

        // Obtener valores del formulario
        const formValue = this.clienteForm.getRawValue();

        console.log('++++++Datos del formulario antes de guardar:', formValue);

        // Nombre Empresa o Persona
        const esEmpresa = this.cuitService.esCuitEmpresa(formValue.cuit);
        let nombreCompleto = '';
        if (esEmpresa) {
            nombreCompleto = formValue.empresa;
            formValue.apellido = '';
            formValue.nombres = '';
        } else {
            nombreCompleto = `${formValue.apellido}, ${formValue.nombres}`;
            formValue.empresa = '';
        }

        // Construir objeto cliente según el modelo de factura
        const cliente = {
            id: formValue.id || '',
            cuit: formValue.cuit || '',
            nombres: formValue.nombres || '',
            apellido: formValue.apellido || '',
            empresa: formValue.empresa || '',
            nombre: nombreCompleto,
            email: formValue.email || '',
            telefono: formValue.telefono || '',
            domicilio: formValue.domicilio || '',
            ciudad: formValue.ciudad || '',
            provincia: formValue.provincia || '',
            pais: formValue.pais || 'Argentina',
            codPostal: formValue.codPostal || '',
            noIngBruto: formValue.noIngBruto || '',
            iva: formValue.iva || ''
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