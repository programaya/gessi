/** Define los campos y reglas propias de la importación de productos. */
import { Component, EventEmitter, Output } from '@angular/core';
import { AsistenteCsvComponent } from '../asistente-csv/asistente-csv.component';

@Component({
    selector: 'app-importar-productos',
    imports: [AsistenteCsvComponent],
    templateUrl: './importar-productos.component.html',
    styleUrl: './importar-productos.component.scss'
})
export class ImportarProductosComponent {
    @Output() regresar = new EventEmitter<void>();
    readonly requeridos = ['sku', 'nombre'];
    readonly campos = [
        { valor: 'sku', nombre: 'Código (SKU)' }, { valor: 'nombre', nombre: 'Nombre' },
        { valor: 'descripcion', nombre: 'Descripción' }, { valor: 'ean', nombre: 'Código de barras' },
        { valor: 'precioPublico', nombre: 'Precio de venta' }, { valor: 'costoProducto', nombre: 'Costo de producto' },
        { valor: 'stock', nombre: 'Stock' }, { valor: 'categoria', nombre: 'Categoría' }
    ];
}
