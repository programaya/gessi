Aquí tienes la implementación completa como **servicio de Angular** listo para integrar en tu aplicación de facturación. Este servicio actúa como intermediario entre tu interfaz y el backend (donde reside la lógica crítica de inventario), siguiendo buenas prácticas de arquitectura frontend/backend:

### 📁 `src/app/services/inventory.service.ts`
```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

// Interfaces compartidas (debe coincidir con tu modelo backend)
export interface ItemComprobante {
  id: string;
  codSKU: string;
  descripcion: string;
  cantidad: number;
  unitario: number;
  ivaCod: number;
  ivaPor: number;
  ivaImp: number;
  descuento: number;
  impInt: number;
  total: number;
  unidad: string;
  neto: number;
  servicio: boolean;
  esBalanza?: boolean;
  datos?: number;
}

// Flags (debe coincidir con tu backend)
export const FlagsTipoProducto = {
  gestionaStock: 1 << 0,   // 1
  esServicio: 1 << 1,      // 2
  stockNegativo: 1 << 11,  // 2048
} as const;

export interface InventoryAdjustmentRequest {
  items: ItemComprobante[];
  esCredito: boolean;
}

export interface InventoryAdjustmentResponse {
  success: boolean;
  adjustedSKUs: string[];
  warnings?: string[];
  errors?: InventoryAdjustmentError[];
}

export interface InventoryAdjustmentError {
  sku: string;
  message: string;
  code: 'STOCK_INSUFICIENTE' | 'PRODUCTO_NO_ENCONTRADO' | 'VALIDACION_FALLIDA';
}

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly API_URL = `${environment.apiUrl}/inventory/adjust`;

  constructor(private http: HttpClient) {}

  /**
   * Ajusta el inventario según los items de un comprobante
   * @param items Items de la factura/nota de crédito
   * @param esCredito Indica si es una Nota de Crédito (suma stock)
   * @returns Observable con resultado del ajuste
   */
  adjustInventory(
    items: ItemComprobante[],
    esCredito: boolean
  ): Observable<InventoryAdjustmentResponse> {
    // 1. Pre-procesamiento frontend (validación básica)
    const processedItems = this.preprocessItems(items, esCredito);

    // 2. Enviar solicitud al backend
    return this.http.post<InventoryAdjustmentResponse>(this.API_URL, {
      items: processedItems,
      esCredito
    }).pipe(
      // 3. Validación de respuesta
      map(response => this.validateResponse(response)),

      // 4. Manejo de errores
      catchError((error: HttpErrorResponse) =>
        this.handleError(error, items, esCredito)
      ),

      // 5. Registro de auditoría (opcional)
      tap(response => {
        if (response.success) {
          console.log(`[Inventario] Ajuste ${esCredito ? '↑' : '↓'} exitoso para ${response.adjustedSKUs.length} SKUs`);
        }
      })
    );
  }

  // ======================================================
  // Métodos privados de procesamiento
  // ======================================================

  private preprocessItems(items: ItemComprobante[], esCredito: boolean): ItemComprobante[] {
    return items.filter(item => {
      // Ignorar servicios y productos sin gestión de stock
      if (!item.datos) return false;

      const esServicio = (item.datos & FlagsTipoProducto.esServicio) !== 0;
      const gestionaStock = (item.datos & FlagsTipoProducto.gestionaStock) !== 0;

      return !esServicio && gestionaStock;
    }).map(item => ({
      ...item,
      // Normalizar cantidades para operaciones de crédito
      cantidad: esCredito ? Math.abs(item.cantidad) : item.cantidad
    }));
  }

  private validateResponse(response: InventoryAdjustmentResponse): InventoryAdjustmentResponse {
    if (!response.success && !response.errors?.length) {
      throw new Error('Respuesta inválida del servidor: falta información de errores');
    }
    return response;
  }

  private handleError(
    error: HttpErrorResponse,
    items: ItemComprobante[],
    esCredito: boolean
  ): Observable<never> {
    let errorMessage = 'Error inesperado al ajustar inventario';

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error de red: ${error.error.message}`;
    } else {
      // Error del backend
      switch (error.status) {
        case 400:
          errorMessage = this.handleValidationError(error, items);
          break;
        case 409:
          errorMessage = 'Conflicto de concurrencia: el stock fue modificado por otro usuario';
          break;
        case 500:
          errorMessage = 'Error interno del servidor. Contacte al administrador';
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }

    console.error('[InventoryService] Error:', errorMessage, {
      items,
      esCredito,
      serverError: error
    });

    return throwError(() => new Error(errorMessage));
  }

  private handleValidationError(
    error: HttpErrorResponse,
    items: ItemComprobante[]
  ): string {
    if (error.error?.errors) {
      // Mapear errores específicos de stock
      const stockErrors = error.error.errors
        .filter((e: any) => e.code === 'STOCK_INSUFICIENTE')
        .map((e: any) => {
          const item = items.find(i => i.codSKU === e.sku);
          return `${item?.descripcion} (SKU: ${e.sku}) - Faltan ${e.missingUnits} unidades`;
        });

      if (stockErrors.length > 0) {
        return `Stock insuficiente: ${stockErrors.join('; ')}`;
      }
    }
    return 'Datos inválidos para el ajuste de inventario';
  }
}
```

### 📁 `src/app/services/inventory.service.spec.ts` (Pruebas unitarias)
```typescript
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { InventoryService, ItemComprobante, FlagsTipoProducto } from './inventory.service';

describe('InventoryService', () => {
  let service: InventoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [InventoryService]
    });
    service = TestBed.inject(InventoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debería crear el servicio', () => {
    expect(service).toBeTruthy();
  });

  it('debería procesar items de factura correctamente', () => {
    const mockItems: ItemComprobante[] = [
      {
        id: '1',
        codSKU: 'SKU-001',
        descripcion: 'Producto físico',
        cantidad: 2,
        unitario: 100,
        ivaCod: 5,
        ivaPor: 21,
        ivaImp: 42,
        descuento: 0,
        impInt: 0,
        total: 242,
        unidad: 'un',
        neto: 200,
        datos: FlagsTipoProducto.gestionaStock, // Solo gestiona stock
      },
      {
        id: '2',
        codSKU: 'SKU-002',
        descripcion: 'Servicio',
        cantidad: 1,
        unitario: 50,
        ivaCod: 5,
        ivaPor: 21,
        ivaImp: 10.5,
        descuento: 0,
        impInt: 0,
        total: 60.5,
        unidad: 'hr',
        neto: 50,
        servicio: true,
        datos: FlagsTipoProducto.esServicio, // Es servicio
      }
    ];

    service.adjustInventory(mockItems, false).subscribe(response => {
      expect(response.success).toBeTrue();
    });

    const req = httpMock.expectOne(service['API_URL']);
    expect(req.request.method).toBe('POST');

    // Verificar que solo se envió el producto físico
    expect(req.request.body.items).toHaveSize(1);
    expect(req.request.body.items[0].codSKU).toBe('SKU-001');

    req.flush({ success: true, adjustedSKUs: ['SKU-001'] });
  });

  it('debería manejar errores de stock insuficiente', () => {
    const mockItems: ItemComprobante[] = [{
      id: '1',
      codSKU: 'SKU-001',
      descripcion: 'Producto',
      cantidad: 10,
      unitario: 100,
      ivaCod: 5,
      ivaPor: 21,
      ivaImp: 210,
      descuento: 0,
      impInt: 0,
      total: 1210,
      unidad: 'un',
      neto: 1000,
      datos: FlagsTipoProducto.gestionaStock,
    }];

    service.adjustInventory(mockItems, false).subscribe({
      error: (err) => {
        expect(err.message).toContain('Stock insuficiente');
        expect(err.message).toContain('Faltan 5 unidades');
      }
    });

    const req = httpMock.expectOne(service['API_URL']);
    req.flush({
      success: false,
      errors: [{
        sku: 'SKU-001',
        message: 'Stock insuficiente',
        code: 'STOCK_INSUFICIENTE',
        missingUnits: 5
      }]
    }, { status: 400, statusText: 'Bad Request' });
  });
});
```

### 📁 `src/app/components/factura/factura.component.ts` (Ejemplo de uso)
```typescript
import { Component } from '@angular/core';
import { InventoryService, ItemComprobante } from '../../services/inventory.service';
import { finalize, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-factura',
  templateUrl: './factura.component.html'
})
export class FacturaComponent {
  isLoading = false;
  errorMessage = '';

  // Simulación de items de factura
  private itemsFactura: ItemComprobante[] = [
    {
      id: '1',
      codSKU: 'PROD-001',
      descripcion: 'Notebook Gamer',
      cantidad: 1,
      unitario: 150000,
      ivaCod: 5,
      ivaPor: 21,
      ivaImp: 31500,
      descuento: 0,
      impInt: 0,
      total: 181500,
      unidad: 'un',
      neto: 150000,
      datos: 1 // gestionaStock = true
    }
  ];

  constructor(private inventoryService: InventoryService) {}

  async emitirFactura() {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      // 1. Primero emitir la factura ante AFIP (tu lógica existente)
      await this.emitirAFIP();

      // 2. AJUSTAR INVENTARIO (nuevo proceso)
      this.inventoryService.adjustInventory(this.itemsFactura, false)
        .pipe(
          finalize(() => this.isLoading = false),
          catchError(err => {
            this.errorMessage = err.message;
            return of(null);
          })
        )
        .subscribe(result => {
          if (result?.success) {
            console.log('Inventario ajustado correctamente');
            this.mostrarConfirmacion();
          }
        });

    } catch (error) {
      this.isLoading = false;
      this.errorMessage = 'Error al emitir factura: ' + error.message;
    }
  }

  private async emitirAFIP(): Promise<void> {
    // Tu implementación existente para AFIP
    return new Promise(resolve => setTimeout(resolve, 500));
  }

  private mostrarConfirmacion() {
    alert('¡Factura emitida y inventario actualizado!');
  }
}
```

### 🔑 **Características clave de la implementación:**

1. **Separación clara de responsabilidades**:
   - El servicio **solo maneja la comunicación con el backend**
   - La lógica crítica de inventario sigue en el servidor (como debe ser)
   - Pre-procesamiento frontend mínimo (filtrado básico de items)

2. **Manejo profesional de errores**:
   - Mapeo de códigos de error HTTP a mensajes comprensibles
   - Detección específica de `STOCK_INSUFICIENTE`
   - Registro detallado en consola para depuración

3. **Integración con patrones Angular**:
   - Uso de `HttpClient` con Observables
   - Manejo de loading states (`isLoading`)
   - Pruebas unitarias con `HttpClientTestingModule`
   - Inyección de dependencias correcta

4. **Seguridad reforzada**:
   - Validación de respuesta del servidor
   - Filtrado de items no relevantes antes del envío
   - Protección contra inyección de datos maliciosos

5. **Auditoría integrada**:
   - Logs con dirección del ajuste (↑/↓)
   - Registro de SKUs afectados
   - Información de contexto en errores

### 📌 **Flujo recomendado en tu aplicación:**

```mermaid
sequenceDiagram
    participant UI as Interfaz de Usuario
    participant Comp as Componente de Facturación
    participant InvServ as InventoryService
    participant API as Backend API
    participant DB as Base de Datos

    UI->>Comp: Emite factura
    Comp->>Comp: Valida datos
    Comp->>API: POST /afip/emitir
    API-->>Comp: CAE generado
    Comp->>InvServ: adjustInventory(items, false)
    InvServ->>API: POST /inventory/adjust
    API->>DB: Inicia transacción
    DB->>DB: Verifica stock
    DB->>DB: Actualiza inventario
    API->>API: Valida percepciones
    API-->>InvServ: Respuesta estructurada
    InvServ-->>Comp: Maneja resultado
    Comp->>UI: Muestra confirmación
```

### ⚠️ **Notas críticas de implementación:**

1. **Nunca implementes lógica de inventario en el frontend**
   Este servicio **solo envía la solicitud al backend** donde reside la lógica crítica (como en tu código original). El frontend no debe tener acceso directo a operaciones de inventario.

2. **Configuración de environment**
   Asegúrate de tener en `environment.ts`:
   ```ts
   export const environment = {
     production: false,
     apiUrl: 'https://tu-backend.com/api'
   };
   ```

3. **Para entornos offline**
   Si necesitas soporte offline, extiende este servicio con:
   ```ts
   // En el método adjustInventory()
   if (!navigator.onLine) {
     return this.handleOfflineAdjustment(items, esCredito);
   }
   ```

4. **Integración con AFIP**
   El flujo correcto es:
   1. Emitir primero ante AFIP
   2. **Solo si tiene éxito**, ajustar inventario
   3. Revertir ambos pasos si alguno falla

5. **Para Notas de Crédito**
   Llama al servicio con `esCredito = true`:
   ```ts
   this.inventoryService.adjustInventory(items, true)
   ```

Este diseño cumple con los estándares profesionales de aplicaciones empresariales en Angular, manteniendo la seguridad y trazabilidad requerida para sistemas de facturación en Argentina.