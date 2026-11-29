/** Presenta los paneles y coordina el asistente elegido sin compartir su estado. */
import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ImportarProductosComponent } from './productos/importar-productos.component';
import { ImportarClientesComponent } from './clientes/importar-clientes.component';

@Component({
    selector: 'app-importacion',
    imports: [MatButtonModule, MatIconModule, ImportarProductosComponent, ImportarClientesComponent],
    templateUrl: './importacion.component.html',
    styleUrl: './importacion.component.scss'
})
export class ImportacionComponent {
    tipoImportacion: 'productos' | 'clientes' | null = null;
}
