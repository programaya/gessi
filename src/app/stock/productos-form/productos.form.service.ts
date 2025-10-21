// productos.form.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Producto, Productos } from '@dbTabla/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductosFormService {

  // Estado del producto completo
  private _productoSource = new BehaviorSubject<Producto>(this.crearVacio());
  producto$ = this._productoSource.asObservable();

  // 👇 Nuevo: estado reactivo del campo "tipo"
  private _tipoSource = new BehaviorSubject<string>('');
  tipo$ = this._tipoSource.asObservable();

  constructor() {}

  setProducto(producto: Producto): void {
    this._productoSource.next(producto);
    // También actualizamos el tipo en el subject específico
   // this._tipoSource.next(producto.tipo || '');
  }

  getProducto(): Producto {
    return this._productoSource.getValue();
  }

  // Al actualizar cualquier campo:
  actualizarCampo(campo: keyof Producto, valor: any): void {
    const actual = this._productoSource.getValue();
    this._productoSource.next({ ...actual, [campo]: valor });
  }

  crearVacio(): Producto {
    return new Productos();
  }
}