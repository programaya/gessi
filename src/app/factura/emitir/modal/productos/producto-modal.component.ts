/**
 * Responsabilidad: implementación de producto-modal.component dentro de src/app/factura/emitir/modal/productos.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// facturas/emitir/modal/productos/producto-modal.component.ts

import { Component, OnInit, ViewChild, Inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';

// Datos
import { Producto } from '@dbTabla/producto.model';
import { ProductoService } from '@dbIx/producto.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { MatCardModule } from '@angular/material/card';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ProductoCacheService } from '../../../services/producto-cache.service';

@Component({
    selector: 'app-productos-busqueda-modal',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        CurrencyPipe,

        // Material
        MatButtonModule,
        MatMenuModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatIconModule,
        MatCardModule
    ],
    templateUrl: './producto-modal.component.html',
    styleUrls: ['./producto-modal.component.scss']
})
export class ProductosBusquedaModalComponent implements OnInit {
    displayedColumns: string[] = [
        'nombre',
        'sku',
        'precio',
        'acciones'
    ];

    dataSource = new MatTableDataSource<Producto>();
    filtroBusqueda: string = '';

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    constructor(
        private dbService: ProductoService,
        private indexedDbService: NgxIndexedDBService,
        private _productoCache: ProductoCacheService,
        public dialogRef: MatDialogRef<ProductosBusquedaModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { titulo?: string }
    ) { }

    ngOnInit(): void {
        this.cargarProductos();
    }

    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
    }

    cargarProductos(): void {
        this._productoCache.getAll().subscribe(
            (productos: any) => {
                this.dataSource.data = productos;

                // Configurar el predicado de filtro personalizado
                this.dataSource.filterPredicate = (data: Producto, filter: string): boolean => {
                    const searchString = filter.toLowerCase();

                    const nombreMatch = (data.nombre || '').toLowerCase().includes(searchString);
                    const skuMatch = (data.sku || '').toLowerCase().includes(searchString);
                    const precioMatch = (data.precioPublico?.toString() || '').toLowerCase().includes(searchString);

                    // Búsqueda en un campo de tipo array.
                    const arrayFieldMatch = Array.isArray(data.etiquetas)
                        && data.etiquetas.some((item: string) => (item || '').toLowerCase().includes(searchString));

                    return nombreMatch || skuMatch || precioMatch || arrayFieldMatch;
                };
            },
            error => {
            }
        );
    }

    applyFilter(event: Event): void {
        const filterValue = (event.target as HTMLInputElement).value;
        this.dataSource.filter = filterValue.trim().toLowerCase();

        if (this.dataSource.paginator) {
            this.dataSource.paginator.firstPage();
        }
    }

    seleccionarProducto(producto: Producto): void {
        this.dialogRef.close(producto); // Cierra el modal y devuelve el producto seleccionado
    }

    cerrarModal(): void {
        this.dialogRef.close(); // Cierra el modal sin devolver nada
    }

    get tituloModal(): string {
        return this.data?.titulo || 'Listado de Productos';
    }
}