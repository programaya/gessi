// data.service.ts
import { Injectable } from '@angular/core';
import { collectionData, collection, updateDoc, getDoc } from '@angular/fire/firestore';
import {
  Firestore,
  doc,
  docData
} from '@angular/fire/firestore';
import { firstValueFrom, Observable } from 'rxjs';

//Bases
import { Cuentas, Usuarios } from '@dbTabla/cuenta.model'
import { DipsUsuarioService } from '../common/service/usuario/usuario.service';

//import { AlertaService } from '@comun/alerta/alerta.service';

import { DipsAlertaService } from '@base/src/app/common/service/alerta/dips-alerta.service'

import { environment } from '@base/src/environments/environment';


// Modelo plan
export interface Plan {
  id?: string;
  orden?: number;
  nombre?: string;
  descripcion?: string;
  precio?: number;
  textoPrecio?: string;
  descPrecio?: string;
  caracteristicas?: {
    descripcion: string;
    icono: string;
  }[];
  permisos?: number
  idGratis?: string;
  diasDuracion?: number;
  diasPeriodoGracia?: number;
  hayBoton?: boolean;
  limiteUsuarios?: number;          // aun no implementado
  limiteAlmacenamiento?: number;    // aun no implementado
}

// Modelo suscripcion
export interface Suscripcion {
  id: string
  nombre: string
  permisos: number
  fechaInicio: Date;
  fechaVencimiento: Date;
  fechaFinGracia: Date;
  importePagado: number;
  estado: 'activo' | 'gracia' | 'vencido' | 'cancelado';
}

@Injectable({
  providedIn: 'root'
})
export class PlanesService {

  //  private _datosUsuario!: Usuarios

  datosCuenta!: Cuentas
  fechaVencimiento: any;
  fechaFinGracia: any;

  constructor(
    private _usuarioService: DipsUsuarioService,
    private _firestore: Firestore,
    private _alertaService: DipsAlertaService
  ) { }

  getPlanes(): Observable<any[]> {
    const dataCollection = collection(this._firestore, 'Planes');
    return collectionData(dataCollection, { idField: 'id' }) as Observable<any[]>;
  }

  async getPlan(id: string): Promise<any> {
    const docRef = doc(this._firestore, 'Planes', id);
    const observable = docData(docRef, { idField: 'id' });
    return await firstValueFrom(observable);
  }

  verificarVencimientos(cuenta: Cuentas): void {

    if (environment.beta == true) { return } // Si esta en beta no verifica vencimiento

    console.log("1 verificarVencimientos")

    // lectura de la cuenta
    this.datosCuenta = cuenta;
    this.fechaVencimiento = this.datosCuenta.plan.fechaVencimiento;
    this.fechaFinGracia = this.datosCuenta.plan.fechaFinGracia;

    // en firestore los Date son Timestamp hay que convertirlos
    this.fechaVencimiento = this.fechaVencimiento.toDate();
    this.fechaFinGracia = this.fechaFinGracia.toDate();

    const fechaActual = this._soloFecha(new Date()); // fecha de hoy

    console.log("2 fechaActual", fechaActual)

    if (this._estaVencido(fechaActual)) {
      console.log("3A PLAN VENCIDO")
      this._degradarAPlanGratis();

    } else if (this._estaEnPeriodoGracia(fechaActual)) {
      console.log("3B Periodo de gracia")
      this._actualizarEstadoAGracia();
    }


  }

  private _estaVencido(fechaActual: Date): boolean {

    console.log(" 3 estaVencido")

    if (this.datosCuenta.plan?.id === 'gratis') return false;

    const fechaFinGracia = this._soloFecha(this.fechaFinGracia)

    return fechaActual > fechaFinGracia && this.datosCuenta.plan?.estado !== 'vencido';

  }

  private _estaEnPeriodoGracia(fechaActual: Date): boolean {

    console.log("estaEnPeriodoGracia")

    if (this.datosCuenta.plan?.id === 'gratis') return false;

    const fechaVencimiento = this._soloFecha(this.fechaVencimiento)
    const fechaFinGracia = this._soloFecha(this.fechaFinGracia)

    return fechaActual > fechaVencimiento &&
      fechaActual <= fechaFinGracia &&
      this.datosCuenta.plan?.estado !== 'gracia';
  }

  private async _actualizarEstadoAGracia() {

    console.log("5 actualizarEstadoAGracia")

    if (!this.datosCuenta.uid) {
      console.error('UID no disponible para crear la referencia del documento');
      return; // o maneja el caso según tu lógica
    }

    // lee plan gratis
    const planGratis = await this.getPlan('gratis')

    const documentoRef = doc(this._firestore, this._usuarioService.coleccionCuentas, this.datosCuenta.uid)

    const gracia = {
      plan: {
        id: this.datosCuenta.plan?.id,
        nombre: this.datosCuenta.plan?.nombre,
        permisos: this.datosCuenta.plan?.permisos,
        fechaInicio: this.datosCuenta.plan?.fechaInicio,
        fechaVencimiento: this.datosCuenta.plan?.fechaVencimiento,
        fechaFinGracia: this.datosCuenta.plan?.fechaFinGracia,
        importePagado: this.datosCuenta.plan?.importePagado,

        estado: 'gracia' // unico dato que cambia

      }
    }

    try {
      await updateDoc(documentoRef, gracia);
      console.log('Documento actualizado correctamente');

      // fuerza a la lectura de la cuenta
      const snapshot = await getDoc(documentoRef);

      if (snapshot.exists()) {
        const cuentaActualizada = snapshot.data();
        this._usuarioService.setCuenta(cuentaActualizada); // pasa los datos frescos
      }

      // mostrar mensaje en pantalla
      this._alertaService.warning(`El plan ${this.datosCuenta.plan?.nombre} está vencido`, 'ri-close-circle-line', 6000, true)

    } catch (error) {
      console.error('Error al actualizar el documento:', error);
    }
  }

  private async _degradarAPlanGratis() {

    console.log("4 degradarAPlanGratis")


    if (!this.datosCuenta.uid) {
      console.error('UID no disponible para crear la referencia del documento');
      return; // o maneja el caso según tu lógica
    }

    // lee plan gratis
    const planGratis = await this.getPlan('gratis')

    const documentoRef = doc(this._firestore, this._usuarioService.coleccionCuentas, this.datosCuenta.uid)

    const datos = {
      plan: {
        id: 'gratis',
        nombre: 'Gratis',
        permisos: planGratis.permisos,
        fechaInicio: new Date(),
        fechaVencimiento: new Date(0), // Nunca vence
        fechaFinGracia: new Date(0),
        importePagado: 0,
        estado: 'activo'

      }
    }

    try {
      await updateDoc(documentoRef, datos);
      console.log('Documento actualizado correctamente');

      // fuerza a la lectura de la cuenta
      const snapshot = await getDoc(documentoRef);

      if (snapshot.exists()) {
        const cuentaActualizada = snapshot.data();
        this._usuarioService.setCuenta(cuentaActualizada); // pasa los datos frescos
      }
      // mostrar mensaje en pantalla
      this._alertaService.info("Plan Vencido. Ahora sigue con plan Gratis.", 'ri-hand-coin-line', 6000, true)

    } catch (error) {
      console.error('Error al actualizar el documento:', error);
    }

  }

  private _soloFecha(fecha: any): Date {

    const datoFecha = new Date(fecha)
    return new Date(datoFecha.getFullYear(), datoFecha.getMonth(), datoFecha.getDate());

  }


}