// data.service.ts
import { Injectable } from '@angular/core';
import { collectionData, collection, updateDoc, getDoc } from '@angular/fire/firestore';
import { Firestore,
         doc, 
         docData } from '@angular/fire/firestore';
import { firstValueFrom, Observable } from 'rxjs';

//Bases
import { Cuentas, Usuarios } from '@dbTabla/cuenta.model'
import { DipsUsuarioService } from '../common/service/usuario/usuario.service';

  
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
    fechaFinGracia?: Date;
    importePagado?: number;
    estado: 'activo' | 'gracia' | 'vencido' | 'cancelado';
}  

@Injectable({
  providedIn: 'root'
})
export class PlanesService {

//  private _datosUsuario!: Usuarios

  datosCuenta!: Cuentas
  
  constructor(
      private _usuarioService: DipsUsuarioService,
      private _firestore: Firestore,
  ) {}

  getPlanes(): Observable<any[]> {
    const dataCollection = collection(this._firestore, 'Planes');
    return collectionData(dataCollection, { idField: 'id' }) as Observable<any[]>;
  }

  async getPlan(id: string): Promise<any> {
    const docRef = doc(this._firestore, 'Planes', id);
    const observable = docData(docRef, { idField: 'id' });
    return await firstValueFrom(observable);
  }

  verificarVencimientos( cuenta: Cuentas ): void {

    this.datosCuenta = cuenta;
    const fechaActual = new Date();

    if (this._estaVencido( fechaActual )) {
        this._degradarAPlanGratis();

    } else if (this._estaEnPeriodoGracia(fechaActual)) {
        this._actualizarEstadoAGracia();
    }      
  

  }

  private _estaVencido( fechaActual: Date ): boolean {

    if ( this.datosCuenta.plan?.id === 'gratis') return false;
    
    const fechaFinGracia = this.datosCuenta.plan?.fechaFinGracia || this.datosCuenta.plan?.fechaVencimiento;
    const fechaFinGraciaDate = fechaFinGracia ? new Date(fechaFinGracia) : new Date();

    return fechaActual > new Date(fechaFinGraciaDate) && this.datosCuenta.plan?.estado !== 'vencido';
            
  }

  private _estaEnPeriodoGracia( fechaActual: Date): boolean {

    if ( this.datosCuenta.plan?.id === 'gratis') return false;
    
    const fechaVencimiento = this.datosCuenta.plan?.fechaVencimiento
                                ? new Date(this.datosCuenta.plan.fechaVencimiento) : null;

    const fechaFinGracia = this.datosCuenta.plan?.fechaFinGracia 
              ? new Date(this.datosCuenta.plan.fechaFinGracia)
              : fechaVencimiento 
                ? new Date(fechaVencimiento.getTime() + 7 * 24 * 60 * 60 * 1000)
                : new Date()          

    
    return fechaActual > fechaVencimiento! && 
           fechaActual <= new Date(fechaFinGracia) && 
           this.datosCuenta.plan?.estado !== 'gracia';
  }

  private async _actualizarEstadoAGracia() {

    if (!this.datosCuenta.uid) {
      console.error('UID no disponible para crear la referencia del documento');
      return; // o maneja el caso según tu lógica
    }

    // lee plan gratis
    const planGratis = await this.getPlan('gratis')

    const documentoRef = doc(this._firestore, this._usuarioService.coleccionCuentas, this.datosCuenta.uid)
    
    const gracia = {
      plan: {
        estado: 'gracia'
 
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
      // todo mostrar mensaje en pantalla
    } catch (error) {
      console.error('Error al actualizar el documento:', error);
    }
  }

  private async _degradarAPlanGratis() {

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
      // todo mostrar mensaje en pantalla
    } catch (error) {
      console.error('Error al actualizar el documento:', error);
    }
 
  }

}