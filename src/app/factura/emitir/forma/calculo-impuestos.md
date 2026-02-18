# Fórmulas de Cálculo de Impuestos para Productos - Contexto Argentina

Te propongo una estructura modular y reutilizable en TypeScript para calcular y desglosar impuestos, considerando el contexto fiscal argentino (AFIP) y tu aplicación Angular.

## 📋 Modelo de Datos

```typescript
// models/impuestos.model.ts
export interface ConfiguracionImpuestos {
  // IVA (por defecto 21%)
  ivaPorcentual: number; // ej: 0.21
  
  // Ingresos Brutos
  ingresosBrutosPorcentual: number; // ej: 0.03
  
  // Impuestos Internos
  impuestosInternos: {
    fijo: number;        // monto fijo por unidad
    porcentual: number;  // ej: 0.05
  };
  
  // Percepciones
  percepciones: {
    iva: number;         // ej: 0.10
    ganancias: number;   // ej: 0.06
    ingresosBrutos: number; // ej: 0.02
  };
  
  // Otros impuestos porcentuales
  otrosImpuestos: {
    nacional: number;    // ej: 0.01
    provinciales: number; // ej: 0.015
    municipales: number;  // ej: 0.005
  };
}

export interface DesgloseImpuestos {
  baseImponible: number;      // Precio sin IVA
  cantidad: number;
  
  // Impuestos principales
  iva: number;
  ingresosBrutos: number;
  impuestosInternos: {
    fijo: number;
    porcentual: number;
    total: number;
  };
  
  // Percepciones
  percepciones: {
    iva: number;
    ganancias: number;
    ingresosBrutos: number;
    total: number;
  };
  
  // Otros impuestos
  otrosImpuestos: {
    nacional: number;
    provinciales: number;
    municipales: number;
    total: number;
  };
  
  // Totales
  subtotal: number;           // Base × cantidad
  totalImpuestos: number;
  totalFinal: number;
}
```

## ⚙️ Servicio de Cálculo

```typescript
// services/calculo-impuestos.service.ts
import { Injectable } from '@angular/core';
import { ConfiguracionImpuestos, DesgloseImpuestos } from '../models/impuestos.model';

@Injectable({ providedIn: 'root' })
export class CalculoImpuestosService {

  /**
   * Calcula el desglose de impuestos desde el Precio Final (con IVA incluido)
   */
  calcularDesdePrecioFinal(
    precioFinal: number,
    cantidad: number,
    config: ConfiguracionImpuestos
  ): DesgloseImpuestos {
    
    // 1. Obtener base imponible (precio sin IVA)
    const baseImponible = precioFinal / (1 + config.ivaPorcentual);
    const subtotal = baseImponible * cantidad;
    
    // 2. Calcular IVA
    const iva = baseImponible * config.ivaPorcentual * cantidad;
    
    // 3. Ingresos Brutos (sobre base imponible)
    const ingresosBrutos = subtotal * config.ingresosBrutosPorcentual;
    
    // 4. Impuestos Internos
    const iiFijo = config.impuestosInternos.fijo * cantidad;
    const iiPorcentual = subtotal * config.impuestosInternos.porcentual;
    const iiTotal = iiFijo + iiPorcentual;
    
    // 5. Percepciones (sobre base imponible - ajustar según normativa)
    const percIva = subtotal * config.percepciones.iva;
    const percGanancias = subtotal * config.percepciones.ganancias;
    const percIB = subtotal * config.percepciones.ingresosBrutos;
    const percepcionesTotal = percIva + percGanancias + percIB;
    
    // 6. Otros impuestos porcentuales
    const otrosNacional = subtotal * config.otrosImpuestos.nacional;
    const otrosProvinciales = subtotal * config.otrosImpuestos.provinciales;
    const otrosMunicipales = subtotal * config.otrosImpuestos.municipales;
    const otrosTotal = otrosNacional + otrosProvinciales + otrosMunicipales;
    
    // 7. Totales
    const totalImpuestos = iva + ingresosBrutos + iiTotal + percepcionesTotal + otrosTotal;
    const totalFinal = subtotal + totalImpuestos;
    
    return {
      baseImponible,
      cantidad,
      iva,
      ingresosBrutos,
      impuestosInternos: {
        fijo: iiFijo,
        porcentual: iiPorcentual,
        total: iiTotal
      },
      percepciones: {
        iva: percIva,
        ganancias: percGanancias,
        ingresosBrutos: percIB,
        total: percepcionesTotal
      },
      otrosImpuestos: {
        nacional: otrosNacional,
        provinciales: otrosProvinciales,
        municipales: otrosMunicipales,
        total: otrosTotal
      },
      subtotal,
      totalImpuestos,
      totalFinal
    };
  }

  /**
   * Calcula el Precio Final desde la Base Imponible + impuestos
   */
  calcularPrecioFinal(
    baseImponible: number,
    cantidad: number,
    config: ConfiguracionImpuestos
  ): DesgloseImpuestos {
    
    const subtotal = baseImponible * cantidad;
    
    // Cálculos idénticos pero partiendo de baseImponible conocida
    const iva = baseImponible * config.ivaPorcentual * cantidad;
    const ingresosBrutos = subtotal * config.ingresosBrutosPorcentual;
    
    const iiFijo = config.impuestosInternos.fijo * cantidad;
    const iiPorcentual = subtotal * config.impuestosInternos.porcentual;
    const iiTotal = iiFijo + iiPorcentual;
    
    const percIva = subtotal * config.percepciones.iva;
    const percGanancias = subtotal * config.percepciones.ganancias;
    const percIB = subtotal * config.percepciones.ingresosBrutos;
    const percepcionesTotal = percIva + percGanancias + percIB;
    
    const otrosNacional = subtotal * config.otrosImpuestos.nacional;
    const otrosProvinciales = subtotal * config.otrosImpuestos.provinciales;
    const otrosMunicipales = subtotal * config.otrosImpuestos.municipales;
    const otrosTotal = otrosNacional + otrosProvinciales + otrosMunicipales;
    
    const totalImpuestos = iva + ingresosBrutos + iiTotal + percepcionesTotal + otrosTotal;
    const totalFinal = subtotal + totalImpuestos;
    const precioFinal = totalFinal / cantidad;
    
    return {
      baseImponible,
      cantidad,
      iva,
      ingresosBrutos,
      impuestosInternos: { fijo: iiFijo, porcentual: iiPorcentual, total: iiTotal },
      percepciones: { iva: percIva, ganancias: percGanancias, ingresosBrutos: percIB, total: percepcionesTotal },
      otrosImpuestos: { nacional: otrosNacional, provinciales: otrosProvinciales, municipales: otrosMunicipales, total: otrosTotal },
      subtotal,
      totalImpuestos,
      totalFinal
    };
  }

  /**
   * Helper: Formatea valores monetarios con separador de miles y decimales
   */
  formatearMoneda(valor: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(valor);
  }
}
```

## 🧪 Ejemplo de Uso en Componente

```typescript
// components/calculo-impuestos/calculo-impuestos.component.ts
@Component({
  selector: 'app-calculo-impuestos',
  template: `
    <mat-card>
      <mat-card-content>
        <!-- Inputs -->
        <mat-form-field>
          <mat-label>Precio Final Unitario</mat-label>
          <input matInput type="number" [(ngModel)]="precioFinal" (ngModelChange)="recalcular()">
        </mat-form-field>
        
        <mat-form-field>
          <mat-label>Cantidad</mat-label>
          <input matInput type="number" [(ngModel)]="cantidad" (ngModelChange)="recalcular()">
        </mat-form-field>

        <!-- Desglose -->
        <div *ngIf="desglose" class="desglose">
          <h4>Desglose de Impuestos</h4>
          
          <div class="fila">
            <span>Base Imponible:</span>
            <span class="valor">{{ formatear(desglose.baseImponible) }}</span>
          </div>
          <div class="fila">
            <span>IVA ({{config.ivaPorcentual*100}}%):</span>
            <span class="valor">{{ formatear(desglose.iva) }}</span>
          </div>
          <div class="fila">
            <span>Ingresos Brutos:</span>
            <span class="valor">{{ formatear(desglose.ingresosBrutos) }}</span>
          </div>
          <div class="fila">
            <span>Imp. Internos (fijo + %):</span>
            <span class="valor">{{ formatear(desglose.impuestosInternos.total) }}</span>
          </div>
          <div class="fila">
            <span>Percepciones:</span>
            <span class="valor">{{ formatear(desglose.percepciones.total) }}</span>
          </div>
          <div class="fila">
            <span>Otros Impuestos:</span>
            <span class="valor">{{ formatear(desglose.otrosImpuestos.total) }}</span>
          </div>
          
          <hr>
          <div class="fila total">
            <span>Total Final:</span>
            <span class="valor">{{ formatear(desglose.totalFinal) }}</span>
          </div>
        </div>
      </mat-card-content>
    </mat-card>
  `
})
export class CalculoImpuestosComponent {
  precioFinal = 0;
  cantidad = 1;
  desglose: DesgloseImpuestos | null = null;
  
  // Configuración por defecto (ajustar según producto/jurisdicción)
  config: ConfiguracionImpuestos = {
    ivaPorcentual: 0.21,
    ingresosBrutosPorcentual: 0.03,
    impuestosInternos: { fijo: 0, porcentual: 0 },
    percepciones: { iva: 0, ganancias: 0, ingresosBrutos: 0 },
    otrosImpuestos: { nacional: 0, provinciales: 0, municipales: 0 }
  };

  constructor(private impuestoService: CalculoImpuestosService) {}

  recalcular(): void {
    if (this.precioFinal > 0 && this.cantidad > 0) {
      this.desglose = this.impuestoService.calcularDesdePrecioFinal(
        this.precioFinal,
        this.cantidad,
        this.config
      );
    }
  }

  formatear(valor: number): string {
    return this.impuestoService.formatearMoneda(valor);
  }
}
```

## ⚠️ Consideraciones Fiscales Importantes

1. **Base de Cálculo**: Las percepciones en Argentina generalmente se calculan sobre la **Base Imponible** (sin IVA), pero verifica la normativa específica de cada impuesto.

2. **IVA Incluido vs. Exclusivo**: 
   - Si tu "Precio Final" ya incluye IVA: usa `calcularDesdePrecioFinal()`
   - Si partes de precio neto: usa `calcularPrecioFinal()`

3. **Impuestos Internos Fijos**: Se aplican por unidad física (ej: $5 por litro de combustible), multiplicar por `cantidad`.

4. **Almacenamiento en BD**: Guarda siempre:
   - `baseImponible` (para cálculos futuros)
   - `configuracionImpuestos` aplicada (para auditoría)
   - `desglose` completo (para facturación electrónica AFIP)

5. **Redondeo**: Aplica redondeo comercial (2 decimales) en cada cálculo intermedio si la normativa lo exige, o solo al final según el caso.

## 🔧 Extensión para Facturación Electrónica AFIP

```typescript
// services/afip-mapper.service.ts
export interface AfipTributo {
  Id: number;        // Código de tributo según AFIP
  BaseImp: number;   // Base imponible
  Porcentaje: number;
  Importe: number;
}

export class AfipMapperService {
  
  /**
   * Convierte el desglose a formato de tributos para CAE/CAEA
   */
  mapearTributosAfip(desglose: DesgloseImpuestos, config: ConfiguracionImpuestos): AfipTributo[] {
    const tributos: AfipTributo[] = [];
    
    // IVA ya va en el campo separado de la factura AFIP, no como tributo
    
    if (config.ingresosBrutosPorcentual > 0) {
      tributos.push({
        Id: 3, // Código AFIP para Ingresos Brutos
        BaseImp: desglose.subtotal,
        Porcentaje: config.ingresosBrutosPorcentual * 100,
        Importe: parseFloat(desglose.ingresosBrutos.toFixed(2))
      });
    }
    
    if (config.impuestosInternos.porcentual > 0 || config.impuestosInternos.fijo > 0) {
      tributos.push({
        Id: 4, // Impuestos Internos
        BaseImp: desglose.subtotal,
        Porcentaje: config.impuestosInternos.porcentual * 100,
        Importe: parseFloat(desglose.impuestosInternos.total.toFixed(2))
      });
    }
    
    // Agregar percepciones según códigos AFIP correspondientes...
    
    return tributos;
  }
}
```

¿Necesitás que adapte alguna fórmula específica para un tipo de producto en particular, o que agregue validaciones adicionales para la integración con AFIP? 🚀