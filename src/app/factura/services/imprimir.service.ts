/**
 * Responsabilidad: implementación de imprimir.service dentro de src/app/factura/services.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { inject, Injectable, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

// Service
import { resolverIVA } from '@serv/arca/afip.interfase';
import { NumerosALetrasService } from '@serv/letras-numero/letras-numero.service'
import { CuentaDatosService } from '@dbTabla/cuenta-datos.service'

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

  #cuentaDatosService = inject(CuentaDatosService);

  private _esTicket: boolean = false;

  constructor(
    private _pdfService: PdfGeneratorService,
    private _pdfModalService: PdfModalService,
    private _letrasService: NumerosALetrasService

  ) { }
  /** Genera y abre el PDF; informa errores para no simular una impresión exitosa. */
  async imprimirComprobante(comprobante: any, cuenta: any) {

    await this.datosParaPDF(comprobante, cuenta)

    let jsonFile = ''
    let filePDF = ''
    let nombrePDF = ''

    this._esTicket = this.#cuentaDatosService.hasFlag(cuenta.datos, 1)

    switch (comprobante.docTipo) {
      // Comprobantes A
      case 'FA':
        if (this._esTicket) {
          jsonFile = 'pdf/factura/ticketA.json';
        } else {
          jsonFile = 'pdf/factura/facturaA.json';
        }

        nombrePDF = 'Factura A';
        filePDF = 'facturaA.pdf';

        break;

      case 'CA':
        jsonFile = 'pdf/factura/notacreditoA.json';
        nombrePDF = 'Nota de Crédito A';
        filePDF = 'notacreditoA.pdf';
        break;
      case 'DA':
        jsonFile = 'pdf/factura/notadebitoA.json';
        nombrePDF = 'Nota de Débito A';
        filePDF = 'notadebitoA.pdf';
        break;

      // Comprobantes B
      case 'FB':
        if (this._esTicket) {
          jsonFile = 'pdf/factura/ticketB.json';
        } else {
          jsonFile = 'pdf/factura/facturaB.json';
        }

        nombrePDF = 'Factura B';
        filePDF = 'facturaB.pdf';

        break;

      case 'CB':
        jsonFile = 'pdf/factura/notacreditoB.json';
        nombrePDF = 'Nota de Crédito B';
        filePDF = 'notacreditoB.pdf';
        break;
      case 'DB':
        jsonFile = 'pdf/factura/notadebitoB.json';
        nombrePDF = 'Nota de Débito B';
        filePDF = 'notadebitoB.pdf';
        break;

      case 'FC':
        jsonFile = 'pdf/factura/facturaC.json';
        nombrePDF = 'Factura C';
        filePDF = 'facturaC.pdf';
        break;
      case 'CC':
        jsonFile = 'pdf/factura/notacreditoC.json';
        nombrePDF = 'Nota de Crédito C';
        filePDF = 'notacreditoC.pdf';
        break;
      case 'DC':
        jsonFile = 'pdf/factura/notadebitoC.json';
        nombrePDF = 'Nota de Débito C';
        filePDF = 'notadebitoC.pdf';
        break;
      case 'O':
        jsonFile = 'pdf/factura/orden.json';
        nombrePDF = 'Orden';
        filePDF = 'orden.pdf';
        break;
      case 'P':
        jsonFile = 'pdf/factura/presupuesto.json';
        nombrePDF = 'Presupuesto';
        filePDF = 'presupuesto.pdf';
        break;
      default:
        throw new Error(`No hay plantilla de impresión para el tipo ${comprobante.docTipo}.`);
    }

    const pdfBlob = await this._pdfService.imprimirPDF(jsonFile, this._datosPDF)

    //? Mostrar el PDF en el visor
    this._pdfModalService.showPdfModal(pdfBlob, nombrePDF, filePDF);

  }

  async datosParaPDF(comprobante: any, cuenta: any) {

    const { ivaCod, ivaDesc } = resolverIVA(cuenta.fiscal.iva);

    this._datosPDF = {

      // Datos de la cuenta (empresa/sucursal)
      cuenta: {
        ...cuenta,
        fiscal: {
          ...cuenta?.fiscal,
          ivadesc: ivaDesc
        }
      },

      // Datos del comprobante (factura/nota)
      comprobante: {
        ...comprobante,
        letras: this._letrasService.numeroALetras(comprobante.totales.total)
      }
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

    return plantilla || null;
  }

}
