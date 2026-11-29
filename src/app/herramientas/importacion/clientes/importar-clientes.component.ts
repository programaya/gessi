/** Define los campos y reglas propias de la importación de clientes. */
import { Component, EventEmitter, Output } from '@angular/core';
import { AsistenteCsvComponent } from '../asistente-csv/asistente-csv.component';

@Component({
    selector: 'app-importar-clientes',
    imports: [AsistenteCsvComponent],
    templateUrl: './importar-clientes.component.html',
    styleUrl: './importar-clientes.component.scss'
})
export class ImportarClientesComponent {
    @Output() regresar = new EventEmitter<void>();
    readonly campos = [
        { valor: 'nombre', nombre: 'Nombre o razón social' }, { valor: 'nombres', nombre: 'Nombres' },
        { valor: 'apellido', nombre: 'Apellido' }, { valor: 'empresa', nombre: 'Empresa' },
        { valor: 'cuit', nombre: 'CUIT/CUIL' }, { valor: 'iva', nombre: 'Condición de IVA' },
        { valor: 'email', nombre: 'Correo electrónico' }, { valor: 'tel', nombre: 'Teléfono' },
        { valor: 'domicilio', nombre: 'Domicilio' }, { valor: 'ciudad', nombre: 'Ciudad' },
        { valor: 'provincia', nombre: 'Provincia' }, { valor: 'codPostal', nombre: 'Código postal' },
        { valor: 'pais', nombre: 'País' }
    ];

}
