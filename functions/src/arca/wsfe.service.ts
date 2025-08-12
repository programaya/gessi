// wsfe.service.ts

import { createClient } from 'soap';
//import * as admin from 'firebase-admin';
import { FacturaElectronica, ArcaResponse } from './modelos';
import { ArcaError } from './errores';
import { TicketService } from './ticket.Service';

const createClientAsync = (url: string, options: any = {}) => {
  return new Promise<any>((resolve, reject) => {
    createClient(url, options, (err, client) => {
      if (err) reject(err);
      else resolve(client);
    });
  });
};

export class WsfeService {
  private readonly WSDL_WSFE_HOMO = 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx?WSDL';
  private readonly WSDL_WSFE_PROD = 'https://servicios1.afip.gov.ar/wsfev1/service.asmx?WSDL';

  constructor(
    private ticketService: TicketService,    
    private esDemo: boolean = false
  ) {}

  private get wsdlUrl(): string {
    return this.esDemo ? this.WSDL_WSFE_HOMO : this.WSDL_WSFE_PROD;
  }

  async emitir(factura: FacturaElectronica): Promise<ArcaResponse> {
    try {
      // 1. Obtener el TA
      const ta = await this.ticketService.obtener();

      // 2. Crear cliente SOAP para WSFE
      const client = await createClientAsync(this.wsdlUrl, {
        wsdl_options: { rejectUnauthorized: false },
        forceSoap12Headers: false
      });

      // 3. Calcular campos faltantes
      // const fecha = factura.cbteFecha ?? new Date();
      // const fechaStr = this.formatDate(fecha);

      // 4. Armar auth + request
      const auth = {
        Token: ta.token,
        Sign: ta.sign,
        Cuit: this.ticketService['cuit']
      };

      console.log("")

      const feCAEReq = {
        FeCabReq: {
          CbteTipo: factura.tipoComprobante,
          PtoVta: factura.puntoVenta,
          CantidadReg: 1
        },
        FeDetReq: {
          FECAEDetRequest: {
            Concepto: factura.concepto,
            DocTipo: factura.tipoDocumento,
            DocNro: factura.nroDocumento,
            CbteDesde: null, // AFIP lo asigna
            CbteHasta: null,
            ImpTotal: factura.impTotal,
            ImpTotConc: factura.impTotConc,
            ImpNeto: factura.impNeto,
            ImpOpEx: factura.impOpEx,
            ImpTrib: factura.impTrib,
            ImpIVA: factura.impIVA,
            FchServDesde: factura.fchServDesde,
            FchServHasta: factura.fchServHasta,
            FchVtoPago: factura.fchVtoPago,
            MonId: factura.monId,
            MonCotiz: factura.monCotiz,
            CanMisMonExt: factura.CanMisMonExt,
            CondIVAReceptorId: factura.CondIVAReceptorId,
            CbtesAsoc: factura.cbtesAsoc,
            Tributos: factura.tributos,
            Iva: factura.iva,
            Opcionales: factura.opcionales,
            Compradores: factura.compradores,
            PeriodoAsoc: factura.PeriodoAsoc,
            Actividades: factura.actividades
          }
        }
      };

      // 5. Llamar a FECAESolicitar
      const result = await new Promise<any>((resolve, reject) => {
        client.FECAESolicitar({ Auth: auth, FeCAEReq: feCAEReq }, (err: any, res: any) => {
          if (err) {
            return reject(new ArcaError(
              'Error de conexión con WSFE',
              'WSFE_SOAP_ERROR',
              err.message,
              err
            ));
          }
          resolve(res.FECAESolicitarResult);
        });
      });

      // 6. Procesar respuesta
      const caeResponse = result?.FeDetResp?.FECAEDetResponse?.[0];

      if (!caeResponse) {
        throw new ArcaError(
          'Respuesta vacía de AFIP',
          'WSFE_EMPTY_RESPONSE',
          JSON.stringify(result)
        );
      }

      // ¿Hubo errores?
      if (result.Errors) {
        const error = result.Errors.Err[0];
        throw new ArcaError(
          `AFIP rechazó la factura: ${error.ErrMsg}`,
          `CAE_ERROR_${error.ErrCode}`,
          `Código: ${error.ErrCode}`
        );
      }

      if (caeResponse.Resultado !== 'A') {
        const obs = caeResponse.Observaciones?.Obs?.[0];
        throw new ArcaError(
          `Factura rechazada: ${obs?.Detalle || 'Sin detalles'}`,
          `CAE_RECHAZADA_${caeResponse.CodAutorizacion || 'N/A'}`,
          `Obs: ${JSON.stringify(caeResponse.Observaciones)}`
        );
      }

      // 7. Éxito
      const cae = caeResponse.CAE;
      const vto = this.parseAFIPDate(caeResponse.CAEFchVto);
      const cbteNumero = caeResponse.CbteDesde;

      return {
        success: true,
        cae,
        caeFechaVencimiento: vto,
        numero: cbteNumero,
        puntoVenta: factura.puntoVenta,
        tipoComprobante: factura.tipoComprobante,
        message: 'Factura emitida con éxito'
      };

    } catch (error) {
      if (error instanceof ArcaError) throw error;
      throw new ArcaError(
        'Error interno al emitir factura',
        'INTERNAL_ERROR',
        'Error en WsfeService.emitir',
        error
      );
    }
  }

  // private formatDate(date: Date): string {
  //   const d = new Date(date);
  //   return d.toISOString().split('T')[0].replace(/-/g, '');
  // }

  private parseAFIPDate(afipDate: string): Date {
    const str = afipDate.toString().padStart(8, '0');
    const year = parseInt(str.substring(0, 4));
    const month = parseInt(str.substring(4, 6)) - 1;
    const day = parseInt(str.substring(6, 8));
    return new Date(year, month, day);
  }
}