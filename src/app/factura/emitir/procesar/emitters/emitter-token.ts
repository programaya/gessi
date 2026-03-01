// facturas/emitir/procesar/emitters/emitter-token.ts

import { InjectionToken } from '@angular/core';
import { ComprobanteEmitter } from './comprobante-emitter.interface';

export const COMPROBANTE_EMITTERS = new InjectionToken<ComprobanteEmitter[]>(
    'COMPROBANTE_EMITTERS',
    {
        factory: () => [],
        //providedIn: 'root'
    }
);