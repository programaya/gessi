import { Injectable } from '@angular/core';
import { AbstractControl, ValidatorFn } from '@angular/forms';

// // RXJS
// import { BehaviorSubject, Subject, Observable } from 'rxjs';

// // Service
// import { PHPService } from '../../php/servicio/php.service';

// // Dialogo
// import { MatDialog, MatDialogRef } from '@angular/material/dialog';
// import { DipsAtencionDialogComponent } from '../../../@dips/components/atencion-dialog/atencion-dialog.component';

@Injectable({
  providedIn: 'root'
})

export class AfipService {

//     // OBJETOS
//     private datoContribuyente: BehaviorSubject<any> = new BehaviorSubject<any>("");  
//     private sexoRespuesta: Subject<any> = new Subject<any>();
//     private cuitArmado: Subject<any> = new Subject<any>();
//     private sexoDialogoRef: MatDialogRef<DipsAtencionDialogComponent>;

//     // ALICUOTAS ////////////////////////////////
//     public alicuotas: any = [
//       {
//           'id': 3,
//           'porciento' :  0.00
//       },
//       {
//           'id': 4,
//           'porciento' :  10.50
//       },
//       {
//           'id': 5,
//           'porciento' :  21.00
//       },
//       {
//           'id': 6,
//           'porciento' :  27.00
//       },
//       {
//           'id': 8,
//           'porciento' :  5.00
//       },
//       {
//           'id': 9,
//           'porciento' :  2.5
//       },

//   ]

//   // RESPONSABLE //////////////////////////////
//   public responsables: any = [
//       {
//           'id': 1,
//           'nombre': 'IVA Responsable Inscripto',
//           'cuit': 1
//       },
//       {
//           'id': 3,
//           'nombre': 'IVA no Responsable',
//           'cuit': 1
//       },
//       {
//           'id': 4,
//           'nombre': 'IVA Sujeto Exento',
//           'cuit': 1
//       },
//       {
//           'id': 5,
//           'nombre': 'Consumidor Final',
//           'cuit': 0
//       },
//       {
//           'id': 6,
//           'nombre': 'Responsable Monotributo',
//           'cuit': 1
//       },
//       {
//           'id': 7,
//           'nombre': 'Sujeto no Categorizado',
//           'cuit': 0
//       },
//   ] 

//   constructor(
//         public _php: PHPService,
//         private _matDialog: MatDialog,
//     ) {}
  
//     // -----------------------------------------------------------------------------------------------------
//     // MANEJO DE CUIT
//     // -----------------------------------------------------------------------------------------------------

//     busquedaCUIT(idPersona) {


//         idPersona = idPersona.replace(/\D/g, ''); // solo numeros

//         this._php.afipPersona('iva.com.per', {
//                                                 idPersona: idPersona,
//                                                 sexo: 'E'
//                                             })
//             .subscribe((res) => {
    
//                  let objRes = JSON.parse(res);

//                 console.log(objRes)

//                 if (objRes.estado == 'OK') {   // No error

//                     console.log('NO ERROR')

//                     // actualiza Datos
//                     this.setAfipContribuyente(objRes.datos);
                    

//                 } else if (objRes.estado == 'ERROR') {

//                     console.log('ERROR')

//                     if (objRes.mensaje == 'cuitrepresenta'){
//                     console.log('error de representacion')
//                     }

//                 } else {

//                     console.log('ESTADO NO RECONOCIDO')

//                     this.setAfipContribuyente('desconocido');



//                 }

//             },

//             error => {

//                 console.log(error);
//             })
//     }   

//     /** armaCUIT
//      * 
//      * esta funcion arma el CUIT a partir de un DNI
//      * 
//      * @param idPersona 
//      */
//     armaCUIT(idPersona) {

//         // definicion de variables
//         let respuesta;

//         idPersona = idPersona.replace(/\D/g, '');  // solo digitos

//         if (idPersona.length == 11) {            // es un cuit retorna
//             this.setCuitArmado(idPersona);
        
//         } else if (idPersona.length <= 8  && idPersona.length > 0) {     // es un DNI
//             idPersona = this.cerosIzquierda(8, idPersona);      // agrega ceros si hace falta

//             this.mensajeSexo();     // pregunta se es Masculino o Femenino el DNI

//             this.sexoRespuesta.subscribe((sexo) => {    // suscripcion a mensajeSexo

//                 // 20 = Masculino, 27 = Femenino
//                 const digito = (sexo == 'M')? this.digitoVerificador('20' + idPersona): this.digitoVerificador('27' + idPersona); 

//                 if (digito == 10) {     // error se modifica tipo
//                     switch (sexo){
//                         case 'M':
//                             respuesta = '23' + idPersona + '9';
//                             break;

//                         case 'F':
//                             respuesta = '23' + idPersona + '4';
//                             break;
//                         }

//                 } else {   // no error
//                     respuesta = (sexo == 'M')? '20' + idPersona + digito: '27' + idPersona + digito; 
//                 }

//                 console.log('CUIT armado ' + respuesta)
//                 this.setCuitArmado(respuesta);

//             })


//         } else {
//             console.log('ERROR longitud ' + idPersona.length)
//         }


//     }  

//     /**   mensajeSexo
//      * 
//      *  despliega un dialogo conde consulta por Masculino o Femenimo
//      * 
//      */
//     private mensajeSexo(){

//         // arma mensaje
//         this.sexoDialogoRef = this._matDialog.open(DipsAtencionDialogComponent, {
//             panelClass: 'atencion-dialog',
//             disableClose: true,
//             data      : {
//                 titulo: 'Identificación de Persona',
//                 linea1: '',
//                 linea2: 'Seleccione el Sexo del DNI ingresado',
//                 linea3: '',
//                 botonAceptar: 'Masculino',
//                 botonCancela: 'Femenino'
//             }
    
//         });

//         // cuando cierra mensaje
//         this.sexoDialogoRef.afterClosed().subscribe(respuesta => {

//             this.sexoDialogoRef = null;

//             this.sexoRespuesta.next(respuesta? 'M': 'F');
            
//         });                
//     }

//     /** cerosIzquierda
//      * 
//      * si la longitud del DNI es menor a 8 agrega los ceros faltantes
//      * 
//      * @param long 
//      * @param num 
//      */
//     private cerosIzquierda(long, num) {
//         return (long <= num.length) ? num : this.cerosIzquierda(long, "0" + num);
//     }

//     /** digitoVerificador
//      * 
//      * devuelve el digito verificador del CUIT ingresado
//      * 
//      * @param codigo 
//      */
//     digitoVerificador(codigo){
        
//         let cuit = codigo.substring(0,10);
//         let multiplo = 0;
//         let suma = 0;
//         let resto = 0;
//         let verificador = 0;

//         /** Se recorre los 10 digitos haciendo los siguientes multiplos
//          *  y sumas cada multiplicacion
//          * 
//          *      CUIT     -> 2016448089
//          *      Multiplo -> 5432765432
//          */

//         for (var digito = 9; digito >= 0; digito-- ){

//             if (multiplo < 2 || multiplo == 7){
//                 multiplo = 2;
//             } else {
//                 multiplo += 1
//             }

//             suma += cuit[digito] * multiplo;

//         } 

//         resto = suma % 11;      // Se calcula el resto
//         resto = 11 - resto;

//         verificador = (resto == 11)? 0: resto;

//         return verificador
//     }


//   // -----------------------------------------------------------------------------------------------------
//   // VALIDADORES
//   // -----------------------------------------------------------------------------------------------------


//     /** cuitOk
//      * 
//      * vefifica que el cuit ingresado sea correcto 
//      * 
//      */
//     cuitOk(): ValidatorFn {

//         return (control: AbstractControl): any => {
            
//             if ( !control ) { // no valor retorna
//                 return null;
//             }

//             let codigo = control.value.toLowerCase(); // se analiza solo en minusculas

//             codigo = codigo.replace(/\D/g, '');  // solo digitos

//             if (codigo.length == 11) {            // si es un cuit

//                 let verificador = this.digitoVerificador(codigo);

//                 // Compara digito
//                 return (verificador != codigo[10])? {'cuit-erroneo': true}: null;

//             } else if (codigo.length >= 9 && codigo.length != 11) {           // longitud erronea   
//                 return {'numero-erroneo': true}
//             }else { 
//                 return null;
//             }
//         }
//     }


//     // -----------------------------------------------------------------------------------------------------
//     // @ manejo OBJETOS
//     // -----------------------------------------------------------------------------------------------------

//     getAfipContribuyente(): Observable<any> {
//         return this.datoContribuyente.asObservable();
//     }

//     setAfipContribuyente(contribuyente) {
//         this.datoContribuyente.next(contribuyente);
//     }

//     getCuitArmador(): Observable<any> {
//         return this.cuitArmado.asObservable();
//     }

//     setCuitArmado(cuit) {
//         this.cuitArmado.next(cuit);
//     }

}
