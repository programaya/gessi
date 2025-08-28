// data.service.ts
import { Injectable } from '@angular/core';
import { collectionData, collection } from '@angular/fire/firestore';
import { Firestore,
         doc, 
         docData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';

  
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
    idGratis?: number;  
    diasDuracion?: number;
    diasPeriodoGracia?: number;
    hayBoton?: boolean;
    limiteUsuarios?: number;          // aun no implementado
    limiteAlmacenamiento?: number;    // aun no implementado
  }

@Injectable({
  providedIn: 'root'
})
export class PlanesService {
  constructor(
    private _firestore: Firestore) {}

  getPlanes(): Observable<any[]> {
    const dataCollection = collection(this._firestore, 'Planes');
    return collectionData(dataCollection, { idField: 'id' }) as Observable<any[]>;
  }

  getPlan(id: string): Observable<any> {
    const docRef = doc(this._firestore, 'Planes', id);
    return docData(docRef, { idField: 'id' }) as Observable<any>;
  }
  
}