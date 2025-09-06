// import { Component, inject, OnInit, ViewChild } from '@angular/core';
// import { RouterLink } from '@angular/router';
// import { NgIf } from '@angular/common';

// // Material
// import { MatButtonModule } from '@angular/material/button';
// import { MatCardModule } from '@angular/material/card';
// import { MatMenuModule } from '@angular/material/menu';
// import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
// import { MatTableDataSource, MatTableModule } from '@angular/material/table';
// import { MatSortModule, MatSort } from '@angular/material/sort'
// import { MatCheckboxModule } from '@angular/material/checkbox';
// import { MatTooltipModule } from '@angular/material/tooltip';
// import { MatIcon } from '@angular/material/icon';
// import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'

// import { SelectionModel } from '@angular/cdk/collections';
// import { CustomizerSettingsService } from '@tema/customizer-settings.service'

// //Datos
// import { Producto } from '@dbTabla/producto.model'
// import { ProductoService } from '@dbIx/producto.service'


// //? prueba
// import { faker } from '@faker-js/faker';
// import { SyncService } from '../../../DBase/sync/sync.service';
// import { NgxIndexedDBService } from 'ngx-indexed-db';
// import { CloudFunctionsService } from '../../../common/service/cloudFunctions/cloudFunctions.service';



// @Component({
//     selector: 'app-factura',
//     imports: [
//         RouterLink,
// //        NgIf,
        
//         // Material
//         MatCardModule, 
//         MatMenuModule, 
//         MatButtonModule, 
//         MatTableModule, 
//         MatPaginatorModule, 
//         MatSortModule,
//         MatCheckboxModule, 
//         MatTooltipModule,
//         MatProgressSpinnerModule,
//         MatIcon,
//         MatSort,
//     ],
//     templateUrl: './xxxfactura-emite.componentxxx.html',
//     styleUrl: './factura-emite.component.scss'

// })
// export class FacturacionComponent implements OnInit {

//     cargandoDatos = true
//     #dbService = inject(NgxIndexedDBService);

//     displayedColumns: string[] = [
//         //'select', 
// //        'productId', 
//         'nombre', 
// //        'descripcion', 
//         'sku', 
//         // 'stockQuantity', 
//         // 'date', 
//         'precio', 
//         // 'revenue', 
//         // 'rating', 
//         'action'
//     ];

//     //filas: Producto[] = []

//  //   dataSource = new MatTableDataSource<Producto>(this.filas);
//  //   dataSource = new MatTableDataSource<Producto>
//     //selection = new SelectionModel<Producto>(true, []);

//       // MatTableDataSource gestiona los datos de la tabla, incluyendo filtrado, paginación y ordenamiento
//   dataSource = new MatTableDataSource<Producto>();

//   @ViewChild(MatPaginator) paginator!: MatPaginator;
//   @ViewChild(MatSort) sort!: MatSort;

//    // @ViewChild(MatPaginator) paginator!: MatPaginator;


//     constructor(
//         public themeService: CustomizerSettingsService,
//         private dbService: ProductoService,
//         private _syncService: SyncService,
//         private _cloud: CloudFunctionsService

//     ) {

//         // this.dbService.getAllProductos().subscribe( datos => {
//         //    // console.log(datos)
//         //     datos.forEach(dato => {
//         //        // console.log(dato)
//         //     this.dataSource.data.push(dato)
//         //     console.log(this.dataSource.data.length)
//         //     })
//         //     //this.filas = datos
//         //     //this.dataSource.data = datos

//         // })

        
//     }

//     ngOnInit(): void {
//         this.cargandoDatos = true

//         this.#dbService.getAll<Producto>('productos').subscribe(
//             (productos) => {
//                 console.log("listado", productos)
//               this.dataSource.data = productos; // Asigna los datos al MatTableDataSource
//               this.dataSource.paginator = this.paginator; // Asigna el paginador
//               this.dataSource.sort = this.sort;       // Asigna el ordenamiento
//               this.cargandoDatos = false
//             },
//             error => {
//               console.error('Error al cargar productos:', error);
//               this.cargandoDatos = false
//             }
//           );

//         this._cloud.callHelloWorld().subscribe(response => {
//             console.log('Respuesta de Cloud Function:', response);
//             });  

//         // this.dbService.getAllProductos().subscribe(
//         //     (productos: Producto[]) => {
//         //       this.dataSource.data = productos; // Asigna los datos al MatTableDataSource
//         //       this.dataSource.paginator = this.paginator; // Asigna el paginador
//         //       this.dataSource.sort = this.sort;       // Asigna el ordenamiento
//         //       this.cargandoDatos = false
//         //     },
//         //     error => {
//         //       console.error('Error al cargar productos:', error);
//         //       this.cargandoDatos = false
//         //     }
//         //   );
//     }

//     // ngAfterViewInit() {

//     //    this.dataSource.paginator = this.paginator;
//     // }

//     /** Whether the number of selected elements matches the total number of rows. */
//     // isAllSelected() {
//     //     const numSelected = this.selection.selected.length;
//     //     const numRows = this.dataSource.data.length;
//     //     return numSelected === numRows;
//     // }

//     /** Selects all rows if they are not all selected; otherwise clear selection. */
//     // toggleAllRows() {
//     //     if (this.isAllSelected()) {
//     //         this.selection.clear();
//     //         return;
//     //     }
//     //     this.selection.select(...this.dataSource.data);
//     // }

//     /** The label for the checkbox on the passed row */
//     // checkboxLabel(row?: Producto): string {
//     //     if (!row) {
//     //         return `${this.isAllSelected() ? 'deselect' : 'select'} all`;
//     //     }
//     //     return `${this.selection.isSelected(row) ? 'deselect' : 'select'} row ${row.product + 1}`;
//     // }

//     // Search Filter
//     applyFilter(event: Event) {
//         const filterValue = (event.target as HTMLInputElement).value;
//         this.dataSource.filter = filterValue.trim().toLowerCase();
//     }

//     //? Provisorio de pruebas
//     creaDatosFaker() {

//     //     for (let index = 0; index < 10; index++) {
//     //         let producto: Producto = {
//     //             id: "_prueba" + Math.random().toString(36).substr(2, 11),
//     //             titulo: faker.commerce.productName(),
//     //             descripcion: faker.commerce.productDescription(),
//     //             sku: faker.commerce.isbn(),
//     //             precio: Number(faker.commerce.price()),
//     //         };

//     //         producto = this._syncService.preparaParaSync(producto);


//     //         (this.dbService.addProducto(producto)).subscribe((key) => {
//     // console.log('key: ', key);
// //   });
            
            
// //         }
//     }

// }
