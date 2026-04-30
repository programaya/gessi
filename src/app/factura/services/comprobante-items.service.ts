// app/services/comprobante-items.service.ts
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { TipoService } from '@base/src/app/stock/share/tipo/tipo-stock.service';
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';


export interface ItemComprobante {
  id: string;
  codSKU: string;
  descripcion: string;
  cantidad: number;
  unitario: number;
  ivaCod: number;       // código de IVA según ARCA (ej: 5, 21, 10.5, 0)
  ivaPor: number;       // alícuota de IVA aplicada al ítem (ej: 21, 10.5, 0)
  ivaImp: number;       // monto de IVA aplicado al ítem (TOTAL, no unitario)
  descuento: number;    // TOTAL, no unitario
  impInt: number;       // TOTAL, no unitario
  total: number;        // TOTAL, no unitario
  unidad: string;
  neto: number;         // TOTAL, no unitario
  servicio: boolean;
  esBalanza?: boolean;
  datos?: number
}

@Injectable({
  providedIn: 'root'
})
export class CompItemsService {

  private itemsSubject = new BehaviorSubject<ItemComprobante[]>([]);
  public items$ = this.itemsSubject.asObservable();

  private totalSubject = new BehaviorSubject<number>(0);
  public total$ = this.totalSubject.asObservable();

  editarItemSubject = new Subject<{ item: ItemComprobante, index: number }>();

  private _dialogoService = inject(DipsDialogoService);
  private _tipoService = inject(TipoService);

  constructor() { }

  // ✅ Helper para redondeo consistente (2 decimales)
  private redondear(valor: number): number {
    return Math.round(valor * 100) / 100;
  }

  // Agregar un item
  agregaItem(item: ItemComprobante, cantidad: number, producto: any) {

    console.log("Verificacion stock", producto, cantidad)

    // Verifica si hay suficiente existencia sino cancela
    if (!this._verificarStock(producto, cantidad)) {
      return;
    }

    // ✅ FIX: Los valores (ivaImp, neto, total) YA VIENEN CALCULADOS como TOTALES
    // No multiplicar nuevamente por cantidad
    const itemFormateado: ItemComprobante = {
      id: item.id || uuidv4(),
      codSKU: item.codSKU || '',
      descripcion: item.descripcion || '',
      cantidad: cantidad || 1,
      unitario: item.unitario,
      ivaCod: item.ivaCod || 0,
      ivaPor: item.ivaPor || 0,

      // ✅ USAR VALORES TAL CUAL (ya son totales calculados en ComprobanteService)
      ivaImp: this.redondear(item.ivaImp || 0),
      descuento: this.redondear(item.descuento || 0),
      impInt: this.redondear(item.impInt || 0),
      neto: this.redondear(item.neto || 0),
      total: this.redondear(item.total || (item.unitario * cantidad)),

      unidad: item.unidad || '',
      servicio: item.servicio || false,
      esBalanza: item.esBalanza || false,
      datos: item.datos || 0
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

  // Modificar un item existente
  modificaItem(index: number, cantidad?: number, unitario?: number) {
    const currentItems = this.itemsSubject.value;
    if (index >= 0 && index < currentItems.length) {
      const itemOriginal = currentItems[index];

      // ✅ FIX: Extraer valores UNITARIOS para recalcular correctamente
      const cantOriginal = itemOriginal.cantidad || 1;
      const ivaImpUnitario = itemOriginal.ivaImp / cantOriginal;
      const descuentoUnitario = itemOriginal.descuento / cantOriginal;
      const impIntUnitario = itemOriginal.impInt / cantOriginal;
      const netoUnitario = itemOriginal.neto / cantOriginal;
      const unitarioOriginal = itemOriginal.unitario;

      const item = { ...itemOriginal };
      if (cantidad !== undefined) item.cantidad = cantidad;
      if (unitario !== undefined) item.unitario = unitario;

      // ✅ FIX: Recalcular TOTALES desde valores unitarios × nueva cantidad
      item.ivaImp = this.redondear(ivaImpUnitario * item.cantidad);
      item.descuento = this.redondear(descuentoUnitario * item.cantidad);
      item.impInt = this.redondear(impIntUnitario * item.cantidad);
      item.neto = this.redondear(netoUnitario * item.cantidad);
      item.total = this.redondear(item.unitario * item.cantidad);

      const newItems = [...currentItems];
      newItems[index] = item;
      this.itemsSubject.next(newItems);
      this.actualizarTotal(newItems);
    }
  }

  // Actualizar un item existente (recibe valores ya calculados)
  actualizarItem(id: string, item: ItemComprobante, cantidad: number, producto: any) {

    // Verifica si hay suficiente existencia sino cancela
    if (!this._verificarStock(producto, cantidad)) {
      return;
    }

    const currentItems = this.itemsSubject.value;
    const index = currentItems.findIndex(i => i.id === id);

    if (index !== -1) {
      // ✅ FIX: Los valores ivaImp/neto/total YA VIENEN como TOTALES calculados
      // No multiplicar nuevamente por cantidad
      const itemActualizado: ItemComprobante = {
        ...item,
        id: id,
        // cantidad: cantidad,
        // unitario: unitario,

        // ✅ USAR VALORES TAL CUAL (ya son totales)
        ivaImp: this.redondear(item.ivaImp || 0),
        descuento: this.redondear(item.descuento || 0),
        impInt: this.redondear(item.impInt || 0),
        neto: this.redondear(item.neto || 0),
        total: this.redondear(item.total) // || (unitario * cantidad))
      };

      const newItems = [...currentItems];
      newItems[index] = itemActualizado;
      this.itemsSubject.next(newItems);
      this.actualizarTotal(newItems);
    }
  }

  // Buscar items por SKU que puedan ser combinados
  getItemsCombinablesBySku(sku: string): ItemComprobante[] {
    return this.itemsSubject.value.filter(item =>
      item.codSKU === sku &&
      !item.esBalanza &&
      Number.isInteger(item.cantidad)
    );
  }

  getItemCombinableBySku(sku: string): ItemComprobante | undefined {
    return this.itemsSubject.value.find(item =>
      item.codSKU === sku &&
      !item.esBalanza &&
      Number.isInteger(item.cantidad)
    );
  }

  getItemIndexCombinableBySku(sku: string): number {
    return this.itemsSubject.value.findIndex(item =>
      item.codSKU === sku &&
      !item.esBalanza &&
      Number.isInteger(item.cantidad)
    );
  }

  getItems(): Observable<ItemComprobante[]> {
    return this.items$;
  }

  getItemsArray(): ItemComprobante[] {
    return this.itemsSubject.value;
  }

  getTotal(): Observable<number> {
    return this.total$;
  }

  private actualizarTotal(items: ItemComprobante[]) {
    const total = items.reduce((sum, item) => sum + item.total, 0);
    this.totalSubject.next(this.redondear(total));
  }

  resetItems() {
    this.itemsSubject.next([]);
    this.totalSubject.next(0);
  }

  // Método auxiliar para verificar stock
  private async _verificarStock(
    producto: any,
    nuevaCantidad: number,
    itemExistente?: ItemComprobante
  ): Promise<boolean> {

    // Verificamos si el producto maneja stock
    let gestionaStock = false;
    let stockNegativo = false;

    if (producto.datos) {
      gestionaStock = this._tipoService.tieneDatoPorNombre(producto.datos, 'gestionaStock');
      stockNegativo = this._tipoService.tieneDatoPorNombre(producto.datos, 'stockNegativo');
    }

    console.log("gestionaStock", gestionaStock);
    console.log("stockNegativo", stockNegativo);

    // Si no gestiona stock o permite stock negativo, no verificamos
    if (!gestionaStock || stockNegativo) {
      // Devolvemos directamente true como un valor síncrono o como una promesa resuelta
      // En una función async, ambos casos son manejados igual por el caller.
      return true;
    }

    // Obtener stock actual del producto (esto dependerá de tu modelo de datos)
    const stockActual = producto.stock || 0;

    // Para edición, consideramos la cantidad anterior
    let stockDisponible = stockActual;
    //? NO PORQUE TODAVIA NO DESCUENTA DE LA BASE DE DATOS if (itemExistente) {
    //     // En edición, sumamos la cantidad anterior para obtener el stock real disponible
    // ?    stockDisponible = stockActual + itemExistente.cantidad;
    //? }

    if (nuevaCantidad <= stockDisponible) {
      // Si llegamos hasta aquí, significa que no hubo necesidad de verificar stock
      // o que la cantidad solicitada era menor o igual al stock disponible.
      // Devolvemos directamente true o una promesa resuelta con true.
      console.log("Stock suficiente")
      return true;

    } else { // Stock insuficiente
      const mensaje = `La cantidad solicitada (${nuevaCantidad}) supera la existencia disponible (${stockDisponible}). ¿Desea continuar de todos modos?`;

      // Creamos la promesa que maneja la interacción con el usuario
      const promesaConfirmacion = new Promise<boolean>((resolve) => {
        this._dialogoService.confirm(mensaje, {
          titulo: 'Stock Insuficiente',
          btnAceptar: 'Continuar Aún Así',
          btnCancela: 'Entendido'
        }).subscribe(result => {
          // Aquí es donde realmente decidimos el resultado basado en la acción del usuario
          if (result) {
            resolve(true); // El usuario aceptó continuar

          } else {
            resolve(false); // El usuario canceló

          }
        });
      });

      // Retornamos la promesa. La función async esperará a que esta promesa se resuelva
      // y devolverá el valor (true o false) al caller.
      // console.log("despues de aceptar", promesaConfirmacion)
      return promesaConfirmacion;
    }


  }
}