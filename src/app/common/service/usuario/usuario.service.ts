import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable } from 'rxjs';

import { Usuarios, Cuentas } from '@dbTabla/cuenta.model'
import { environment } from '@base/src/environments/environment';
import { doc, Firestore, onSnapshot } from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root'
})
export class DipsUsuarioService {

  // Usuario id
  private _usuarioUID = new BehaviorSubject<string>('')
  public usuarioUID$ = this._usuarioUID.asObservable();
  
  // Usuario
  private _usuario = new BehaviorSubject<Usuarios>(new Usuarios)
  public usuario$ = this._usuario.asObservable();

  // Cuenta
  private _cuenta = new BehaviorSubject<Cuentas>(new Cuentas)
  public cuenta$ = this._cuenta.asObservable();

  public dialogoAbierto: boolean = false;
  public login: boolean = false;
  public sesion: any;

  public coleccionUsuarios: any  
  public coleccionCuentas: any 

    
  constructor(
    private _db: Firestore,
  ) {

    // enviroment de prueba o produccion
    if (environment.production) {
      this.coleccionUsuarios = 'usuarios'  
      this.coleccionCuentas  = 'cuentas'  

    } else {
      this.coleccionUsuarios = 'zTest-usuarios'
      this.coleccionCuentas  = 'zTest-cuentas'  
    } 
  }

  setUsuarioUID(nuevoUsuario: any): void {
    this._usuarioUID.next(nuevoUsuario);
  }

  setUsuario(nuevoUsuario: any): void {
    this._usuario.next(nuevoUsuario);
  }

  setCuenta(nuevaCuenta: any): void {
    this._cuenta.next(nuevaCuenta);
  }

  get getUsuario(): Usuarios {
    return this._usuario.getValue();
  }

  get getCuenta(): Cuentas {
    return this._cuenta.getValue();
  }

}
