import { Injectable, inject } from '@angular/core';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { Caja } from '@dbTabla/caja.model';
import { BehaviorSubject, from, Observable, switchMap, startWith } from 'rxjs';
import { firstValueFrom } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class CajaGestorService {
    #dbService = inject(NgxIndexedDBService);
    #usuarioService = inject(DipsUsuarioService);

    #refreshTrigger$ = new BehaviorSubject<void>(undefined);

    public cajaIdActual$: Observable<string> = this.#refreshTrigger$.pipe(
        startWith(undefined),
        switchMap(() => from(this.#buscarCajaAbiertaEnBD()))
    );

    public notificarCambioEnCaja(): void {
        this.#refreshTrigger$.next();
    }

    async #buscarCajaAbiertaEnBD(): Promise<string> {
        try {
            const puntoVenta = this.#usuarioService.getPuntoVentaActual;

            if (!puntoVenta) {
                console.warn('[CajaGestor] No hay punto de venta asignado.');
                return "todoCerrado";
            }

            // 🎯 CONSULTA ROBUSTA: Usamos el índice simple de puntoVenta
            const resultado = await firstValueFrom(
                this.#dbService.getAllByIndex(
                    'caja',
                    'puntoVentaIndex',
                    puntoVenta
                )
            );

            const cajasDelPuntoVenta: Caja[] = (resultado as Caja[]) || [];

            // Filtramos en memoria las que estén abiertas (maneja boolean o string por seguridad)
            const cajasAbiertas = cajasDelPuntoVenta.filter(
                caja => caja.cerrada === false //|| caja.cerrada === 'false'
            );

            if (cajasAbiertas.length === 0) {
                return "todoCerrado";
            }

            // 🛡️ Manejo de inconsistencias: Si hay más de una abierta, cerramos las antiguas
            if (cajasAbiertas.length > 1) {
                console.warn(`[CajaGestor] Inconsistencia: ${cajasAbiertas.length} cajas abiertas en PV ${puntoVenta}. Cerrando antiguas...`);

                // Ordenar por fecha de apertura descendente (la más reciente primero)
                cajasAbiertas.sort((a, b) => new Date(b.fechaApertura).getTime() - new Date(a.fechaApertura).getTime());

                const cajasParaCerrar = cajasAbiertas.slice(1); // Todas excepto la más reciente

                for (const caja of cajasParaCerrar) {
                    caja.cerrada = true;
                    caja.fechaCierre = new Date();
                    await firstValueFrom(this.#dbService.update('caja', caja));
                }
            }

            // Retornamos el ID de la caja abierta más reciente
            return cajasAbiertas[0]?.id || "todoCerrado";

        } catch (error) {
            console.error('[CajaGestor] Error al buscar caja abierta:', error);
            return "todoCerrado";
        }
    }
}

/////////////////////////////////////////////////////////////////////////
// import { Injectable, inject } from '@angular/core';
// import { NgxIndexedDBService } from 'ngx-indexed-db';
// import { DipsUsuarioService } from '@serv/usuario/usuario.service';
// import { Caja } from '@dbTabla/caja.model';
// import { BehaviorSubject, from, Observable, switchMap, startWith } from 'rxjs';
// import { firstValueFrom } from 'rxjs';

// @Injectable({
//     providedIn: 'root' // Importante: debe ser singleton para compartir el estado
// })
// export class CajaGestorService {
//     #dbService = inject(NgxIndexedDBService);
//     #usuarioService = inject(DipsUsuarioService);

//     // Subject que actúa como "disparador". Cada vez que emite, se vuelve a consultar la BD.
//     #refreshTrigger$ = new BehaviorSubject<void>(undefined);

//     constructor() {
//         // Opcional: Si tu DipsUsuarioService emite cuando cambia el punto de venta,
//         // puedes escucharlo aquí también para recalcular automáticamente.
//     }

//     /**
//      * Observable reactivo que devuelve el ID de la caja abierta.
//      * Se re-ejecuta cada vez que se llama a notificarCambio().
//      */
//     public cajaIdActual$: Observable<string> = this.#refreshTrigger$.pipe(
//         startWith(undefined), // Ejecuta la búsqueda inmediatamente al suscribirse
//         switchMap(() => from(this.#buscarCajaAbiertaEnBD()))
//     );

//     /**
//      * MÉTODO CLAVE: Cualquier otro componente o servicio que abra/cierre la caja
//      * debe llamar a este método para avisar al resto de la aplicación.
//      */
//     public notificarCambioEnCaja(): void {
//         this.#refreshTrigger$.next();
//     }

//     /**
//      * Tu lógica original, encapsulada y adaptada para ser privada del servicio.
//      */
//     async #buscarCajaAbiertaEnBD(): Promise<string> {
//         try {
//             const puntoVenta = this.#usuarioService.getPuntoVentaActual;

//             if (!puntoVenta) {
//                 console.warn('[CajaGestor] No hay punto de venta asignado.');
//                 return "todoCerrado";
//             }

//             // 🎯 CONSULTA OPTIMIZADA: Buscamos usando el índice compuesto ['puntoVenta', 'cerrada']
//             // Le pedimos estrictamente las cajas de ESTE punto de venta que estén ABIERTAS (cerrada === false)
//             const resultado = await firstValueFrom(
//                 this.#dbService.getAllByIndex(
//                     'caja',
//                     'cajaIndex',
//                     IDBKeyRange.only([puntoVenta, false])
//                 )
//             );

//             // getAllByIndex siempre devuelve un Array
//             const cajasAbiertas: Caja[] = resultado as Caja[] || [];

//             // Si no se encontró ninguna caja abierta con esos criterios directos
//             if (cajasAbiertas.length === 0) {
//                 return "todoCerrado";
//             }

//             // 🛡️ Manejo de inconsistencias (por si acaso quedó más de una abierta por error)
//             if (cajasAbiertas.length > 1) {
//                 console.warn(`[CajaGestor] Inconsistencia: ${cajasAbiertas.length} cajas abiertas en PV ${puntoVenta}. Cerrando antiguas...`);
//                 const cajasParaCerrar = cajasAbiertas.slice(0, -1);

//                 for (const caja of cajasParaCerrar) {
//                     caja.cerrada = true;
//                     await firstValueFrom(this.#dbService.update('caja', caja));
//                 }
//             }

//             // Retornamos el ID de la caja abierta más reciente
//             const cajaAbierta = cajasAbiertas[cajasAbiertas.length - 1];
//             return cajaAbierta?.id || "todoCerrado";

//         } catch (error) {
//             console.error('[CajaGestor] Error al buscar caja abierta con índice compuesto:', error);
//             return "todoCerrado";
//         }
//     }


// }