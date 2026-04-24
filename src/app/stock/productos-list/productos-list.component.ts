import { AfterViewInit, Component, Inject, inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isPlatformBrowser, NgIf } from '@angular/common';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
//import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort'
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'

import { SelectionModel } from '@angular/cdk/collections';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service'

//Datos
import { Producto } from '@dbTabla/producto.model'
import { ProductoService } from '@dbIx/producto.service'


//? prueba
import { faker } from '@faker-js/faker';
import { SyncService } from '../../DBase/sync/sync.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { MatSelectModule } from '@angular/material/select';
import { CATEGORIAS_PRODUCTOS } from '../share/categoria/categoria-producto';

// Services
import { DatoPDFService } from '@base/src/app/common/service/pdf/dato-PDF/datoPDF.service';
import { PdfGeneratorService } from '@base/src/app/common/service/pdf/pdf-crear/pdf-editor.service'
import { PdfViewerComponent } from '@serv/pdf/pdf-viewer/pdf-viewer.component'
import { PdfModalService } from '@serv/pdf/pdf-viewer/pdf-modal.service';

import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

@Component({
    selector: 'app-productos-list',
    imports: [
        RouterLink,
        //        NgIf,

        // Material
        MatCardModule,
        MatMenuModule,
        MatButtonModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatCheckboxModule,
        MatTooltipModule,
        MatProgressSpinnerModule,
        MatIcon,
        MatSort,
        MatSelectModule,
        NgxWebTourModule
    ],
    templateUrl: './productos-list.component.html',
    styleUrl: './productos-list.component.scss',
})

export class ProductosListComponent implements OnInit, AfterViewInit {

    cargandoDatos = true
    #dbService = inject(NgxIndexedDBService);

    displayedColumns: string[] = [
        //'select',
        //        'productId',
        'nombre',
        //        'descripcion',
        'sku',
        // 'stockQuantity',
        // 'date',
        'precio',
        // 'revenue',
        // 'rating',

    ];

    // Propiedades para manejar la vista previa no modal
    pdfBlob: Blob | null = null;
    pdfUrl: string | null = null; // URL del objeto Blob
    mostrandoPdf = false; // Controla si se muestra el visor
    cargandoPdf = false; // Indicador de carga

    //filas: Producto[] = []

    //   dataSource = new MatTableDataSource<Producto>(this.filas);
    //   dataSource = new MatTableDataSource<Producto>
    //selection = new SelectionModel<Producto>(true, []);

    // MatTableDataSource gestiona los datos de la tabla, incluyendo filtrado, paginación y ordenamiento
    dataSource = new MatTableDataSource<Producto>();

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    // Categorias de Productos
    //  categorias = CATEGORIAS_PRODUCTOS;

    constructor(
        public themeService: CustomizerSettingsService,
        private dbService: ProductoService,
        private _syncService: SyncService,
        private _datoPDF: DatoPDFService,
        private _pdfService: PdfGeneratorService,
        private _sanitizer: DomSanitizer,
        private _pdfModalService: PdfModalService,
        @Inject(PLATFORM_ID) private platformId: Object

    ) {

        // this.dbService.getAllProductos().subscribe( datos => {
        //    // console.log(datos)
        //     datos.forEach(dato => {
        //        // console.log(dato)
        //     this.dataSource.data.push(dato)
        //     console.log(this.dataSource.data.length)
        //     })
        //     //this.filas = datos
        //     //this.dataSource.data = datos

        // })


    }

    // ========================================================================
    //* Ciclo de Vida
    // ========================================================================

    ngOnInit(): void {
        this.cargandoDatos = true

        this.#dbService.getAll<Producto>('productos').subscribe(
            (productos) => {
                //  console.log("listado", productos)
                this.dataSource.data = productos; // Asigna los datos al MatTableDataSource
                this.dataSource.paginator = this.paginator; // Asigna el paginador
                this.dataSource.sort = this.sort;       // Asigna el ordenamiento

                // Asigna el predicado de filtro personalizado para buscar en múltiples campos.
                this.dataSource.filterPredicate = (data: any, filter: string): boolean => {
                    const searchString = filter.trim().toLowerCase();

                    const nombreMatch = (data.nombre || '').toLowerCase().includes(searchString);
                    const skuMatch = (data.sku || '').toLowerCase().includes(searchString);

                    // Búsqueda en un campo de tipo array.
                    const arrayFieldMatch = Array.isArray(data.etiquetas)
                        && data.etiquetas.some((item: string) => (item || '').toLowerCase().includes(searchString));

                    return nombreMatch || skuMatch || arrayFieldMatch;
                };

                this.cargandoDatos = false
            },
            error => {
                console.error('Error al cargar productos:', error);
                this.cargandoDatos = false
            }
        );

    }

    ngAfterViewInit() {

        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;

    }

    async generarPDF(): Promise<void> {

        // Verificar si estamos en el navegador antes de ejecutar la lógica del PDF
        if (isPlatformBrowser(this.platformId)) {

            try {

                //? 1. Orden de Lista de precios según la tabla visible
                let productos = [...this.dataSource.filteredData];

                if (this.dataSource.sort && this.dataSource.sort.active) {
                    const sort = this.dataSource.sort;
                    const direction = sort.direction;
                    const active = sort.active;

                    productos.sort((a, b) => {
                        let aValue = a[active as keyof Producto];
                        let bValue = b[active as keyof Producto];

                        let comparison = 0;
                        if (aValue !== null && bValue !== null) {
                            comparison = String(aValue).localeCompare(String(bValue));
                        } else if (aValue === null && bValue === null) {
                            comparison = 0;
                        } else {
                            comparison = aValue === null ? -1 : 1;
                        }

                        return direction === 'asc' ? comparison : -comparison;
                    });
                }

                //? 2. Generar la estructura de datos para el PDF
                const dataParaPDF = this._datoPDF.generarDatosListaPrecios(productos);

                //? 3. Imprimir PDF
                const pdfBlob = await this._pdfService.imprimirPDF('pdf/precios.json', dataParaPDF)

                //? 4. Mostrar el PDF en el visor
                this._pdfModalService.showPdfModal(pdfBlob, 'Lista de Precios', 'lista-precios.pdf');

            } catch (error) {
                console.error('Error generando PDF:', error);
            }
        }
    }



    // Search Filter
    applyFilter(event: Event) {
        // console.log("evento", event)

        const filterValue = (event.target as HTMLInputElement).value;

        //  console.log("filterValue", filterValue)
        this.dataSource.filter = filterValue.trim().toLowerCase();
    }

    onCategoriaChange(nuevaCategoria: string): void {
        // this.#formService.actualizarCampo("categoria", nuevaCategoria);
        // this._onCategoriaChangeFromForm(nuevaCategoria)
    }


}
