// app/service/cliente.service.ts
import { Injectable } from '@angular/core';

// RXJS
import { BehaviorSubject, Subject, Observable } from 'rxjs';

// modelo
import { Factura } from '@dbTabla/factura.model'
@Injectable({
  providedIn: 'root'
})
export class FactClienteService {

  // Cliente de factura
  public cliente: any;

  public parametros: any; // parametros globales

  private seleccionCliente: BehaviorSubject<any> = new BehaviorSubject<any>("");

  constructor() {
    this.cliente = {
      id: '',
      esEmpresa: false,
      nombres: '',
      apellido: '',
      empresa: '',
      tipo: '',
      doc: '',
      email: '',
      telefono: '',
      direccion: {
        calle: '',
        ciudad: '',
        provincia: '',
        pais: '',
        codPostal: ''
      },
      noIngBruto: ''
    };
  }

  // -----------------------------------------------------------------------------------------------------
  // @ manejo seleccion Cliente
  // -----------------------------------------------------------------------------------------------------

  getSeleccionCliente(): Observable<any> {
    return this.seleccionCliente.asObservable();
  }

  setSeleccionCliente(cliente: any) {
    this.seleccionCliente.next(cliente);
  }
}