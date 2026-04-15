// app/DBase/Services/factura-estado.service.ts
import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { Factura, ClienteFactura } from '@dbTabla/factura.model';
import { DatosFiscales } from '@serv/arca/services/padron/padron.service';
import { CompItemsService, ItemComprobante } from './comprobante-items.service'
import { resolverIVA } from '@serv/arca/afip.interfase';
import { Cuentas } from '@dbTabla/cuenta.model';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ComprobanteEstadoService implements OnDestroy {

  private itemsSubscription: Subscription;
  private totalSubscription: Subscription;

  private clienteInicial = {
    id: '',
    nombres: '',
    apellido: '',
    empresa: '',
    nombre: 'Cons. Final',
    cuit: '',
    ivaCod: 5,
    ivaDesc: 'Consumidor Final',
    email: '',
    telefono: '',
    direccion: {
      domicilio: 'c/d',
      ciudad: '',
      provincia: '',
      pais: 'Argentina',
      codPostal: ''
    },
    noIngBruto: ''
  }

  // Usar el tipo exacto del modelo
  private facturaInicial: Partial<Factura> = {
    id: '',
    puntoVenta: 0,
    numero: 0,
    fecha: new Date(),
    docTipo: 'FB',
    docCod: 6,
    observaciones: '',
    cliente: this.clienteInicial,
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
    qr: new Uint8Array(),
    cae: '',
    caeFechaVencimiento: '',
    estado: 'borrador',
    creadoEn: new Date(),
    usuarioId: ''
  };

  private facturaSource = new BehaviorSubject<Partial<Factura>>(this.facturaInicial);
  public factura$ = this.facturaSource.asObservable();

  private tipoSubject = new BehaviorSubject<string | null>(null);
  public tipo$: Observable<string | null> = this.tipoSubject.asObservable();

  // private cuentaSubject = new BehaviorSubject<Cuentas | null>(null);
  // public cuenta$ = this.cuentaSubject.asObservable()

  constructor(
    private _itemsService: CompItemsService,

  ) {

    this.itemsSubscription = this._itemsService.items$.subscribe(items => {
      const actual = this.facturaSource.getValue();
      this.facturaSource.next({
        ...actual,
        items: items
      });
      this.recalcularTotales();
    });

    this.totalSubscription = this._itemsService.total$.subscribe(total => {
      console.log('Total actualizado:', total);
    });

  }

  private _unsubscribeAll(_unsubscribeAll: any): import("rxjs").OperatorFunction<Cuentas, Cuentas> {
    throw new Error('Method not implemented.');
  }

  ngOnDestroy(): void {
    if (this.itemsSubscription) {
      this.itemsSubscription.unsubscribe();
    }
    if (this.totalSubscription) {
      this.totalSubscription.unsubscribe();
    }
  }

  // === GETTERS ===
  getComprobanteActual(): Partial<Factura> {
    return this.facturaSource.getValue();
  }

  getComprobanteObservable(): Observable<Partial<Factura>> {
    return this.factura$;
  }

  getItems(): ItemComprobante[] {
    return this._itemsService.getItemsArray();
  }

  getItemsObservable(): Observable<ItemComprobante[]> {
    return this._itemsService.items$;
  }

  getTipo(): string | null {
    return this.tipoSubject.getValue();
  }

  // === SETTERS GENERALES ===
  setFacturaCompleta(factura: Partial<Factura>): void {
    this.facturaSource.next({ ...this.facturaInicial, ...factura });
  }

  resetFactura(): void {
    this._itemsService.resetItems();
    this.facturaSource.next(JSON.parse(JSON.stringify(this.facturaInicial)));
  }

  setTipo(value: string): void {
    this.tipoSubject.next(value);
  }

  setDatosGenerales(datos: {
    puntoVenta?: number;
    numero?: number;
    fecha?: Date;
    docTipo?: string;
    docCod?: number;
    observaciones?: string;
  }): void {
    const actual = this.facturaSource.getValue();
    this.facturaSource.next({ ...actual, ...datos });
  }

  setPuntoVenta(puntoVenta: number): void {
    const actual = this.facturaSource.getValue();

    this.facturaSource.next({
      ...actual,
      puntoVenta: puntoVenta
    });
  }

  setTipoDocumento(docLetra: string, docCod: number): void {
    const actual = this.facturaSource.getValue();

    this.facturaSource.next({
      ...actual,
      docTipo: docLetra,
      docCod: docCod
    });
  }

  setFacturaEmitida(respuesta: any): void {
    const actual = this.facturaSource.getValue();

    this.facturaSource.next({
      ...actual,
      numero: respuesta.numero,
      cae: respuesta.cae,
      caeFechaVencimiento: respuesta.caeFechaVencimiento,
      estado: 'emitida',
      creadoEn: new Date(),
      usuarioId: ''
    });
  }

  setQR(respuesta: any): void {
    const actual = this.facturaSource.getValue();

    this.facturaSource.next({
      ...actual,
      qr: respuesta.qrImage
    });
  }

  // setCuenta(cuenta: Cuentas): void {
  //   this.cuentaSubject.next(cuenta);
  // }

  // === CLIENTE ===
  setCliente(cliente: ClienteFactura | DatosFiscales): void {
    const actual = this.facturaSource.getValue();

    // 1. Convertir datos fiscales base
    const clienteFormateado: any = this.convertirDatosFiscales(cliente);

    // 2. Resolver IVA compatible: mapea iva → ivaCod + ivaDesc sincronizado
    const { ivaCod, ivaDesc } = resolverIVA(clienteFormateado.iva);

    // 3. Construir nombre con fallbacks
    const nombreCalculado =
      clienteFormateado.nombre ||
      `${clienteFormateado.apellido || ''}, ${clienteFormateado.nombres || ''}`.trim() ||
      clienteFormateado.empresa ||
      'Cons. Final';

    // 4. Actualizar el estado de la factura
    this.facturaSource.next({
      ...actual,
      cliente: {
        ...actual.cliente, // Mantener datos previos si existen
        ...clienteFormateado,
        // Sobrescribir con valores normalizados de IVA
        ivaCod,
        ivaDesc,
        nombre: nombreCalculado
      }
    });
  }

  resetCliente(): void {
    const actual = this.facturaSource.getValue();
    this.facturaSource.next({
      ...actual,
      cliente: this.clienteInicial,
    });
  }

  private convertirDatosFiscales(cliente: any): any {
    console.log('Convirtiendo datos fiscales:', cliente);

    return cliente as ClienteFactura;
  }

  // === ITEMS ===
  agregarItem(item: ItemComprobante, cantidad: number, unitario: number): void {
    this._itemsService.agregaItem(item, cantidad, unitario);
  }

  actualizarItem(id: string, item: ItemComprobante, cantidad: number, unitario: number): void {
    this._itemsService.actualizarItem(id, item, cantidad, unitario);
  }

  eliminarItem(index: number): void {
    this._itemsService.borraItem(index);
  }

  eliminarItemPorId(id: string): void {
    const items = this._itemsService.getItemsArray();
    const index = items.findIndex(i => i.id === id);
    if (index !== -1) {
      this._itemsService.borraItem(index);
    }
  }

  limpiarItems(): void {
    this._itemsService.resetItems();
  }

  modificarItem(index: number, cantidad?: number, unitario?: number): void {
    this._itemsService.modificaItem(index, cantidad, unitario);
  }

  // === TOTALES  ===
  // recalcularTotales(): void {

  //   console.log("Recalculando totales...");

  //   const items = this._itemsService.getItemsArray();
  //   const actual = this.facturaSource.getValue();

  //   // Obtener totales actuales o usar los iniciales
  //   const totalesActuales = actual.totales || this.facturaInicial.totales!;

  //   if (items.length === 0) {
  //     this.facturaSource.next({
  //       ...actual,
  //       totales: { ...this.facturaInicial.totales! }
  //     });
  //     return;
  //   }

  //   let subtotalNeto = 0;
  //   let totalDescuentos = 0;
  //   let totalImpuestosInternos = 0;
  //   const ivaPorAlicuota: { [key: number]: { base: number; importe: number } } = {};

  //   items.forEach((item: ItemComprobante) => {
  //     const alicuota = item.ivaPor || 21;
  //     const descuentoItem = item.descuento || 0;
  //     const impIntItem = item.impInt || 0;

  //     const baseItem = ((item.cantidad * item.unitario) - descuentoItem)

  //     subtotalNeto += baseItem;
  //     totalDescuentos += descuentoItem;
  //     totalImpuestosInternos += impIntItem;

  //     const ivaItem = baseItem * (alicuota / 100);

  //     if (!ivaPorAlicuota[alicuota]) {
  //       ivaPorAlicuota[alicuota] = { base: 0, importe: 0 };
  //     }
  //     ivaPorAlicuota[alicuota].base += baseItem;
  //     ivaPorAlicuota[alicuota].importe += ivaItem;
  //   });

  //   const netoIVA = Object.values(ivaPorAlicuota).map(v => this.redondear(v.base));
  //   const iva = Object.values(ivaPorAlicuota).map(v => this.redondear(v.importe));
  //   const totalIVA = Object.values(ivaPorAlicuota).reduce((acc, v) => acc + v.importe, 0);
  //   const totalFinal = subtotalNeto + totalImpuestosInternos + totalIVA;

  //   console.log("=========================")
  //   console.log(ivaPorAlicuota)
  //   console.log("netoIVA:", netoIVA)
  //   console.log("iva:", iva)
  //   console.log("totalIVA:", totalIVA)
  //   console.log("subtotalNeto:", subtotalNeto)
  //   console.log("totalImpuestosInternos:", totalImpuestosInternos)
  //   console.log("totalDescuentos:", totalDescuentos)
  //   console.log("totalFinal:", totalFinal)
  //   console.log("=========================")

  //   // Construir objeto de totales con todos los campos requeridos
  //   const totalesActualizados: Factura['totales'] = {
  //     total: this.redondear(totalFinal),
  //     netoIVA,
  //     netoIBr: totalesActuales.netoIBr || [],
  //     iva,
  //     impInt: this.redondear(totalImpuestosInternos),
  //     percNac: totalesActuales.percNac || 0,
  //     percIVA: totalesActuales.percIVA || 0,
  //     percIBr: totalesActuales.percIBr || 0,
  //     percMuni: totalesActuales.percMuni || 0,
  //     descuento: this.redondear(totalDescuentos),
  //     textDescuento: totalesActuales.textDescuento || ''
  //   };

  //   this.facturaSource.next({
  //     ...actual,
  //     totales: totalesActualizados
  //   });
  // }

  // === TOTALES ===
  recalcularTotales(): void {
    console.log("Recalculando totales...");

    const items = this._itemsService.getItemsArray();
    const actual = this.facturaSource.getValue();
    const totalesActuales = actual.totales || this.facturaInicial.totales!;

    if (items.length === 0) {
      this.facturaSource.next({
        ...actual,
        totales: { ...this.facturaInicial.totales! }
      });
      return;
    }

    let subtotalNeto = 0;
    let totalDescuentos = 0;
    let totalImpuestosInternos = 0;
    const ivaPorAlicuota: { [key: number]: { base: number; importe: number } } = {};

    items.forEach((item: ItemComprobante) => {
      const alicuota = item.ivaPor || 21;
      const descuentoItem = item.descuento || 0;
      const impIntItem = item.impInt || 0;

      // ✅ EXTRAER BASE IMPONIBLE: unitario SIEMPRE incluye IVA
      const factor = 1 + (alicuota / 100);  // ej: 1.21 para 21%
      const precioBase = item.unitario / factor;  // ej: 121 / 1.21 = 100

      const baseItem = (item.cantidad * precioBase) - descuentoItem;

      subtotalNeto += baseItem;
      totalDescuentos += descuentoItem;
      totalImpuestosInternos += impIntItem;

      const ivaItem = baseItem * (alicuota / 100);  // ✅ IVA sobre base real

      if (!ivaPorAlicuota[alicuota]) {
        ivaPorAlicuota[alicuota] = { base: 0, importe: 0 };
      }
      ivaPorAlicuota[alicuota].base += baseItem;
      ivaPorAlicuota[alicuota].importe += ivaItem;
    });

    // ✅ REDONDEAR SOLO AL FINAL para evitar acumulación de errores
    const netoIVA = Object.values(ivaPorAlicuota).map(v => this.redondear(v.base));
    const iva = Object.values(ivaPorAlicuota).map(v => this.redondear(v.importe));
    const totalIVA = this.redondear(
      Object.values(ivaPorAlicuota).reduce((acc, v) => acc + v.importe, 0)
    );

    // ✅ TOTAL OFICIAL: neto + impuestos internos + IVA
    const totalFinal = this.redondear(
      subtotalNeto + totalImpuestosInternos + totalIVA
    );

    console.log("=========================");
    console.log("ivaPorAlicuota:", ivaPorAlicuota);
    console.log("netoIVA:", netoIVA);
    console.log("iva:", iva);
    console.log("totalIVA:", totalIVA);
    console.log("subtotalNeto:", subtotalNeto);
    console.log("totalImpuestosInternos:", totalImpuestosInternos);
    console.log("totalFinal:", totalFinal);
    console.log("=========================");

    const totalesActualizados: Factura['totales'] = {
      total: totalFinal,
      netoIVA,
      netoIBr: totalesActuales.netoIBr || [],
      iva,
      impInt: this.redondear(totalImpuestosInternos),
      percNac: totalesActuales.percNac || 0,
      percIVA: totalesActuales.percIVA || 0,
      percIBr: totalesActuales.percIBr || 0,
      percMuni: totalesActuales.percMuni || 0,
      descuento: this.redondear(totalDescuentos),
      textDescuento: totalesActuales.textDescuento || ''
    };

    this.facturaSource.next({
      ...actual,
      totales: totalesActualizados
    });
  }

  setTotales(totales: Partial<Factura['totales']>): void {
    const actual = this.facturaSource.getValue();
    const totalesActuales = actual.totales || this.facturaInicial.totales!;

    this.facturaSource.next({
      ...actual,
      totales: {
        ...totalesActuales,
        ...totales
      } as Factura['totales']
    });
  }

  // === ESTADO Y METADATOS ===
  setEstado(estado: string): void {
    const actual = this.facturaSource.getValue();
    this.facturaSource.next({ ...actual, estado });
  }

  setUsuarioId(usuarioId: string): void {
    const actual = this.facturaSource.getValue();
    this.facturaSource.next({ ...actual, usuarioId });
  }

  // === UTILIDADES ===
  redondear(valor: number): number {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
  }

  getComprobanteClone(): Partial<Factura> {
    return JSON.parse(JSON.stringify(this.facturaSource.getValue()));
  }

  // === CONVERSIÓN PARA FACTURACIÓN ELECTRÓNICA ===
  toFacturaElectronica(tipoComprobante: number, puntoVenta: number, concepto: number): any {
    const factura = this.facturaSource.getValue();
    const items = this._itemsService.getItemsArray();

    const impNeto = factura.totales?.netoIVA?.reduce((a: number, b: number) => a + b, 0) || 0;
    const impIVA = factura.totales?.iva?.reduce((a: number, b: number) => a + b, 0) || 0;
    const impTotal = factura.totales?.total || 0;

    const tipoDocCliente = this.getTipoDocumentoCliente(factura.cliente);
    const ivaItems = this.prepararItemsIVA(items);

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

  private getTipoDocumentoCliente(cliente: any): { tipo: number; numero: string } {
    if (!cliente) return { tipo: 96, numero: '' };
    const doc = cliente.cuit || cliente.doc || '';
    if (doc.length === 11 && this.isValidCUIT(doc)) {
      return { tipo: 80, numero: doc };
    }
    return { tipo: 96, numero: doc };
  }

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

  private prepararItemsIVA(items: ItemComprobante[]): any[] {
    const ivaMap: { [key: number]: { baseImp: number; importe: number } } = {};

    items.forEach(item => {
      const alicuota = item.ivaCod || 21;
      const baseItem = (item.unitario * item.cantidad) - (item.descuento || 0);
      const importeIVA = baseItem * (alicuota / 100);

      if (!ivaMap[alicuota]) {
        ivaMap[alicuota] = { baseImp: 0, importe: 0 };
      }
      ivaMap[alicuota].baseImp += baseItem;
      ivaMap[alicuota].importe += importeIVA;
    });

    const idAlicuota: { [key: number]: number } = {
      0: 3, 10.5: 4, 21: 5, 27: 6, 5: 8, 2.5: 9
    };

    console.log("=========================")
    console.log(ivaMap)
    console.log("=========================")


    return Object.entries(ivaMap).map(([alicuota, valores]) => ({
      id: idAlicuota[parseFloat(alicuota)] || 5,
      baseImp: valores.baseImp,
      importe: valores.importe
    }));
  }

  private getFechaAFIP(): string {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${año}${mes}${dia}`;
  }

  // === Analizar si hay datos previos === 

  /**
   * Evalúa si hay un comprobante con datos no emitidos que podrían perderse
   * @returns true si hay items, cliente personalizado o número asignado
   */
  tieneDatosPendientes(): boolean {
    const actual = this.facturaSource.getValue();

    const hayItems = this._itemsService.getItemsArray().length > 0;

    // ✅ validar que cuit exista antes de comparar
    const clienteEsPersonalizado = !!(actual.cliente?.cuit &&
      actual.cliente.cuit !== this.clienteInicial.cuit);

    // ✅ validar que numero sea un número válido antes de comparar
    const tieneNumeroAsignado = typeof actual.numero === 'number' && actual.numero > 0;

    const noEstaEmitida = actual.estado !== 'emitida' && actual.estado !== 'anulada';

    return noEstaEmitida && (hayItems || clienteEsPersonalizado || tieneNumeroAsignado);
  }

  /**
   * Obtiene información resumida del comprobante actual para mostrar en diálogos
   */
  getResumenComprobante(): {
    tipo: string | null;
    items: number;
    cliente: string;
    numero?: number
  } {
    const actual = this.facturaSource.getValue();

    return {
      tipo: this.tipoSubject.getValue(),
      items: this._itemsService.getItemsArray().length,
      // ✅  fallback a string vacío si nombre es undefined
      cliente: actual.cliente?.nombre || 'Sin cliente',
      // ✅ solo incluir numero si es un número válido
      numero: typeof actual.numero === 'number' && actual.numero > 0
        ? actual.numero
        : undefined
    };
  }


}