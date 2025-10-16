import { Injectable } from '@angular/core';
import * as forge from 'node-forge';
import { Storage, ref, uploadString, getDownloadURL } from '@angular/fire/storage';
import { BehaviorSubject, catchError, from, map, Observable, throwError } from 'rxjs';
import { Producto, Productos } from '@dbTabla/producto.model'


@Injectable({
  providedIn: 'root'
})
export class ProductosFormService {

  private productoSource = new BehaviorSubject<Producto>(this.crearVacio());
  producto$ = this.productoSource.asObservable();
  
  constructor() {}

    setProducto(producto: Producto) {
      this.productoSource.next(producto);
    }
  
    getProducto(): Producto {
      return this.productoSource.getValue();
    }
  
    crearVacio(): Producto {
      return new Productos
    }
   
}