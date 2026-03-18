import { Injectable } from '@angular/core';
import { PdfGeneratorService } from '@serv/pdf/pdf-crear//pdf-editor.service'
import { ComprobanteEstadoService } from './comprobante-estado.service';
import { PdfModalService } from '@serv/pdf/pdf-viewer/pdf-modal.service';

@Injectable({
  providedIn: 'root'
})
export class ImprimirComprobanteService {

  constructor(
    private _pdfService: PdfGeneratorService,
    private _pdfModalService: PdfModalService,

  ) { }

  async imprimirComprobante(comprobante: any) {
    console.log('Comprobante a imprimir:', comprobante);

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


    const pdfBlob = await this._pdfService.imprimirPDF(jsonFile, comprobante)

    //? Mostrar el PDF en el visor
    this._pdfModalService.showPdfModal(pdfBlob, 'Lista de Precios', 'lista-precios.pdf');


  }

}
