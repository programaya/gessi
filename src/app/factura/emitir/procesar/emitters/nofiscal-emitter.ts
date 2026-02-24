// src/app/facturas/emitir/procesar/emitters/nofiscal.emitter.ts

import { FacturaElectronica } from '@cf/factura/arca/modelos';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ComprobanteEmitter } from './comprobante-emitter.interface';
import { ArcaResponse } from '@cf/factura/arca/modelos'; // Aseguramos importar el tipo

@Injectable()
export class NoFiscalEmitter implements ComprobanteEmitter {
    emitir(comprobante: FacturaElectronica): Observable<ArcaResponse> {
        return of({
            success: true,
            numero: comprobante.cbteDesde,
            cae: '', // ✅ Obligatorio pero vacío (no aplica para no fiscales)
            vencimientoCae: null, // Si es requerido en ArcaResponse
            // ... otras propiedades requeridas por ArcaResponse
        });
    }

    soportaTipo(tipo: string): boolean {
        return ['X', 'Y'].includes(tipo); // Como corregimos antes
    }
}