// import { Component, Input, OnDestroy, OnInit, TemplateRef, ViewChild, ViewEncapsulation } from '@angular/core';
// import { FormGroup } from '@angular/forms';

// // Material
// import { MatSort } from '@angular/material';
// import { MatDialog, MatDialogRef } from '@angular/material/dialog';


// import { dipsAnimations } from  '../../../../@dips/animations';
// import { DipsConfirmDialogComponent } from '../../../../@dips/components/confirm-dialog/confirm-dialog.component';

// import { FsnodoFormDialogComponent } from '../fsnodo-form/fsnodo-form.component';

// // Datos
// import { ArchivoDatasource } from '../../../firebase/datos/archivo';
// import { ArchivoDatabase } from '../../../firebase/datos/archivo/archivo.database';

// @Component({
//     selector     : 'fsnodo-list',
//     templateUrl  : './fsnodo-list.component.html',
//     styleUrls    : ['./fsnodo-list.component.scss'],
//     encapsulation: ViewEncapsulation.None,
//     animations   : dipsAnimations
// })
// export class FsnodoListComponent implements OnInit, OnDestroy {
//     @Input() source: ArchivoDatasource;
//     @Input() displayedColumns = ['avatar', 'nombre', 'apellido', 'email', 'botones'];
// //     displayedColumns = ['checkbox', 'avatar', 'name', 'email', 'phone', 'jobTitle', 'buttons'];
  
//     @ViewChild('sort', {static: true}) sort: MatSort;

//     checkboxes: {};
//     dialogoRef: any;
//     confirmaDialogoRef: MatDialogRef<DipsConfirmDialogComponent>;


//     constructor(
//         private _archivoDatabase: ArchivoDatabase,
//         public _matDialog: MatDialog
//     )
//     {

//     }

// //     // -----------------------------------------------------------------------------------------------------
// //     // @ Lifecycle hooks
// //     // -----------------------------------------------------------------------------------------------------

//     /**
//      * On init
//      */
//     ngOnInit() {
//         this.source.setSort(this.sort);
        

//     }

//     /**
//      * On destroy
//      */
//     ngOnDestroy(): void
//     {

//     }

// //     // -----------------------------------------------------------------------------------------------------
// //     // @ Public methods
// //     // -----------------------------------------------------------------------------------------------------

// //     /**
// //      * Edit contact
// //      *
// //      * @param contact
// //      */
//     editaItem(fila) {

//         this.dialogoRef = this._matDialog.open(FsnodoFormDialogComponent, {
//             panelClass: 'fsnodo-form-dialog',
//             data      : {
//                 dato: fila,
//                 accion : 'editar'
//             }
//         });

//         this.dialogoRef.afterClosed()
//             .subscribe(response => {
//                 if ( !response )
//                 {
//                     return;
//                 }
//                 const actionType: string = response[0];
//                 const formData: FormGroup = response[1];

//                 switch ( actionType ) {

//                     case 'save':
//                         const data = formData.getRawValue();

//                         // generacion de claves de busqueda
//                         data.claves = this._archivoDatabase.generaClaves(data.nombre, data.apellido, data.email)

//                         this._archivoDatabase.actualizaDato(fila.id, data);

//                         break;

//                     case 'delete':

//                        this.borraItem(fila);

//                        break;
//                 }
//             });
//     }

//     borraItem(fila): void
//     {
//         this.confirmaDialogoRef = this._matDialog.open(DipsConfirmDialogComponent, {
//             disableClose: false
//         });

//         this.confirmaDialogoRef.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

//         this.confirmaDialogoRef.afterClosed().subscribe(result => {
//             if ( result )
//             {
//                 this._archivoDatabase.borraDato(fila.id);
//             }
//             this.confirmaDialogoRef = null;
//         });

//     }


// }
