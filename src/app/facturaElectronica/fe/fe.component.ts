import { Component } from '@angular/core';
import { FacturaElectronica, 
         ArcaCredentials } from '@cf/factura/arca/modelos'

import { ArcaService } from '@fe/services/arca.service'
import { DipsUsuarioService } from '@serv/usuario/usuario.service'
import { getStorage, ref, getDownloadURL } from 'firebase/storage';

// Dialogo
import { DipsDialog } from '@base/src/app/common/service/dialogo/dips-dialog.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AlertaService } from '@base/src/app/common/service/alerta/dips-alerta.service';

@Component({
  selector: 'app-fe',
  template: `<button (click)="emitirFactura()">Emitir Factura</button>`
})
export class FEComponent {

  cuentaDatos: any

  atencionDialogoRef?: MatDialogRef<DipsDialog>

  pathCertificado: any

  constructor(
    private _arcaService: ArcaService,
    private _usuarioService: DipsUsuarioService,
    private _matDialog: MatDialog,
    private _alertaService: AlertaService
  ) {

    // Datos de cuenta
    this._usuarioService.cuenta$.subscribe((cuenta) => {
        this.cuentaDatos = cuenta
        })
    
    
    this.pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`

  }

  async emitirFactura() {

    this._alertaService.info('Emitiendo factura...', "home", 6000)


    const certUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.crt');
    const keyUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.key');

    const credenciales: ArcaCredentials = {
        certUrl: certUrl,
        keyUrl:  keyUrl,
        cuit: 20164480896,    // cuit del emisor
        puntoVenta: 1,
        pathCuenta: `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/`
    }      

    //! provisorio
    const fecha = new Date();
    const fechaStr = fecha.toISOString().split('T')[0].replace(/-/g, '');

    const factura: FacturaElectronica = {
      tipoComprobante: 6,
      puntoVenta: 1,
      concepto: 1,
      tipoDocumento: 96,
      nroDocumento: 12345678,
      cbteDesde: 1,
      cbteHasta: 1,
      cbteFecha: fechaStr,
      impTotal: 1210.0,
      impTotConc: 0,
      impNeto: 1000.0,
      impOpEx: 0,
      impTrib: 0,
      impIVA: 210.0,
      monId: 'PES',
      monCotiz: 1,
//      iva: [{ id: 5, baseImp: 1000.0, importe: 210.0 }],

      // fchServDesde?:      string; //Fecha de inicio del servicio (opcional, formato AAAAMMDD)
      // fchServHasta?:      string; //Fecha de fin del servicio (opcional, formato AAAAMMDD)
      // fchVtoPago?:        string; //Fecha de vencimiento de pago (opcional, formato AAAAMMDD)
      // CanMisMonExt?:       string; // S o N. Se cancela en misma moneda del comprobante (moneda extranjera).
      CondIVAReceptorId: 0 //!Condición Frente al IVA del receptor. método “FEParamGetCondicionIvaReceptor”
  
      /** Comprobantes asociados (notas de débito/crédito) */
      // cbtesAsoc?: Array<{         // Array para informar los comprobantes asociados
      //     tipo:     number; // Tipo de comprobante asociado
      //     ptoVta:   number; // Punto de venta del comprobante asociado
      //     nro:      number; // Número del comprobante asociado
      //     Cuit?:    string; // Cuit emisor del comprobante asociado
      //     CbteFch?: string; //Fecha del comprobante asociado
      // }>;
  
      /** Otros tributos aplicables */
      // tributos?: Array<{          //Array para informar los tributos asociados  
      //     id:       number; // Código del tributo (ver getTiposTributo)
      //     desc?:    string; //Descripción del tributo 
      //     baseImp:  number; //Base imponible para el cálculo del tributo
      //     alic:     number; //Alícuota del tributo
      //     importe:  number; // Importe del tributo
      // }>;    
  
      /** Detalle de alícuotas de IVA aplicadas */
      // iva?: Array<{               // Array para informar las alícuotas
      //     id:      number; // Código de alícuota de IVA (ver ARCA_ALICUOTAS_IVA)
      //     baseImp: number; // Base imponible para el cálculo del IVA
      //     importe: number; // Importe del IVA
      // }>;
  
      // opcionales?: Array<{        // Array de campos auxiliares
      //     id:      number         // id de la opcion
      //     valor:   string         // valor
      // }>;
  
      // compradores?: Array<{         // Array para informar los múltiples compradores.
      //     docTipo:    number;  // Tipo de documento del comprador  
      //     cocNro:     string;  // Número de documento del comprador
      //     porcentaje: number;  // Porcentaje de titularidad que tiene el comprador
      // }>;
  
      // PeriodoAsoc?: Array<{         // Periodo Asociado
      //     FchDesde: string    // Fecha de Inicio del perioro
      //     FchHasta: string    // Fecha del fin del inicio
      // }>
  
      // actividades?: Array <{        // Array para informar las actividades asociadas
      //     id: number;               // Id de la actividad
      // }>      
   
    };

    this._arcaService.enviarFactura(credenciales, factura).subscribe({
      next: (response) => console.log('Factura emitida:', response),
      error: (err) => {

      // this._alertaService.cerrar()

        const msg  = err.error?.message || 'Error desconocido';
        const msg2 = err.error?.details.split(':') || err.error?.details;

        console.log("array ", msg2, msg2.length)

        // arma mensaje
        this.atencionDialogoRef = this._matDialog.open(DipsDialog, {
          width: '250px',
          enterAnimationDuration: '3000ms', 
          exitAnimationDuration: '1500ms',      

          data      : {
              titulo: 'ARCA Informa',
              linea1: msg,
              linea2: msg2.length == 1 ? msg2[0] : msg2[2],
              linea3: msg2.length == 1 ? '' : msg2[1],
              btnAceptar: 'Entendido',
              btnCancela: '',
              unBoton: true
          }
  
        });

        // cuando cierra mensaje
        this.atencionDialogoRef.afterClosed().subscribe(respuesta => {
  
            if ( !respuesta ) {
                console.log("respuesta NO", respuesta)

            } else {
                console.log("respuesta OK", respuesta)
            }
        });  
        
        // O actuar según el tipo
        // if (err.error?.errorCode === 'CERTIFICATE_EXPIRED') {
        //   this.router.navigate(['/admin/certificados']);
        // }
      }
    });
  }



  private async _obtenerUrlDescarga(ruta: string): Promise<string> {
    try {
      const storage = getStorage();
      const fileRef = ref(storage, ruta);
      const url = await getDownloadURL(fileRef);
      return url; // Incluye token si el archivo es privado
    } catch (error: any) {
      console.error('Error al obtener URL de descarga para la ruta:', ruta, error);
  
      if (error.code === 'storage/object-not-found') {
        throw new Error(`El archivo no existe en la ruta: ${ruta}`);
      } else if (error.code === 'storage/unauthorized') {
        throw new Error(`No tienes permisos para acceder al archivo: ${ruta}`);
      } else if (error.code === 'storage/unknown') {
        throw new Error(`Error desconocido al acceder al archivo: ${ruta}`);
      } else {
        throw new Error(`Error al obtener URL de descarga: ${error.message}`);
      }
    }
  }
}

