// src/app/facturas/emitir/procesar/emitters/arca.emitter.ts

import { FacturaElectronica, ArcaResponse } from '@cf/factura/arca/modelos'
import { Injectable } from '@angular/core';
import { ComprobanteEmitter } from './comprobante-emitter.interface';
import { Observable, of } from 'rxjs'; // ✅ Para versión temporal

@Injectable()
export class ArcaEmitter implements ComprobanteEmitter {
    // ✅ Implementación TEMPORAL (mientras desarrollas)
    emitir(comprobante: FacturaElectronica): Observable<ArcaResponse> {
        // Simulamos éxito para pruebas (reemplaza con lógica real después)
        return of({
            success: true,
            numero: comprobante.cbteDesde,
            cae: 'TEMP_' + comprobante.cbteDesde,
            vencimientoCae: new Date(),
            reproceso: false,
            observaciones: []
        });
    }

    soportaTipo(tipo: string): boolean {
        return ['F', 'C', 'D'].includes(tipo);
    }
}

