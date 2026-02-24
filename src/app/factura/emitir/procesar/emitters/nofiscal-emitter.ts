// src/app/facturas/emitir/procesar/emitters/nofiscal.emitter.ts

import { FacturaElectronica } from '@cf/factura/arca/modelos'
import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import { ComprobanteEmitter } from './comprobante-emitter.interface';

@Injectable()
export class NoFiscalEmitter implements ComprobanteEmitter {
    emitir(comprobante: FacturaElectronica) {
        // Lógica de guardado local (ej: IndexedDB)
        return of({ success: true, numero: comprobante.cbteDesde });
    }

    soportaTipo(tipo: string): boolean {
        // Tipos que NO requieren AFIP: R, X, Y (Recibos)
        return ['R', 'X', 'Y'].includes(tipo);
    }
}