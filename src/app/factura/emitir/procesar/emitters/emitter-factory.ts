// src/app/facturas/emitir/procesar/emitters/emitter.factory.ts

import { Injectable, Inject } from '@angular/core';
//import { ArcaEmitter } from './arca-emitter';
import { ComprobanteEmitter } from './comprobante-emitter.interface';
//import { NoFiscalEmitter } from './nofiscal-emitter';
import { COMPROBANTE_EMITTERS } from './emitter-token';

@Injectable({ providedIn: 'root' })
export class EmitterFactory {
    //    private emitters: ComprobanteEmitter[];

    constructor(
        // arcaEmitter: ArcaEmitter,
        // noFiscalEmitter: NoFiscalEmitter
        @Inject(COMPROBANTE_EMITTERS) private emitters: ComprobanteEmitter[]
    ) {
        // this.emitters = [arcaEmitter, noFiscalEmitter];
    }

    getEmitter(tipo: string): ComprobanteEmitter {
        // Busca un emitter que soporte el tipo
        const emitter = this.emitters.find(e => e.soportaTipo(tipo));

        if (!emitter) {
            throw new Error(
                `No emitter implemented for tipo: ${tipo}. ` +
                `Ensure a ComprobanteEmitter supports this type.`
            );
        }

        return emitter;
        // Si no encuentra, usa el fallback (recibo interno)
        //        return emitter || this.emitters[1];
    }
}
