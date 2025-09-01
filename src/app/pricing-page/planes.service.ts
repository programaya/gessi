// data.service.ts
import { Injectable } from '@angular/core';
import { collectionData, collection } from '@angular/fire/firestore';
import { Firestore,
         doc, 
         docData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

//Bases
import { Cuentas } from '@dbTabla/cuenta.model'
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
  constructor(
      private _usuarioService: DipsUsuarioService,
      private _firestore: Firestore,
  ) {}

  getPlanes(): Observable<any[]> {
    const dataCollection = collection(this._firestore, 'Planes');
    return collectionData(dataCollection, { idField: 'id' }) as Observable<any[]>;
  }

  getPlan(id: string): Observable<any> {
    const docRef = doc(this._firestore, 'Planes', id);
    return docData(docRef, { idField: 'id' }) as Observable<any>;
  }


  verificarVencimientos( plan: Suscripcion ): void {

    console.log(" Verificando vencimiento del plan ", plan)
    console.log(" usuario ", this._usuarioService.coleccionCuentas )
    console.log(" cuenta ", this._usuarioService.cuenta$ )

    const fechaActual = new Date();
    
    if (this._estaVencido( plan, fechaActual )) {
      // this.degradarAPlanGratis(usuario);

    } else if (this._estaEnPeriodoGracia(plan, fechaActual)) {
      // this.actualizarEstadoAGracia(usuario);
    }
  }

  private _estaVencido( plan: Suscripcion, fechaActual: Date ): boolean {
    if ( plan.id === 'gratis') return false;
    
    const fechaFinGracia = plan.fechaFinGracia || plan.fechaVencimiento;
    return fechaActual > new Date(fechaFinGracia) && plan.estado !== 'vencido';
            
  }

  private _estaEnPeriodoGracia(plan: Suscripcion, fechaActual: Date): boolean {
    if (plan.id === 'gratis') return false;
    
    const fechaVencimiento = new Date(plan.fechaVencimiento);
    const fechaFinGracia = plan.fechaFinGracia || 
              new Date(fechaVencimiento.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 días por defecto
    
    return fechaActual > fechaVencimiento && 
           fechaActual <= new Date(fechaFinGracia) && 
           plan.estado !== 'gracia';
  }

  // private async _actualizarEstadoAGracia(usuario: Usuario): void {
  //   const cuentaActualizado: Cuenta = {
  //     ...usuario,
  //     suscripcion: {
  //       ...usuario.suscripcion,
  //       estado: 'gracia'
  //     }
  //   };

  //   await this._usuarioService.actualizarCuenta(cuentaActualizado);
  //   await this._firestore.collection(this._usuarioService.coleccionCuentas)
    
  //   // this.usuarioSubject.next(usuarioActualizado);
  //   // this.guardarEnLocalStorage(usuarioActualizado);
  // }

  // private degradarAPlanGratis(usuario: Usuario): void {
  //   const planGratis = this.getPlanById('gratis')!;
    
  //   const suscripcionDegradada: Suscripcion = {
  //     id: `sus_${Date.now()}`,
  //     usuarioId: usuario.id,
  //     planId: 'gratis',
  //     fechaInicio: new Date(),
  //     fechaVencimiento: new Date(0), // Nunca vence
  //     estado: 'activo',
  //     renovacionAutomatica: false
  //   };

  
  // }

}