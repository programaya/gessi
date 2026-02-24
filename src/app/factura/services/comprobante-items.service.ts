// app/services/items.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs'; // Importamos Subject
import { v4 as uuidv4 } from 'uuid';

export interface ItemComprobante {
  id: string;
  codSKU: string;
  //  barra: string;
  descripcion: string;
  cantidad: number;
  unitario: number;
  ivaCod: number;       // código de IVA según ARCA (ej: 5, 21, 10.5, 0)
  ivaPor: number;       // alícuota de IVA aplicada al ítem (ej: 21, 10.5, 0)
  ivaImp: number;       // monto de IVA aplicado al ítem
  descuento: number;
  impInt: number;
  total: number;
  unidad: string;
  neto: number;
  servicio: boolean;
  esBalanza?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CompItemsService {

  // BehaviorSubject para almacenar y emitir los items
  private itemsSubject = new BehaviorSubject<ItemComprobante[]>([]);
  public items$ = this.itemsSubject.asObservable();

  // Para almacenar los totales
  private totalSubject = new BehaviorSubject<number>(0);
  public total$ = this.totalSubject.asObservable();

  // Nuevo Subject para notificar la edición de un item
  editarItemSubject = new Subject<{ item: ItemComprobante, index: number }>();

  constructor() { }

  // Agregar un item
  agregaItem(item: ItemComprobante, cantidad: number, unitario: number) {
    const itemFormateado: ItemComprobante = {
      id: item.id || uuidv4(),
      codSKU: item.codSKU || '',
      //      barra: item.barra || '',
      descripcion: item.descripcion || '',
      cantidad: cantidad || 1,
      unitario: unitario || 0,
      ivaCod: item.ivaCod || 0,
      ivaPor: item.ivaPor || 0,
      ivaImp: (cantidad || 1) * (item.ivaImp || 0),
      descuento: (cantidad || 1) * (item.descuento || 0),
      impInt: (cantidad || 1) * (item.impInt || 0),
      total: (cantidad || 1) * (unitario || 0),
      unidad: item.unidad || '',
      neto: (cantidad || 1) * (item.neto || 0),
      servicio: item.servicio || false,
      esBalanza: item.esBalanza || false
    };

    const currentItems = this.itemsSubject.value;
    const newItems = [...currentItems, itemFormateado];
    this.itemsSubject.next(newItems);
    this.actualizarTotal(newItems);
  }

  // Eliminar un item
  borraItem(index: number) {
    const currentItems = this.itemsSubject.value;
    const newItems = currentItems.filter((_, i) => i !== index);
    this.itemsSubject.next(newItems);
    this.actualizarTotal(newItems);
  }

  // Modificar un item (método existente, opcionalmente mantenido)
  modificaItem(index: number, cantidad?: number, unitario?: number) {
    const currentItems = this.itemsSubject.value;
    if (index >= 0 && index < currentItems.length) {
      const item = { ...currentItems[index] };
      if (cantidad !== undefined) item.cantidad = cantidad;
      if (unitario !== undefined) item.unitario = unitario;

      item.ivaImp = item.cantidad * item.ivaImp
      item.descuento = item.cantidad * item.descuento;
      item.impInt = item.cantidad * item.impInt;
      item.neto = item.cantidad * item.neto;
      item.total = item.cantidad * item.unitario;

      const newItems = [...currentItems];
      newItems[index] = item;
      this.itemsSubject.next(newItems);
      this.actualizarTotal(newItems);
    }
  }

  // Actualizar un item existente
  actualizarItem(id: string, item: ItemComprobante, cantidad: number, unitario: number) {
    const currentItems = this.itemsSubject.value;
    const index = currentItems.findIndex(i => i.id === id);

    if (index !== -1) {
      const itemActualizado: ItemComprobante = {
        ...item,
        id: id,
        cantidad: cantidad,
        unitario: unitario,

        ivaImp: cantidad * item.ivaImp,
        descuento: cantidad * item.descuento,
        impInt: cantidad * item.impInt,
        neto: cantidad * item.neto,
        total: cantidad * unitario
      };

      const newItems = [...currentItems];
      newItems[index] = itemActualizado;
      this.itemsSubject.next(newItems);
      this.actualizarTotal(newItems);
    }
  }

  // Buscar items por SKU que puedan ser combinados (no de balanza y cantidad entera)
  getItemsCombinablesBySku(sku: string): ItemComprobante[] {
    return this.itemsSubject.value.filter(item =>
      item.codSKU === sku &&
      !item.esBalanza &&
      Number.isInteger(item.cantidad)
    );
  }

  // Buscar item por SKU (excluyendo items de balanza y con cantidad fraccionaria)
  getItemCombinableBySku(sku: string): ItemComprobante | undefined {
    return this.itemsSubject.value.find(item =>
      item.codSKU === sku &&
      !item.esBalanza &&
      Number.isInteger(item.cantidad)
    );
  }

  // Buscar índice de item por SKU (excluyendo items de balanza y con cantidad fraccionaria)
  getItemIndexCombinableBySku(sku: string): number {
    return this.itemsSubject.value.findIndex(item =>
      item.codSKU === sku &&
      !item.esBalanza &&
      Number.isInteger(item.cantidad)
    );
  }

  // Obtener items
  getItems(): Observable<ItemComprobante[]> {
    return this.items$;
  }

  // Obtener items como array
  getItemsArray(): ItemComprobante[] {
    return this.itemsSubject.value;
  }

  // Obtener total
  getTotal(): Observable<number> {
    return this.total$;
  }

  // Actualizar total
  private actualizarTotal(items: ItemComprobante[]) {
    const total = items.reduce((sum, item) => sum + item.total, 0);
    this.totalSubject.next(total);
  }

  // Limpiar items
  resetItems() {
    this.itemsSubject.next([]);
    this.totalSubject.next(0);
  }
}