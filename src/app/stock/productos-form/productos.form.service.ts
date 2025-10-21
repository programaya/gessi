// productos.form.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { Producto, Productos } from '@dbTabla/producto.model';

@Injectable({
  providedIn: 'root'
})
export class ProductosFormService {

  // Estado del producto completo
  private _productoSource = new BehaviorSubject<Producto>(this.crearVacio());
  producto$ = this._productoSource.asObservable();

  // Estado original del producto (para comparar cambios)
  private _productoOriginalSource = new BehaviorSubject<Producto>(this.crearVacio());
  productoOriginal$ = this._productoOriginalSource.asObservable();

  // Observable para saber si ha habido cambios
  hayCambios$ = combineLatest([this.producto$, this.productoOriginal$]).pipe(
    map(([actual, original]) => this._productosSonDiferentes(actual, original))
  );

  constructor() {}

  // Método para cargar el producto original
  setProductoOriginal(producto: Producto): void {
    console.log('[Servicio] Cargando producto original:', producto);
    this._productoOriginalSource.next({ ...producto }); // Hacemos una copia
    this._productoSource.next({ ...producto }); // Inicializamos el actual también
  }

  // Método para actualizar el producto actual
  setProducto(producto: Producto): void {
    this._productoSource.next(producto);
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

  // Método privado para comparar productos
  private _productosSonDiferentes(prod1: Producto, prod2: Producto): boolean {
    // Puedes usar JSON.stringify, pero ten cuidado con el orden de las claves y tipos como Date
    // Una forma más robusta es comparar clave por clave
    const keys = Object.keys(prod1) as (keyof Producto)[];
    for (const key of keys) {
      if (prod1[key] !== prod2[key]) {
        return true; // Encontró una diferencia
      }
    }
    return false; // Son idénticos
  }

}