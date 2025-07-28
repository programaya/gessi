import { Component } from '@angular/core';
import { FacturaElectronica, 
         ArcaCredentials } from '@cf/arca-client';
import { ArcaService } from '@fe/services/arca.service'
import { DipsUsuarioService } from '@serv/usuario/usuario.service'

@Component({
  selector: 'app-fe',
  template: `<button (click)="emitirFactura()">Emitir Factura</button>`
})
export class FEComponent {

  cuentaDatos: any

  constructor(
    private _arcaService: ArcaService,
    private _usuarioService: DipsUsuarioService,
  ) {

    // Datos de cuenta
    this._usuarioService.cuenta$.subscribe((cuenta) => {
        this.cuentaDatos = cuenta
        })
    
    
    const pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`
      
  }

  emitirFactura() {

    const credenciales: ArcaCredentials = {

        certUrl: `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/arca.crt`,
        keyUrl:  `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/arca.key`,
        cuit: 20123456789,
        puntoVenta: 1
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
      error: (error) => console.error('Error:', error)
    });
  }
}