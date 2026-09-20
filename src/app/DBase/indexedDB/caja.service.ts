// app/DBase/servicios/producto.service.ts
import { Injectable } from '@angular/core';
import { Observable, catchError, defer, from, throwError, of } from 'rxjs';
import { map } from 'rxjs/operators';

// DB
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

// Modelo
import { Caja } from '@dbTabla/caja.model'

@Injectable({
  providedIn: 'root'
})
export class CajaService {

  constructor(
    private _dbService: NgxIndexedDBService,
    private _syncService: SyncService
  ) { }

  // Usando el tipo genérico <Caja> en getAll()
  getAllCajas(): Observable<Caja[]> {
    return from(this._dbService.getAll<Caja>('caja'));
  }

  // Usando el tipo genérico <Caja> en getByKey()
  getCajaById(id: string): Observable<Caja> {
    return from(this._dbService.getByKey<Caja>('caja', id));
  }

  // Ejemplo de cómo los métodos add/update también se benefician del genérico
  async updateCaja(caja: Caja): Promise<any> {
    return await this._dbService.update<Caja>('caja', caja);
  }

  async addCaja(caja: Caja): Promise<any> {
    console.log("add", caja);
    return await this._dbService.add<Caja>('caja', caja);
  }

  salvaCaja(caja: Caja): Observable<any> {
    const nuevo = !caja.id;
    const updatedCaja = this._syncService.preparaParaSync(caja);

    if (nuevo) {
      // updatedCaja.id = this._syncService.generaId();
    }

    return from(
      nuevo
        ? this.addCaja(updatedCaja)
        : this.updateCaja(updatedCaja)
    ).pipe(
      catchError(err => {
        console.error('Error al guardar en IndexedDB:', err);
        return throwError(() => err);
      })
    );
  }

  /*
    // Crear nueva caja
    async crearCaja(montoInicial: number = 0): Promise<number> {
      const id = await db.caja.add({
        cerrada: false,
        fechaApertura: new Date(),
        montoInicial
      });
      return id;
    }


  prueba() {

    const nuevaCaja: any = {
      cerrada: false,
      fechaApertura: new Date(),
      montoInicial: 1000,
      usuarioId: 1,
      sucursalId: 1
    };

    this.addCaja(nuevaCaja).then(id => {
      console.log('Caja creada con ID:', id);
    }).catch(error => {
      console.error('Error al crear la caja:', error);
    });


  }


    // Obtener caja actual (la última no cerrada)
    async obtenerCajaActual(): Promise<Caja | undefined> {
      return await db.caja
        .where('cerrada')
        .equals(0) // false = 0 en IndexedDB
        .last();
    }

    // Cerrar caja
    async cerrarCaja(id: number): Promise<void> {
      await db.caja.update(id, {
        cerrada: true,
        fechaCierre: new Date()
      });
    }

    // Obtener todas las cajas
    async obtenerTodas(): Promise<Caja[]> {
      return await db.caja.toArray();
    }

    // Obtener caja por ID
    async obtenerPorId(id: number): Promise<Caja | undefined> {
      return await db.caja.get(id);
    }




    abrirCaja(montoInicial: number, usuarioId: number, sucursalId: number): Observable<number> {
      const caja: Caja = {
        cerrada: false,
        fechaApertura: new Date(),
        montoInicial,
        usuarioId,
        sucursalId
      };
      return this.db.add<Caja>('caja', caja);
    }

    cerrarCaja(id: number): Observable<number> {
      return this.db.getByKey<Caja>('caja', id).pipe(
        switchMap(caja => {
          if (!caja) throw new Error('Caja no encontrada');
          caja.cerrada = true;
          caja.fechaCierre = new Date();
          return this.db.update<Caja>('caja', caja);
        })
      );
    }

    obtenerCajaActual(): Observable<Caja | undefined> {
      return this.db.getAllByIndex<Caja>('caja', 'cerrada', IDBKeyRange.only(false)).pipe(
        map(cajas => cajas[0])
      );
    }

    obtenerCajasPorUsuario(usuarioId: number): Observable<Caja[]> {
      return this.db.getAllByIndex<Caja>('caja', 'usuarioId', IDBKeyRange.only(usuarioId));
    }

    obtenerCajasPorSucursal(sucursalId: number): Observable<Caja[]> {
      return this.db.getAllByIndex<Caja>('caja', 'sucursalId', IDBKeyRange.only(sucursalId));
    }

    // ============ MOVIMIENTOS ============

    registrarMovimiento(mov: Omit<Movimiento, 'id'>): Observable<number> {
      return this.db.add<Movimiento>('movimiento', {
        ...mov,
        fecha: new Date()
      });
    }

    obtenerMovimientosPorCaja(cajaId: number): Observable<Movimiento[]> {
      return this.db.getAllByIndex<Movimiento>('movimiento', 'cajaId', IDBKeyRange.only(cajaId));
    }

    obtenerMovimientosPorTipo(cajaId: number, tipo: 'ingreso' | 'egreso'): Observable<Movimiento[]> {
      return this.obtenerMovimientosPorCaja(cajaId).pipe(
        map(movs => movs.filter(m => m.tipo === tipo))
      );
    }

    calcularTotales(cajaId: number): Observable<{ ingresos: number; egresos: number; balance: number }> {
      return this.obtenerMovimientosPorCaja(cajaId).pipe(
        map(movs => {
          const ingresos = movs.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + m.monto, 0);
          const egresos = movs.filter(m => m.tipo === 'egreso').reduce((s, m) => s + m.monto, 0);
          return { ingresos, egresos, balance: ingresos - egresos };
        })
      );
    }

    // ============ ELIMINACIÓN ============

    eliminarCaja(id: number): Observable<number> {
      return this.db.deleteByKey('caja', id);
    }

    eliminarMovimiento(id: number): Observable<number> {
      return this.db.deleteByKey('movimiento', id);
    }


    // Obtener cajas por usuario y estado
    async obtenerCajasPorUsuarioYEstado(
      usuarioId: number,
      cerrada: boolean
    ): Promise<Caja[]> {
      return await db.caja
        .where('usuarioId')
        .equals(usuarioId)
        .and(caja => caja.cerrada === cerrada)
        .toArray();
    }

    // Obtener movimientos de una caja por tipo
    async obtenerMovimientosPorTipo(
      cajaId: number,
      tipo: 'ingreso' | 'egreso'
    ): Promise<Movimiento[]> {
      return await db.movimiento
        .where('[cajaId+tipo]')
        .equals([cajaId, tipo])
        .toArray();
    }

    // Obtener movimientos en rango de fechas
    async obtenerMovimientosPorRangoFechas(
      cajaId: number,
      fechaInicio: Date,
      fechaFin: Date
    ): Promise<Movimiento[]> {
      return await db.movimiento
        .where('[cajaId+fecha]')
        .between([cajaId, fechaInicio], [cajaId, fechaFin])
        .toArray();
    }

    // Calcular totales por tipo
    async calcularTotalesCaja(cajaId: number): Promise<{
      ingresos: number;
      egresos: number;
      balance: number;
    }> {
      const movimientos = await db.movimiento
        .where('cajaId')
        .equals(cajaId)
        .toArray();

      const ingresos = movimientos
        .filter(m => m.tipo === 'ingreso')
        .reduce((sum, m) => sum + m.monto, 0);

      const egresos = movimientos
        .filter(m => m.tipo === 'egreso')
        .reduce((sum, m) => sum + m.monto, 0);

      return {
        ingresos,
        egresos,
        balance: ingresos - egresos
      };
    }

    // Buscar cajas por múltiples criterios
    async buscarCajas(filtros: {
      usuarioId?: number;
      sucursalId?: number;
      cerrada?: boolean;
      fechaDesde?: Date;
      fechaHasta?: Date;
    }): Promise<Caja[]> {
      let query = db.caja.toCollection();

      if (filtros.usuarioId) {
        query = query.filter(caja => caja.usuarioId === filtros.usuarioId);
      }
      if (filtros.sucursalId) {
        query = query.filter(caja => caja.sucursalId === filtros.sucursalId);
      }
      if (filtros.cerrada !== undefined) {
        query = query.filter(caja => caja.cerrada === filtros.cerrada);
      }
      if (filtros.fechaDesde) {
        query = query.filter(caja => caja.fechaApertura >= filtros.fechaDesde!);
      }
      if (filtros.fechaHasta) {
        query = query.filter(caja => caja.fechaApertura <= filtros.fechaHasta!);
      }

      return await query.toArray();
    }
  } */
}