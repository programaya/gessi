// data.service.ts
import { Injectable } from '@angular/core';
import { collectionData, collection } from '@angular/fire/firestore';
import { Firestore } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

// Modelo plan
export interface Plan {
    id?: string;
    nombre?: string;
    descripcion?: string;
    precio?: number;
    textoPrecio?: string;
    caracteristicas?: {
      nombre: string;
      icono: string;
    }[];
    permisos?: number
    idGratis?: number;  
    diasDuracion?: number;
    diasPeriodoGracia?: number;
    limiteUsuarios?: number;          // aun no implementado
    limiteAlmacenamiento?: number;    // aun no implementado
  }

@Injectable({
  providedIn: 'root'
})
export class PlanesService {
  constructor(
    private _firestore: Firestore) {}

  getPlan(): Observable<any[]> {
    const dataCollection = collection(this._firestore, 'Planes');
    return collectionData(dataCollection, { idField: 'id' }) as Observable<any[]>;
  }
}