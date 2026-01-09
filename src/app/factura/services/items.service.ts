// app/services/items.service.ts
import { Injectable } from '@angular/core';

// RXJS
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FactItemsService {

  // BehaviorSubject para almacenar y emitir los items
  private itemsSubject = new BehaviorSubject<any[]>([]);
  public items$ = this.itemsSubject.asObservable();

  // Para almacenar los totales
  private totalSubject = new BehaviorSubject<number>(0);
  public total$ = this.totalSubject.asObservable();

  constructor() { }

  // Agregar un item
  agregaItem(item: any, cantidad: number, unitario: number) {
    const itemFormateado = {
      id: item.id || `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      codSKU: item.codSKU || '',
      barra: item.barra || '',
      descripcion: item.descripcion || item.nombre || '',
      cantidad: cantidad || 1,
      unitario: unitario || 0,
      iva: item.iva || 0,
      descuento: item.descuento || 0,
      impInt: item.impInt || 0,
      total: (cantidad || 1) * (unitario || 0),
      unidad: item.unidad || '',
      neto: item.neto || 0,
      servicio: item.servicio || false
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

  // Modificar un item
  modificaItem(index: number, cantidad: number = 1, unitario?: number) {
    const currentItems = this.itemsSubject.value;
    if (index >= 0 && index < currentItems.length) {
      const item = { ...currentItems[index] };
      if (cantidad) item.cantidad = cantidad;
      if (unitario) item.unitario = unitario;
      item.total = item.cantidad * item.unitario;

      const newItems = [...currentItems];
      newItems[index] = item;
      this.itemsSubject.next(newItems);
      this.actualizarTotal(newItems);
    }
  }

  // Obtener items
  getItems(): Observable<any[]> {
    return this.items$;
  }

  // Obtener total
  getTotal(): Observable<number> {
    return this.total$;
  }

  // Actualizar total
  private actualizarTotal(items: any[]) {
    const total = items.reduce((sum, item) => sum + item.total, 0);
    this.totalSubject.next(total);
  }

  // Limpiar items
  resetItems() {
    this.itemsSubject.next([]);
    this.totalSubject.next(0);
  }
}