// import { Component, Inject, ViewEncapsulation } from '@angular/core';
// import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
// import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

// import { Archivo } from '../../../firebase/datos/archivo/archivo.model';

// @Component({
//     selector     : 'fsnodo-form-dialog',
//     templateUrl  : './fsnodo-form.component.html',
//     styleUrls    : ['./fsnodo-form.component.scss'],
//     encapsulation: ViewEncapsulation.None
// })

// export class FsnodoFormDialogComponent
// {
//     accion: string;
//     dato: Archivo;
//     datoForm: FormGroup;
//     dialogoTitulo: string;

//     constructor(
//         public matDialogRef: MatDialogRef<FsnodoFormDialogComponent>,
//         @Inject(MAT_DIALOG_DATA) private _data: any,
//         private _formBuilder: FormBuilder
//     )
//     {
//         // Set the defaults
//         this.accion = _data.accion;

//         if ( this.accion === 'editar' ) {
//             this.dialogoTitulo = 'Editando Archivo';
//             this.dato = _data.dato;
//         } else {
//             this.dialogoTitulo = 'Nuevo Archivo';
//             this.dato = new Archivo({});
//         }

//         this.inicializaForm();

//         this.creaForm();
//     }

//     inicializaForm(){
//         this.datoForm = new FormGroup({
//             nombre: new FormControl(),
//             apellido: new FormControl(),
//             email: new FormControl()
//         });
//     }

//     creaForm(){

//         if (this.datoForm){
//             this.datoForm.reset();
//           }
      
//           this.datoForm = this._formBuilder.group({
//             nombre: [this.dato.nombre],
//             apellido: [this.dato.apellido],
//             email: [this.dato.email],
//             avatar  : [this.dato.avatar],
//           })
//     }

// }
