// src/app/facturas/emitir/procesar/emitters/arca.emitter.ts

import { FacturaElectronica } from '@cf/factura/arca/modelos'
import { Injectable } from '@angular/core';
import { ArcaService } from '@fe/services/arca.service';
import { ComprobanteEmitter } from './comprobante-emitter.interface';

@Injectable()
export class ArcaEmitter implements ComprobanteEmitter {
    constructor(private arcaService: ArcaService) { }

    // emitir(comprobante: FacturaElectronica) {
    //     return  this.arcaService.enviarFactura(comprobante);
    // }

    soportaTipo(tipo: string): boolean {
        // Tipos que requieren AFIP: F, C, D (Factura, NC, ND)
        return ['F', 'C', 'D'].includes(tipo);
    }
}

