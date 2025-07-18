// import { Component, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';

// // Material
// import { MatSort } from '@angular/material';

// // DIPS
// import { dipsAnimations } from '../../../../@dips/animations';

// // Archivo
// import { ArchivoDatasource } from '../../../firebase/datos/archivo';

// @Component({
//     selector     : 'fspagina-list',
//     templateUrl  : './fspagina-list.component.html',
//     styleUrls    : ['./fspagina-list.component.scss'],
//     animations   : dipsAnimations,
//     encapsulation: ViewEncapsulation.None,
// })
// export class FspaginaListComponent implements OnInit {
//   @Input() source: ArchivoDatasource;
//   @Input() displayedColumns = ['nombre', 'apellido', 'email'];

//   @ViewChild('sort', {static: true}) sort: MatSort;

//   constructor() {}

//   ngOnInit() {
//     this.source.setSort(this.sort);

//   }

// }