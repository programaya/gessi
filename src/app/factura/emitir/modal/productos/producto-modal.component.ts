import { Component, OnInit, ViewChild, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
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

@Component({
    selector: 'app-productos-busqueda-modal',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        // Material
        MatButtonModule,
        MatMenuModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatIconModule,
    ],
    templateUrl: './producto-modal.component.html',
    styleUrls: ['./producto-modal.component.scss']
})
export class ProductosBusquedaModalComponent implements OnInit {
    @Input() tituloModal: string = 'Búsqueda de Productos';
    @Output() productoSeleccionado = new EventEmitter<Producto>();
    @Output() cerrar = new EventEmitter<void>();

    displayedColumns: string[] = [
        'nombre',
        'sku',
        'precio',
        'acciones'
    ];

    dataSource = new MatTableDataSource<Producto>();
    filtroBusqueda: string = '';
    tipoProductoSeleccionado: string = 'Todos';

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    constructor(
        private dbService: ProductoService,
        private indexedDbService: NgxIndexedDBService
    ) { }

    ngOnInit(): void {
        this.cargarProductos();
    }

    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
    }

    cargarProductos(): void {
        this.indexedDbService.getAll<Producto>('productos').subscribe(
            (productos) => {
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
                console.error('Error al cargar productos:', error);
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

    filtrarPorTipo(tipo: string): void {
        this.tipoProductoSeleccionado = tipo;

        // Aquí puedes implementar la lógica para filtrar por tipo de producto
        // Por ahora, simplemente actualizamos el texto
        // Si tienes un campo específico para tipo de producto en tu modelo, puedes usarlo aquí

        // Ejemplo de cómo filtrar por tipo si tuvieras un campo "tipo":
        /*
        if (tipo !== 'Todos') {
            this.dataSource.filterPredicate = (data: Producto, filter: string): boolean => {
                const tipoMatch = data.tipo?.toLowerCase() === tipo.toLowerCase();
                const originalFilter = this.dataSource.filterPredicateOriginal || this.dataSource.filterPredicate;
                return tipoMatch && originalFilter(data, filter);
            };
        } else {
            this.dataSource.filterPredicate = this.originalFilterPredicate;
        }
        */
    }

    seleccionarProducto(producto: Producto): void {
        this.productoSeleccionado.emit(producto);
        this.cerrarModal();
    }

    cerrarModal(): void {
        this.cerrar.emit();
    }
}