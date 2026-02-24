// src/app/facturas/emitir/procesar/emitters/comprobante-emitter.interface.ts

import { Observable } from 'rxjs';
import { FacturaElectronica, RespuestaFactura } from '@cf/factura/arca/modelos';

export interface ComprobanteEmitter {
    emitir(comprobante: FacturaElectronica): Observable<RespuestaFactura>;
    soportaTipo(tipo: string): boolean;
}