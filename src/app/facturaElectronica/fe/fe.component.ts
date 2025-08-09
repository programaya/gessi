import { Component } from '@angular/core';
import { FacturaElectronica, 
         ArcaCredentials } from '@cf/arca/modelos';

import { ArcaService } from '@fe/services/arca.service'
import { DipsUsuarioService } from '@serv/usuario/usuario.service'
import { getStorage, ref, getDownloadURL } from 'firebase/storage';

// Dialogo
import { DipsDialog } from '@comun/dialogo/dips-dialog.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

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
  ) {

    // Datos de cuenta
    this._usuarioService.cuenta$.subscribe((cuenta) => {
        this.cuentaDatos = cuenta
        })
    
    
    this.pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`

  }

  async emitirFactura() {
    const certUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.crt');
    const keyUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.key');

    const credenciales: ArcaCredentials = {
        certUrl: certUrl,
        keyUrl:  keyUrl,
        cuit: 20123456789,
        puntoVenta: 1,
        pathCuenta: `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/`
    }      

    const factura: FacturaElectronica = {
      tipoComprobante: 6,
      puntoVenta: 1,
      concepto: 1,
      tipoDocumento: 96,
      nroDocumento: 12345678,
      cbteDesde: 1,
      cbteHasta: 1,
      impTotal: 1210.0,
      impTotConc: 0,
      impNeto: 1000.0,
      impOpEx: 0,
      impIVA: 210.0,
      impTrib: 0,
      monId: 'PES',
      monCotiz: 1,
      iva: [{ id: 5, baseImp: 1000.0, importe: 210.0 }]
    };

    this._arcaService.enviarFactura(credenciales, factura).subscribe({
      next: (response) => console.log('Factura emitida:', response),
      error: (err) => {
        const msg  = err.error?.message || 'Error desconocido';
        const msg2 = err.error?.details.split(':') || '';

        // arma mensaje
        this.atencionDialogoRef = this._matDialog.open(DipsDialog, {
          width: '250px',
          enterAnimationDuration: '3000ms', 
          exitAnimationDuration: '1500ms',      

          data      : {
              titulo: 'ARCA Informa',
              linea1: msg,
              linea2: msg2[3],
              linea3: '',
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

