import { Injectable, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

// PDF
import { PdfModalService } from '@serv/pdf/pdf-viewer/pdf-modal.service';
import { PdfGeneratorService } from '@serv/pdf/pdf-crear//pdf-editor.service'


@Injectable({
  providedIn: 'root'
})
export class ImprimirComprobanteService {

  private _subscription: Subscription | null = null;
  private _cuentaDato: any;
  private _datosPDF: any;


  constructor(
    private _pdfService: PdfGeneratorService,
    private _pdfModalService: PdfModalService,

  ) { }



  async imprimirComprobante(comprobante: any, cuenta: any) {

    await this.datosParaPDF(comprobante, cuenta)

    let jsonFile = ''

    switch (comprobante.docTipo) {
      // Comprobantes A
      case 'FA':
        jsonFile = 'pdf/factura/facturaA.json';
        break;
      case 'CA':
        jsonFile = 'pdf/factura/notacreditoA.json';
        break;
      case 'DA':
        jsonFile = 'pdf/factura/notadebitoA.json';
        break;

      // Comprobantes B
      case 'FB':
        jsonFile = 'pdf/factura/facturaB.json';
        break;
      case 'CB':
        jsonFile = 'pdf/factura/notacreditoB.json';
        break;
      case 'DB':
        jsonFile = 'pdf/factura/notadebitoB.json';
        break;

      case 'O':
        jsonFile = 'pdf/factura/orden.json';
        break;
      case 'P':
        jsonFile = 'pdf/factura/presupuesto.json';
        break;
      default:
        console.error('Tipo de comprobante no válido:', comprobante.docTipo);
        return;
    }

    console.log("datos PDF", this._datosPDF)
    console.log("jsonFile", jsonFile)
    console.log("comprobante", this._datosPDF.comprobante.numero)
    console.log("cuenta", this._datosPDF.cuenta.foto)




    const pdfBlob = await this._pdfService.imprimirPDF(jsonFile, this._datosPDF)

    //? Mostrar el PDF en el visor
    this._pdfModalService.showPdfModal(pdfBlob, 'Lista de Precios', 'lista-precios.pdf');


  }

  async datosParaPDF(comprobante: any, cuenta: any) {

    this._datosPDF = {
      // Datos de la cuenta (empresa/sucursal)
      cuenta: cuenta || {},

      // Datos del comprobante (factura/nota)
      comprobante: comprobante,
    }

  }

  // Helper para mapear docTipo → plantilla
  private _obtenerPlantilla(docTipo: string): string | null {
    const plantillas: Record<string, string> = {
      // Tipo A
      'FA': 'pdf/factura/facturaA.json',
      'CA': 'pdf/factura/notacreditoA.json',
      'DA': 'pdf/factura/notadebitoA.json',
      // Tipo B
      'FB': 'pdf/factura/facturaB.json',
      'CB': 'pdf/factura/notacreditoB.json',
      'DB': 'pdf/factura/notadebitoB.json',
      // Otros
      'O': 'pdf/factura/orden.json',
      'P': 'pdf/factura/presupuesto.json'
    };

    const plantilla = plantillas[docTipo];
    if (!plantilla) {
      console.error('Tipo de comprobante no válido:', docTipo);
    }
    return plantilla || null;
  }


}
