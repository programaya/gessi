// src/app/facturas/emitir/procesar/emitters/comprobante-emitter.interface.ts

import { Observable } from 'rxjs';
import { FacturaElectronica, ArcaResponse } from '@cf/factura/arca/modelos';

export interface ComprobanteEmitter {
    //    emitir(comprobante: FacturaElectronica): Observable<ArcaResponse>;
    soportaTipo(tipo: string): boolean;
}