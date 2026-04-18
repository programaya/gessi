Entiendo perfectamente lo que necesitas. Vas a crear un **servicio de estado compartido** que actúe como un "store" para los datos de la factura en construcción. Este patrón es ideal para tu caso.

Aquí te propongo una solución completa:

## **1. Servicio de Estado de Factura**

```typescript
// app/DBase/Services/factura-estado.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Factura, ClienteFactura } from '../Modelos/factura.model';
import { DatosFiscales } from '../../padron/padron.service';

@Injectable({
  providedIn: 'root'
})
export class FacturaEstadoService {
  
  // Estado inicial de la factura
  private facturaInicial: Partial<Factura> = {
    id: '',
    puntoVen: 0,
    numero: 0,
    fecha: new Date(),
    tipo: 'Factura B',
    cuit: '',
    nombre: '',
    observaciones: '',
    cliente: {
      id: '',
      nombres: '',
      apellido: '',
      empresa: '',
      tipo: '',
      doc: '',
      email: '',
      telefono: '',
      direccion: {
        domicilio: '',
        ciudad: '',
        provincia: '',
        pais: 'Argentina',
        codPostal: ''
      },
      noIngBruto: ''
    },
    items: [],
    totales: {
      total: 0,
      netoIVA: [],
      netoIBr: [],
      iva: [],
      impInt: 0,
      percNac: 0,
      percIVA: 0,
      percIBr: 0,
      percMuni: 0,
      descuento: 0,
      textDescuento: ''
    },
    estado: 'borrador',
    creadoEn: new Date(),
    usuarioId: ''
  };

  // BehaviorSubject para mantener el estado y notificar cambios
  private facturaSource = new BehaviorSubject<Partial<Factura>>(this.facturaInicial);
  public factura$ = this.facturaSource.asObservable();

  constructor() {}

  // === GETTERS ===
  
  /**
   * Obtiene el estado actual de la factura
   */
  getFacturaActual(): Partial<Factura> {
    return this.facturaSource.getValue();
  }

  /**
   * Obtiene observable del estado actual
   */
  getFacturaObservable(): Observable<Partial<Factura>> {
    return this.factura$;
  }

  // === SETTERS GENERALES ===
  
  /**
   * Establece todos los datos de la factura
   */
  setFacturaCompleta(factura: Partial<Factura>): void {
    this.facturaSource.next({ ...this.facturaInicial, ...factura });
  }

  /**
   * Resetea la factura a su estado inicial
   */
  resetFactura(): void {
    this.facturaSource.next(this.facturaInicial);
  }

  // === DATOS GENERALES ===
  
  /**
   * Establece datos generales de la factura
   */
  setDatosGenerales(datos: {
    puntoVen?: number;
    numero?: number;
    fecha?: Date;
    tipo?: string;
    cuit?: string;
    nombre?: string;
    observaciones?: string;
  }): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      ...datos
    });
  }

  /**
   * Establece el punto de venta
   */
  setPuntoVenta(puntoVen: number): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      puntoVen
    });
  }

  /**
   * Establece el tipo de factura
   */
  setTipoFactura(tipo: string): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      tipo
    });
  }

  // === CLIENTE ===
  
  /**
   * Establece los datos del cliente completo
   */
  setCliente(cliente: ClienteFactura | DatosFiscales): void {
    const facturaActual = this.facturaSource.getValue();
    
    // Convertir DatosFiscales a ClienteFactura si es necesario
    const clienteFormateado: any = this.convertirDatosFiscales(cliente);
    
    this.facturaSource.next({
      ...facturaActual,
      cliente: clienteFormateado,
      cuit: clienteFormateado.cuit || clienteFormateado.doc || '',
      nombre: clienteFormateado.nombre || 
              `${clienteFormateado.nombres || ''} ${clienteFormateado.apellido || ''}`.trim() ||
              clienteFormateado.empresa || ''
    });
  }

  /**
   * Convierte DatosFiscales a ClienteFactura
   */
  private convertirDatosFiscales(cliente: ClienteFactura | DatosFiscales): ClienteFactura {
    if ('tipoClave' in cliente) {
      // Es DatosFiscales
      return {
        id: cliente.id || '',
        cuit: cliente.numeroDocumento || '',
        nombres: cliente.nombre || '',
        apellido: cliente.apellido || '',
        empresa: cliente.razonSocial || '',
        nombre: cliente.nombre || cliente.razonSocial || '',
        email: cliente.email || '',
        telefono: cliente.telefono || '',
        domicilio: cliente.direccion?.domicilio || '',
        ciudad: cliente.direccion?.ciudad || '',
        provincia: cliente.direccion?.provincia || '',
        pais: cliente.direccion?.pais || 'Argentina',
        codPostal: cliente.direccion?.codPostal || '',
        noIngBruto: cliente.numeroIngresosBrutos || '',
        doc: cliente.numeroDocumento || '',
        tipo: cliente.tipoClave || ''
      };
    }
    return cliente as ClienteFactura;
  }

  /**
   * Actualiza un campo específico del cliente
   */
  actualizarCampoCliente(campo: keyof ClienteFactura, valor: any): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      cliente: {
        ...facturaActual.cliente,
        [campo]: valor
      }
    });
  }

  // === ITEMS ===
  
  /**
   * Agrega un nuevo item a la factura
   */
  agregarItem(item: any): void {
    const facturaActual = this.facturaSource.getValue();
    const nuevosItems = [...(facturaActual.items || []), item];
    
    this.facturaSource.next({
      ...facturaActual,
      items: nuevosItems
    });
    
    // Recalcular totales después de agregar item
    this.recalcularTotales();
  }

  /**
   * Actualiza un item existente
   */
  actualizarItem(index: number, itemActualizado: any): void {
    const facturaActual = this.facturaSource.getValue();
    const items = [...(facturaActual.items || [])];
    
    if (index >= 0 && index < items.length) {
      items[index] = { ...items[index], ...itemActualizado };
      
      this.facturaSource.next({
        ...facturaActual,
        items
      });
      
      this.recalcularTotales();
    }
  }

  /**
   * Elimina un item de la factura
   */
  eliminarItem(index: number): void {
    const facturaActual = this.facturaSource.getValue();
    const items = [...(facturaActual.items || [])];
    
    if (index >= 0 && index < items.length) {
      items.splice(index, 1);
      
      this.facturaSource.next({
        ...facturaActual,
        items
      });
      
      this.recalcularTotales();
    }
  }

  /**
   * Limpia todos los items
   */
  limpiarItems(): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      items: []
    });
    
    this.recalcularTotales();
  }

  // === TOTALES ===
  
  /**
   * Recalcula los totales automáticamente
   */
  recalcularTotales(): void {
    const facturaActual = this.facturaSource.getValue();
    const items = facturaActual.items || [];
    
    // Calcular totales
    const subtotal = items.reduce((sum, item) => sum + (item.total || 0), 0);
    const descuentoTotal = items.reduce((sum, item) => sum + (item.descuento || 0), 0);
    const impIntTotal = items.reduce((sum, item) => sum + (item.impInt || 0), 0);
    
    // Calcular IVA por alícuotas
    const ivaPorAlicuota: { [key: number]: { base: number; importe: number } } = {};
    
    items.forEach(item => {
      const alicuota = item.iva || 21; // Default 21%
      if (!ivaPorAlicuota[alicuota]) {
        ivaPorAlicuota[alicuota] = { base: 0, importe: 0 };
      }
      const baseItem = (item.unitario * item.cantidad) - (item.descuento || 0);
      ivaPorAlicuota[alicuota].base += baseItem;
      ivaPorAlicuota[alicuota].importe += baseItem * (alicuota / 100);
    });
    
    // Convertir a arrays
    const netoIVA = Object.values(ivaPorAlicuota).map(v => v.base);
    const iva = Object.values(ivaPorAlicuota).map(v => v.importe);
    
    const totalesActualizados = {
      total: subtotal + impIntTotal,
      netoIVA,
      netoIBr: [],
      iva,
      impInt: impIntTotal,
      percNac: 0,
      percIVA: 0,
      percIBr: 0,
      percMuni: 0,
      descuento: descuentoTotal,
      textDescuento: facturaActual.totales?.textDescuento || ''
    };
    
    this.facturaSource.next({
      ...facturaActual,
      totales: totalesActualizados
    });
  }

  /**
   * Establece totales manualmente (útil para casos especiales)
   */
  setTotales(totales: Partial<Factura['totales']>): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      totales: {
        ...facturaActual.totales,
        ...totales
      }
    });
  }

  // === ESTADO Y METADATOS ===
  
  /**
   * Establece el estado de la factura
   */
  setEstado(estado: string): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      estado
    });
  }

  /**
   * Establece el usuario que creó la factura
   */
  setUsuarioId(usuarioId: string): void {
    const facturaActual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...facturaActual,
      usuarioId
    });
  }

  // === CONVERSIÓN PARA FACTURACIÓN ELECTRÓNICA ===
  
  /**
   * Convierte la factura actual a formato FacturaElectronica
   */
  toFacturaElectronica(tipoComprobante: number, puntoVenta: number, concepto: number): any {
    const factura = this.facturaSource.getValue();
    
    // Calcular totales para AFIP
    const impNeto = factura.totales?.netoIVA?.reduce((a, b) => a + b, 0) || 0;
    const impIVA = factura.totales?.iva?.reduce((a, b) => a + b, 0) || 0;
    const impTotal = factura.totales?.total || 0;
    
    // Determinar tipo de documento
    const tipoDocCliente = this.getTipoDocumentoCliente(factura.cliente);
    
    // Preparar items para IVA
    const ivaItems = this.prepararItemsIVA(factura.items || []);
    
    return {
      tipoComprobante,
      puntoVenta,
      concepto,
      tipoDocumento: tipoDocCliente.tipo,
      nroDocumento: tipoDocCliente.numero,
      cbteDesde: 0,
      cbteHasta: 0,
      cbteFecha: this.getFechaAFIP(),
      impTotal,
      impTotConc: 0,
      impNeto,
      impOpEx: 0,
      impTrib: 0,
      impIVA,
      monId: 'PES',
      monCotiz: 1.0,
      iva: ivaItems
    };
  }

  /**
   * Obtiene el tipo de documento del cliente
   */
  private getTipoDocumentoCliente(cliente: any): { tipo: number; numero: string } {
    if (!cliente) return { tipo: 96, numero: '' };
    
    const doc = cliente.cuit || cliente.doc || '';
    
    if (doc.length === 11 && this.isValidCUIT(doc)) {
      return { tipo: 80, numero: doc };
    } else if (doc.length === 8 || doc.length === 7) {
      return { tipo: 96, numero: doc };
    } else {
      return { tipo: 96, numero: doc };
    }
  }

  /**
   * Valida si un CUIT es válido
   */
  private isValidCUIT(cuit: string): boolean {
    if (cuit.length !== 11) return false;
    
    const base = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    const cuitArray = cuit.split('').map(Number);
    const digito = cuitArray.pop() || 0;
    
    const suma = cuitArray.reduce((acc, val, idx) => acc + (val * base[idx]), 0);
    const resto = suma % 11;
    const digitoCalculado = resto === 0 ? 0 : resto === 1 ? 9 : 11 - resto;
    
    return digito === digitoCalculado;
  }

  /**
   * Prepara items para IVA según AFIP
   */
  private prepararItemsIVA(items: any[]): any[] {
    const ivaMap: { [key: number]: { baseImp: number; importe: number } } = {};
    
    items.forEach(item => {
      const alicuota = item.iva || 21;
      const baseItem = (item.unitario * item.cantidad) - (item.descuento || 0);
      const importeIVA = baseItem * (alicuota / 100);
      
      if (!ivaMap[alicuota]) {
        ivaMap[alicuota] = { baseImp: 0, importe: 0 };
      }
      
      ivaMap[alicuota].baseImp += baseItem;
      ivaMap[alicuota].importe += importeIVA;
    });
    
    // Mapear alícuotas AFIP
    const idAlicuota: { [key: number]: number } = {
      0: 3,   // 0%
      10.5: 4, // 10.5%
      21: 5,  // 21%
      27: 6,  // 27%
      5: 8,   // 5%
      2.5: 9  // 2.5%
    };
    
    return Object.entries(ivaMap).map(([alicuota, valores]) => ({
      id: idAlicuota[parseFloat(alicuota)] || 5,
      baseImp: valores.baseImp,
      importe: valores.importe
    }));
  }

  /**
   * Obtiene fecha en formato AFIP
   */
  private getFechaAFIP(): string {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${año}${mes}${dia}`;
  }

  // === UTILIDADES ===
  
  /**
   * Verifica si la factura tiene datos
   */
  tieneDatos(): boolean {
    const factura = this.facturaSource.getValue();
    return !!(factura.cliente?.id || factura.items?.length > 0);
  }

  /**
   * Obtiene una copia profunda de la factura actual
   */
  getFacturaClone(): Partial<Factura> {
    return JSON.parse(JSON.stringify(this.facturaSource.getValue()));
  }
}
```

## **2. Integración con Componentes**

### **Componente de Cliente**
```typescript
// app/facturacion/cliente/cliente.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FacturaEstadoService } from '../../DBase/Services/factura-estado.service';
import { ClienteFactura } from '../../DBase/Modelos/factura.model';

@Component({
  selector: 'app-factura-cliente',
  templateUrl: './cliente.component.html'
})
export class FacturaClienteComponent implements OnInit, OnDestroy {
  
  private subscription: Subscription = new Subscription();
  clienteSeleccionado: ClienteFactura | null = null;

  constructor(private facturaEstadoService: FacturaEstadoService) {}

  ngOnInit(): void {
    // Escuchar cambios en el cliente
    this.subscription.add(
      this.facturaEstadoService.getFacturaObservable().subscribe(factura => {
        this.clienteSeleccionado = factura.cliente || null;
      })
    );
  }

  seleccionarCliente(cliente: ClienteFactura): void {
    this.facturaEstadoService.setCliente(cliente);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
```

### **Componente de Items**
```typescript
// app/facturacion/items/items.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FacturaEstadoService } from '../../DBase/Services/factura-estado.service';

@Component({
  selector: 'app-factura-items',
  templateUrl: './items.component.html'
})
export class FacturaItemsComponent implements OnInit, OnDestroy {
  
  private subscription: Subscription = new Subscription();
  items: any[] = [];

  constructor(private facturaEstadoService: FacturaEstadoService) {}

  ngOnInit(): void {
    // Escuchar cambios en los items
    this.subscription.add(
      this.facturaEstadoService.getFacturaObservable().subscribe(factura => {
        this.items = factura.items || [];
      })
    );
  }

  agregarItem(item: any): void {
    this.facturaEstadoService.agregarItem(item);
  }

  actualizarItem(index: number, item: any): void {
    this.facturaEstadoService.actualizarItem(index, item);
  }

  eliminarItem(index: number): void {
    this.facturaEstadoService.eliminarItem(index);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
```

### **Componente de Totales**
```typescript
// app/facturacion/totales/totales.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FacturaEstadoService } from '../../DBase/Services/factura-estado.service';

@Component({
  selector: 'app-factura-totales',
  templateUrl: './totales.component.html'
})
export class FacturaTotalesComponent implements OnInit, OnDestroy {
  
  private subscription: Subscription = new Subscription();
  totales: any = {};

  constructor(private facturaEstadoService: FacturaEstadoService) {}

  ngOnInit(): void {
    // Escuchar cambios en los totales
    this.subscription.add(
      this.facturaEstadoService.getFacturaObservable().subscribe(factura => {
        this.totales = factura.totales || {};
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
```

## **3. Componente Principal de Facturación**

```typescript
// app/facturacion/facturacion.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { FacturaEstadoService } from '../DBase/Services/factura-estado.service';
import { FacturacionService, TIPOS_COMPROBANTE, TIPOS_CONCEPTO } from './facturacion.service';
import { Factura } from '../DBase/Modelos/factura.model';

@Component({
  selector: 'app-facturacion',
  templateUrl: './facturacion.component.html'
})
export class FacturacionComponent implements OnInit, OnDestroy {
  
  private subscription: Subscription = new Subscription();
  facturaCompleta: Partial<Factura> | null = null;
  tipoComprobante = TIPOS_COMPROBANTE.FACTURA_B;
  concepto = TIPOS_CONCEPTO.PRODUCTOS;

  constructor(
    private facturaEstadoService: FacturaEstadoService,
    private facturacionService: FacturacionService
  ) {}

  ngOnInit(): void {
    // Escuchar toda la factura
    this.subscription.add(
      this.facturaEstadoService.getFacturaObservable().subscribe(factura => {
        this.facturaCompleta = factura;
      })
    );
  }

  emitirFactura(): void {
    // Obtener punto de venta actual (deberías obtenerlo de tu servicio de cuenta)
    const puntoVenta = 1; // Obtener dinámicamente
    
    // Convertir a formato AFIP
    const facturaAFIP = this.facturaEstadoService.toFacturaElectronica(
      this.tipoComprobante,
      puntoVenta,
      this.concepto
    );
    
    // Emitir con el servicio de facturación
    this.facturacionService.emitirFactura(facturaAFIP).subscribe({
      next: (respuesta) => {
        if (respuesta.success) {
          this.guardarFactura(respuesta);
        }
      },
      error: (error) => {
        console.error('Error al emitir factura:', error);
      }
    });
  }

  private guardarFactura(respuesta: any): void {
    const factura = this.facturaEstadoService.getFacturaClone();
    
    // Actualizar con datos de AFIP
    factura.numero = respuesta.numero || 0;
    factura.estado = 'emitida';
    
    // Guardar en base de datos (implementar tu lógica de guardado)
    this.guardarEnBD(factura);
    
    // Resetear para nueva factura
    this.facturaEstadoService.resetFactura();
  }

  private guardarEnBD(factura: Partial<Factura>): void {
    // Implementar tu lógica de guardado en IndexedDB o Firebase
    console.log('Guardar factura:', factura);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
```

## **4. Uso en Otros Componentes**

```typescript
// Cualquier componente puede acceder y modificar los datos
import { Component } from '@angular/core';
import { FacturaEstadoService } from '../DBase/Services/factura-estado.service';

@Component({
  selector: 'app-cualquier-componente',
  template: '<div></div>'
})
export class CualquierComponenteComponent {
  
  constructor(private facturaEstadoService: FacturaEstadoService) {}
  
  agregarObservacion(obs: string): void {
    this.facturaEstadoService.setDatosGenerales({ observaciones: obs });
  }
  
  obtenerCliente(): any {
    return this.facturaEstadoService.getFacturaActual().cliente;
  }
}
```

## **Ventajas de esta Solución**

✅ **Estado compartido**: Todos los componentes acceden a los mismos datos  
✅ **Reactividad**: Los cambios se propagan automáticamente  
✅ **Modularidad**: Cada componente gestiona su parte específica  
✅ **Reutilización**: El servicio puede usarse en múltiples lugares  
✅ **Mantenimiento**: Código organizado y fácil de entender  
✅ **Integración**: Fácil conexión con FacturacionService  
✅ **Persistencia**: Listo para guardar en base de datos  

¿Te gustaría que agregue alguna funcionalidad adicional o que explique algún aspecto con más detalle?