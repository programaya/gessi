// import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';

// // DIPS
// import { dipsAnimations } from '../../../../@dips/animations';

// // Datos
// import { ArchivoDatasource } from '../../../firebase/datos/archivo';
// import { ArchivoDatabase } from '../../../firebase/datos/archivo/archivo.database';

// import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
// import { MatPaginator } from '@angular/material';

// import { startWith } from 'rxjs/operators'; 

// @Component({
//   selector: 'fspagina-base',
//   templateUrl: './fspagina-base.component.html',
//   styleUrls: ['./fspagina-base.component.scss'],
//   animations   : dipsAnimations,
//   encapsulation: ViewEncapsulation.None,
//   providers: [ArchivoDatasource]
// })

// export class FspaginaBaseComponent implements OnInit {

//   // Formulario de Busqueda
//   buscaGroup: FormGroup;
//   buscar: FormControl;

//   @ViewChild('paginator', { static: true }) paginator: MatPaginator;

//   constructor(
//         public source: ArchivoDatasource,
//         private database: ArchivoDatabase,
//         private _formBuilder: FormBuilder,        
//       ) { }

//   ngOnInit() {

//     this.inicializaForm();

//     this.source.setPaginator(this.paginator);

//     // Busqueda
//     this.source.addStream({
//        name: 'archivo.busca',
//        stream: this.buscaGroup.valueChanges.pipe(startWith(this.buscar))
//      });

//   }

//   /**
//    * inicializaForm
//    * 
//    */
//   inicializaForm(){
//     this.buscaGroup = new FormGroup({
//       buscar: new FormControl()
//     });

//     if (this.buscaGroup){
//       this.buscaGroup.reset();
//     }
//     this.buscaGroup = this._formBuilder.group({
//       buscar: ""

//     });
//   }

//   /**   DESACTIVAR EN PRODUCCION
//    * nuevoFaker
//    * 
//    * permite el ingreso de datos de prueba
//    * 
//    */
//   nuevoFaker(){

//     this.database.sumaUnFaker();

//   }

// }

