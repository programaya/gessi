Perfecto. Vamos a **completar tu código** para que no solo obtenga el **ticket de acceso (TA)**, sino que también **emita facturas electrónicas usando el WSFE de AFIP**.

Este será un sistema completo en **Cloud Functions**, que:

1. ✅ Obtiene el TA (como ya tienes).
2. ✅ Usa ese TA para autenticarse en **WSFEv1**.
3. ✅ Emite una factura (por ejemplo, tipo 6: Factura B).
4. ✅ Maneja errores con `ArcaError`.
5. ✅ Devuelve el CAE, número de comprobante y fecha de vencimiento.

---

## ✅ 1. Modelo de Factura Electrónica (completo)

```ts
// modelos.ts

export interface FacturaElectronica {
  tipoComprobante: number;     // 1=Factura A, 6=Factura B, etc.
  puntoVenta: number;          // Ej: 1
  concepto: number;            // 1=Producto, 2=Servicio, 3=Producto y servicio
  tipoDocumento: number;       // 80=CUIL, 86=CUIT, 96=DNI
  nroDocumento: number;
  importeTotal: number;
  importeGravado?: number;     // Si no se pasa, se asume igual a importeTotal
  importeNoGravado?: number;   // Default: 0
  importeIva?: number;         // Si no se pasa, se calcula
  moneda: string;              // 'PES', 'DOL'
  cotizacion?: number;         // Solo si moneda ≠ 'PES'
  fechaComprobante?: Date;     // Default: hoy
  periodoFacturadoDesde?: Date;
  periodoFacturadoHasta?: Date;
  formaPago?: string;
  cae?: string;
  caeFechaVencimiento?: Date;
  cbteNumero?: number;
}
```

---

## ✅ 2. Clase `WsfeService` – Emite facturas usando el TA

```ts
// wsfe.service.ts

import { createClient } from 'soap';
import * as admin from 'firebase-admin';
import { FacturaElectronica, ArcaResponse, TicketAcceso } from './modelos';
import { ArcaError } from './errores';
import { ArcaService } from './arca.service';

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
    private arcaService: ArcaService,
    private esDemo: boolean = false
  ) {}

  private get wsdlUrl(): string {
    return this.esDemo ? this.WSDL_WSFE_HOMO : this.WSDL_WSFE_PROD;
  }

  async emitir(factura: FacturaElectronica): Promise<ArcaResponse> {
    try {
      // 1. Obtener el TA
      const ta = await this.arcaService.obtener();

      // 2. Crear cliente SOAP para WSFE
      const client = await createClientAsync(this.wsdlUrl, {
        wsdl_options: { rejectUnauthorized: false },
        forceSoap12Headers: false
      });

      // 3. Calcular campos faltantes
      const gravado = factura.importeGravado ?? factura.importeTotal;
      const noGravado = factura.importeNoGravado ?? 0;
      const iva = factura.importeIva ?? (gravado * 0.21); // Ajustar según alicuotas reales

      const fecha = factura.fechaComprobante ?? new Date();
      const fechaStr = this.formatDate(fecha);

      // 4. Armar auth + request
      const auth = {
        Token: ta.token,
        Sign: ta.sign,
        Cuit: this.arcaService['cuit']
      };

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
            ImpTotal: factura.importeTotal,
            ImpTotConc: noGravado,
            ImpNeto: gravado,
            ImpOpEx: 0,
            ImpIVA: iva,
            ImpTrib: 0,
            FchServDesde: factura.periodoFacturadoDesde ? this.formatDate(factura.periodoFacturadoDesde) : undefined,
            FchServHasta: factura.periodoFacturadoHasta ? this.formatDate(factura.periodoFacturadoHasta) : undefined,
            FchVtoPago: fechaStr,
            MonId: factura.moneda,
            MonCotiz: factura.cotizacion ?? 1.0,

            // IVA Detalle (ejemplo: 21%)
            Iva: [
              {
                Id: 5, // 21%
                BaseImp: gravado,
                Importe: iva
              }
            ]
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

  private formatDate(date: Date): string {
    const d = new Date(date);
    return d.toISOString().split('T')[0].replace(/-/g, '');
  }

  private parseAFIPDate(afipDate: string): Date {
    const str = afipDate.toString().padStart(8, '0');
    const year = parseInt(str.substring(0, 4));
    const month = parseInt(str.substring(4, 6)) - 1;
    const day = parseInt(str.substring(6, 8));
    return new Date(year, month, day);
  }
}
```

---

## ✅ 3. Cloud Function: Ejemplo de Uso

```ts
// functions/index.ts

import * as functions from 'firebase-functions';
import { WsfeService } from './wsfe.service';
import { ArcaService } from './arca.service';
import { ArcaCredentials } from './modelos';

export const emitirFacturaElectronica = functions.https.onCall(async (data, context) => {
  // Validar autenticación (opcional)
  // if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'Requiere login');

  const { factura, cuit, certUrl, keyUrl, pathCuenta } = data;

  if (!factura) throw new functions.https.HttpsError('invalid-argument', 'Falta el objeto "factura"');

  const credenciales: ArcaCredentials = {
    cuit,
    certUrl,
    keyUrl,
    pathCuenta: pathCuenta || 'cuentas/123/' // Ajusta según tu DB
  };

  try {
    const arca = new ArcaService(credenciales, true); // true = homologación
    const wsfe = new WsfeService(arca, true);

    const resultado = await wsfe.emitir(factura);

    return resultado;

  } catch (error) {
    console.error('Error en emitirFacturaElectronica:', error);

    if (error instanceof ArcaError) {
      throw new functions.https.HttpsError('unknown', error.message, error.toJSON());
    }

    throw new functions.https.HttpsError('internal', 'Error interno al emitir la factura');
  }
});
```

---

## ✅ 4. Llamada desde frontend (ejemplo)

```ts
const factura = {
  tipoComprobante: 6,     // Factura B
  puntoVenta: 1,
  concepto: 1,            // Productos
  tipoDocumento: 80,      // CUIL
  nroDocumento: 20123456789,
  importeTotal: 1210,
  importeGravado: 1000,
  importeIva: 210,
  moneda: 'PES'
};

const callable = functions.httpsCallable('emitirFacturaElectronica');
callable({
  factura,
  cuit: 20123456789,
  certUrl: 'https://.../cert.pem',
  keyUrl: 'https://.../key.pem',
  pathCuenta: 'cuentas/123/'
}).then(result => {
  console.log('✅ CAE:', result.data.cae);
}).catch(err => {
  console.error('❌', err.message);
  // err.details tendrá el ArcaError
});
```

---

## ✅ Próximos pasos recomendados

- ✅ Guardar el comprobante en Firestore.
- ✅ Generar PDF con el CAE.
- ✅ Manejar secuencias de números de comprobante.
- ✅ Soportar múltiples alicuotas de IVA.
- ✅ Agregar tributos (ingresos brutos, percepciones).
- ✅ Reintento automático si falla por timeout.

---

¿Quieres que te genere:

- 📄 Un ejemplo de `FacturaElectronica` completa?
- 💾 Un servicio para guardar comprobantes en Firestore?
- 🧾 Un generador de PDF con `html-pdf` o similar?

Dime y te lo mando.