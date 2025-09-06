// import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
// import { FormBuilder, FormGroup, FormControl } from '@angular/forms';
// import { startWith } from 'rxjs/operators';

// // DIPS
// import { dipsAnimations } from '../../../../@dips/animations';
// import { DipsSidebarService } from 'src/@dips/components/sidebar/sidebar.service';

// // Datos
// import { ArchivoDatasource } from '../../../firebase/datos/archivo';
// import { ArchivoDatabase } from '../../../firebase/datos/archivo/archivo.database';

// // Material
// import { MatPaginator } from '@angular/material';
// import { MatDialog } from '@angular/material/dialog';

// // Componentes
// import { FsnodoFormDialogComponent } from '../fsnodo-form/fsnodo-form.component';


// @Component({
//   selector: 'fsnodo-base',
//   templateUrl: './fsnodo-base.component.html',
//   styleUrls: ['./fsnodo-base.component.scss'],
//   animations   : dipsAnimations,
//   encapsulation: ViewEncapsulation.None,
//   providers: [ArchivoDatasource]
// })

// export class FsnodoBaseComponent implements OnInit {

//   // Formulario de Busqueda
//   buscaGroup: FormGroup;
//   buscar: FormControl;

//   dialogoRef: any;    // para el dialogo que se despliega

//   @ViewChild('paginator', { static: true }) paginator: MatPaginator;
  
//   constructor(
//         public source: ArchivoDatasource,
//         private database: ArchivoDatabase,
//         private _formBuilder: FormBuilder,  
//         private _dipsSidebarService: DipsSidebarService,
//         public _matDialog: MatDialog
     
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

//   /**
//    * nuevoItem
//    * 
//    *  permite el ingreso directo de un nuevo dato desde la base
//    */
//   nuevoItem() {

//       this.dialogoRef = this._matDialog.open(FsnodoFormDialogComponent, {
//         panelClass: 'fsnodo-form-dialog',
//         data: {
//           accion: 'nuevo'
//         }
//       });

//       this.dialogoRef.afterClosed()
//           .subscribe((response: FormGroup) => {
//               if ( !response ) {
//                   return;
//               }

//               const data = response.getRawValue();
              
//               // generacion de claves de busqueda
//               data.claves = this.database.generaClaves(data.nombre, data.apellido, data.email)

//               this.database.ingresaDato(data);

//           });
//   }

//   toggleSidebar(nombre): void
//   {
//       this._dipsSidebarService.getSidebar(nombre).toggleOpen();
//   }

// }

