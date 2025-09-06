// import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
// import { ActivatedRoute } from '@angular/router';
// import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
// import { MatDialog, MatDialogRef } from '@angular/material/dialog';
// import { Location } from '@angular/common';

// import { Subject } from 'rxjs';

// import { takeUntil } from 'rxjs/operators';

// // Archivo
// import { ArchivoDatabase } from '../../../firebase/datos/archivo/archivo.database';
// import { Archivo } from '../../../firebase/datos/archivo/archivo.model';

// // Material
// import { MatSnackBar } from '@angular/material/snack-bar';

// // DIPS
// import { dipsAnimations } from '../../../../@dips/animations';
// import { DipsConfirmDialogComponent } from '../../../../@dips/components/confirm-dialog/confirm-dialog.component';

// @Component({
//   selector: 'fspagina-form',
//   templateUrl: './fspagina-form.component.html',
//   styleUrls: ['./fspagina-form.component.scss'],
//   encapsulation: ViewEncapsulation.None,
//   animations   : dipsAnimations

// })
// export class FspaginaFormComponent implements OnInit, OnDestroy {

//   // Variables Globales
//   id: any;
//   dato: Archivo;
//   item: any;
//   pagTipo: string;
//   datoForm: FormGroup;

//   private _unsubscribeAll: Subject<any>;

//   confirmaBorrado: MatDialogRef<DipsConfirmDialogComponent>;

//   constructor(
//         private _route: ActivatedRoute,
//         private _archivoDatabase: ArchivoDatabase,
//         private _formBuilder: FormBuilder,
//         private _matSnackBar: MatSnackBar,
//         private _matDialog: MatDialog,
//         private _location: Location
//       ) {

//         // Configuracion por defecto
//         this.dato = new Archivo();

//         this._unsubscribeAll = new Subject();

//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Ciclo de Vida
//   // -----------------------------------------------------------------------------------------------------

//   ngOnInit() {

//     // asigna valor de id
//     this.id = this._route.snapshot.params.id;

//     this.inicializaForm();

//     this._archivoDatabase.simple(this.id)
//                             .pipe(takeUntil(this._unsubscribeAll))
//                             .subscribe((item) => {

//                               if ( item.payload.exists ){  // Dato Existente
//                                   this.dato = new Archivo(item.payload.data());
//                                   this.pagTipo = 'edita';
//                               }

//                               else {        // Dato Nuevo
//                                   this.pagTipo = 'nuevo';
//                                   this.dato = new Archivo();
//                               }
              
//                               this.construyeForm();

//                             });
     
//   }

//   ngOnDestroy() {
//       // Unsubscribe from all subscriptions
//       this._unsubscribeAll.next();
//       this._unsubscribeAll.complete();
//   }

//   // -----------------------------------------------------------------------------------------------------
//   // @ Public methods
//   // -----------------------------------------------------------------------------------------------------

//   inicializaForm(){
//     this.datoForm = new FormGroup({
//       nombre: new FormControl(),
//       apellido: new FormControl(),
//       email: new FormControl()
//    });

//   }


//   construyeForm(){

//     if (this.datoForm){
//       this.datoForm.reset();
//     }

//     this.datoForm = this._formBuilder.group({
//       nombre: [this.dato.nombre],
//       apellido: [this.dato.apellido],
//       email: [this.dato.email]
//     })

//   }
  
//   /**
//    * salvaDato
//    * 
//    */
//   salvaDato() {
//     const data = this.datoForm.getRawValue();

//    // generacion de claves de busqueda
//     data.claves = this._archivoDatabase.generaClaves(data.nombre, data.apellido, data.email)

//     this._archivoDatabase.actualizaDato(this.id, data);

//     // Muestra mensaje de realizado
//     let mensaje = this._matSnackBar.open('Datos Salvados', 'OK', {
//                                               verticalPosition: 'top',
//                                               duration        : 2000,
//                                             });

//     // al cerrar mensaje vuelve a pagina anterior
//     mensaje.afterDismissed().subscribe(()=> this.retornaPagAnterior())

//   }

//   /**
//    * sumaDato
//    */
//   sumaDato() {

//     const data = this.datoForm.getRawValue();

//     // generacion de claves de busqueda
//      data.claves = this._archivoDatabase.generaClaves(data.nombre, data.apellido, data.email)
 
//      this._archivoDatabase.ingresaDato(data);
 
//     // Muestra mensaje de realizado
//     let mensaje = this._matSnackBar.open('Datos Ingresados', 'OK', {
//       verticalPosition: 'top',
//       duration        : 2000,
//     });

//     // al cerrar mensaje vuelve a pagina anterior
//     mensaje.afterDismissed().subscribe(()=> this.retornaPagAnterior())
//   }

//   borraDato() {

//     this.confirmaBorrado = this._matDialog.open(DipsConfirmDialogComponent, {
//       disableClose: false
//     } );

//     this.confirmaBorrado.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

//     this.confirmaBorrado.afterClosed().subscribe(respuesta => {
//         if ( respuesta ) {
//           this._archivoDatabase.borraDato(this.id);
//           this.retornaPagAnterior();
//         }

//         this.confirmaBorrado = null;

//     });

//   }

//   retornaPagAnterior(){
//     this._location.back();
//   }

// }

