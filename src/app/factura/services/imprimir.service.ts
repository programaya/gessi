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

    switch (comprobante.codTipo) {
      case 'FA':
        jsonFile = 'pdf/factura.json';
        break;
      case 'CA':
        jsonFile = 'pdf/nota-credito.json';
        break;
      case 'DA':
        jsonFile = 'pdf/nota-debito.json';
        break;
      default:
        console.error('Tipo de comprobante no válido:', comprobante.codTipo);
        return;
    }


    const pdfBlob = await this._pdfService.imprimirPDF('pdf/precios.json', comprobante)

    //? Mostrar el PDF en el visor
    this._pdfModalService.showPdfModal(pdfBlob, 'Lista de Precios', 'lista-precios.pdf');


  }

}
