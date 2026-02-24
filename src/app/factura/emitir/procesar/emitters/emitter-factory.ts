// src/app/facturas/emitir/procesar/emitters/emitter.factory.ts

import { Injectable } from '@angular/core';
import { ComprobanteEmitter } from './comprobante-emitter.interface';
import { ArcaEmitter } from './arca.emitter';
import { ReciboInternoEmitter } from './recibo-interno.emitter';

@Injectable({ providedIn: 'root' })
export class EmitterFactory {
    private emitters: ComprobanteEmitter[];

    constructor(
        arcaEmitter: ArcaEmitter,
        reciboInternoEmitter: ReciboInternoEmitter
    ) {
        this.emitters = [arcaEmitter, reciboInternoEmitter];
    }

    getEmitter(tipo: string): ComprobanteEmitter {
        // Busca un emitter que soporte el tipo
        const emitter = this.emitters.find(e => e.soportaTipo(tipo));

        // Si no encuentra, usa el fallback (recibo interno)
        return emitter || this.emitters[1];
    }
}