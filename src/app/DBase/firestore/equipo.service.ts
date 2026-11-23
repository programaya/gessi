/**
 * Responsabilidad: implementación de equipo.service dentro de src/app/DBase/firestore.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// src/app/services/equipo.service.ts
import { inject, Injectable } from '@angular/core';
import { collection, collectionData, doc, docData, Firestore, orderBy, query, where, deleteDoc, setDoc, updateDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// Tabla 
import { Equipo } from '@dbTabla/cuenta.model';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { DipsUtils } from '@comun/utils'


@Injectable({
  providedIn: 'root'
})
export class EquipoService {

    private _usuarioService = inject(DipsUsuarioService);
    private _firestore = inject(Firestore);
    private _cuenta = this._usuarioService.getCuenta

    // Calculamos la colección de forma reactiva o bajo demanda
    private get _coleccion() {

        if (!this._cuenta?.uid) {
        throw new Error('Usuario no autenticado o cuenta no disponible');
        }
        const path = `${this._usuarioService.coleccionCuentas}/${this._cuenta.uid}/equipo`;
        return collection(this._firestore, path);
    }

    private _ruta = `${this._usuarioService.coleccionCuentas}/${this._cuenta.uid}/equipo`

    constructor() {}

    // Listar equipos ordenados por nombre
    listarEquipo(estado?: string, rol?: string): Observable<Equipo[]> {
        let q = query(this._coleccion, orderBy('nombre'));

        if (estado && rol) {
            // Ambos filtros: requiere índice compuesto en Firestore
            q = query(q, where('estado', '==', estado), where('rol', '==', rol));
        } else if (estado) {
            q = query(q, where('estado', '==', estado));
        } else if (rol) {
            q = query(q, where('rol', '==', rol));
        }

        return collectionData(q, { idField: 'id' }).pipe(
            map((docs: any[]) => docs.map(d => new Equipo(d))));
    }

    // Listar todo el equipo
    ListarTodo(): Observable<Equipo[]> {
      return this.listarEquipo(); // sin filtros → todos, ordenados por nombre
    }   



  // Obtener un equipo por ID
  obtenerEquipo(id: string): Observable<Equipo | undefined> {
    const equipoDoc = doc(this._firestore, `${this._ruta}/${id}`);
    return docData(equipoDoc, { idField: 'id' }).pipe(
      map(data => data ? new Equipo(data) : undefined)
    );
  }

  // Crear o actualizar equipo
  guardarEquipo(equipo: Equipo): Promise<void> {

    const equipoDoc = doc(this._firestore, `${this._ruta}/${equipo.id}`);

    // Convierte la instancia a un objeto plano
    const equipoPlano = { ...equipo }

    return setDoc(equipoDoc, equipoPlano);
  }

  // Actualizar parcialmente (solo campos modificados)
  actualizarEquipo(id: string, datosParciales: Partial<Equipo>): Promise<void> {
    const equipoDoc = doc(this._firestore, `${this._ruta}/${id}`);
    return updateDoc(equipoDoc, datosParciales);
  }

  // Eliminar equipo
  eliminarEquipo(id: string): Promise<void> {
    const equipoDoc = doc(this._firestore, `${this._ruta}/${id}`);
    return deleteDoc(equipoDoc);
  }

}