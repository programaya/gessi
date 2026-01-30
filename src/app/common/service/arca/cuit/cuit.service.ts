import { Injectable } from '@angular/core';
import { AbstractControl, ValidatorFn } from '@angular/forms';

// RXJS
import { BehaviorSubject, Subject, Observable } from 'rxjs';

// DIALOGO ATENCION
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

@Injectable({
  providedIn: 'root'
})

export class CuitService {

  // OBJETOS
  //     private datoContribuyente: BehaviorSubject<any> = new BehaviorSubject<any>("");  
  private _sexoRespuesta: Subject<any> = new Subject<any>();
  private _cuitArmado: Subject<any> = new Subject<any>();

  constructor(
    private _dipsAlertaService: DipsAlertaService,
    private _dipsDialogoService: DipsDialogoService,
  ) { }

  // -----------------------------------------------------------------------------------------------------
  // MANEJO DE CUIT
  // -----------------------------------------------------------------------------------------------------

  busquedaCUIT(idPersona: any) {

    idPersona = idPersona.replace(/\D/g, ''); // solo numeros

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
  }

  /** armaCUIT
   * 
   * esta funcion arma el CUIT a partir de un DNI
   * 
   * @param idPersona 
   */
  async armaCUIT(idPersona: any): Promise<void> {
    let respuesta: any;

    idPersona = idPersona.replace(/\D/g, ''); // solo dígitos

    if (idPersona.length === 11) {
      // Ya es un CUIT: validarlo antes de emitir
      const esValido = await this.cuitOk(idPersona);
      if (esValido) {
        this.setCuitArmado(idPersona);
      }
    } else if (idPersona.length <= 8 && idPersona.length > 0) {
      idPersona = this._cerosIzquierda(8, idPersona);

      try {
        const genero = await this._dipsDialogoService.confirm(
          `Seleccione el Sexo del DNI ${idPersona}`,
          {
            titulo: 'Dato de Cliente',
            btnAceptar: 'Masculino',
            btnCancela: 'Femenino'
          }
        ).toPromise();

        const sexo = genero ? 'M' : 'F';
        const digito = (sexo === 'M') ? this.digitoVerificador('20' + idPersona) : this.digitoVerificador('27' + idPersona);

        if (digito === 10) {
          switch (sexo) {
            case 'M':
              respuesta = '23' + idPersona + '9';
              break;
            case 'F':
              respuesta = '23' + idPersona + '4';
              break;
          }
        } else {
          respuesta = (sexo === 'M') ? '20' + idPersona + digito : '27' + idPersona + digito;
        }

        // Validar el CUIT generado antes de emitirlo
        const esValido = await this.cuitOk(respuesta);
        if (esValido) {
          this.setCuitArmado(respuesta);
        }
      } catch (error) {
        console.error('Diálogo cancelado o falló:', error);
      }
    } else {
      console.log('ERROR longitud:', idPersona.length);
      this._dipsAlertaService.warning('Longitud incorrecta de DNI o CUIT', '', 3000, true);

    }
  }

  /** cerosIzquierda
   * 
   * si la longitud del DNI es menor a 8 agrega los ceros faltantes
   * 
   * @param long 
   * @param num 
   */
  private _cerosIzquierda(long: number, num: any): any {
    return (long <= num.length) ? num : this._cerosIzquierda(long, "0" + num);
  }

  /** digitoVerificador
   * 
   * devuelve el digito verificador del CUIT ingresado
   * 
   * @param codigo 
   */
  digitoVerificador(codigo: any): number {
    codigo = codigo.replace(/\D/g, '');  // solo digitos

    let cuit = codigo.substring(0, 10);
    let multiplo = 0;
    let suma = 0;
    let resto = 0;
    let verificador = 0;

    /** Se recorre los 10 digitos haciendo los siguientes multiplos
     *  y sumas cada multiplicacion
     * 
     *      CUIT     -> 2016448089
     *      Multiplo -> 5432765432
     */

    for (var digito = 9; digito >= 0; digito--) {

      if (multiplo < 2 || multiplo == 7) {
        multiplo = 2;
      } else {
        multiplo += 1
      }

      suma += cuit[digito] * multiplo;

    }

    resto = suma % 11;      // Se calcula el resto
    resto = 11 - resto;

    verificador = (resto == 11) ? 0 : resto;

    return verificador
  }

  /** cuitOk
   * 
   * vefifica que el cuit ingresado sea correcto 
   * 
   */
  async cuitOk(cuit: string): Promise<boolean> {

    cuit = cuit.replace(/\D/g, '');  // solo digitos
    if (cuit.length == 11) {         // si es un cuit

      let verificador = this.digitoVerificador(cuit);

      // Compara digito
      if (verificador !== parseInt(cuit[10], 10)) {
        this._dipsAlertaService.warning('CUIT incorrecto', '', 3000, true);

        return false
      } else {
        return true;
      }

    } else {
      this._dipsAlertaService.warning('CUIT incorrecto', '', 3000, true);
      return false;
    }
  }


  // -----------------------------------------------------------------------------------------------------
  // @ manejo OBJETOS
  // -----------------------------------------------------------------------------------------------------

  // getAfipContribuyente(): Observable<any> {
  //     return this.datoContribuyente.asObservable();
  // }

  // setAfipContribuyente(contribuyente) {
  //     this.datoContribuyente.next(contribuyente);
  // }

  getCuitArmado(): Observable<any> {
    return this._cuitArmado.asObservable();
  }

  setCuitArmado(cuit: any) {
    this._cuitArmado.next(cuit);
  }

}
