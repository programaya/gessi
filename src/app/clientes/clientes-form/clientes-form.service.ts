// stock/clientes/clientes.form.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable, startWith, Subscription } from 'rxjs';
//import { Cliente, Clientes } from  '@dbTabla/cliente.model';
import { FormGroup } from '@angular/forms';
//import { DatosTipoCliente, PlantillaTipo } from '../share/tipo/tipo-cliente.modelo'; // Asegúrate que la ruta sea correcta
//import { TipoService } from '../share/tipo/tipo-service'; // Asumiendo un servicio genérico para tipos

@Injectable({
    providedIn: 'root'
})
export class ClientesFormService {

    // Estado del cliente completo
    //? private _clienteSource = new BehaviorSubject<Cliente>(this.crearVacio());
    // cliente$ = this._clienteSource.asObservable();

    // // Estado original del cliente (para comparar cambios)
    // private _clienteOriginalSource = new BehaviorSubject<Cliente>(this.crearVacio());
    // clienteOriginal$ = this._clienteOriginalSource.asObservable();

    // // Nuevo: Estado de la plantilla del tipo actual
    // private _plantillaTipoSource = new BehaviorSubject<PlantillaTipo | null>(null);
    // plantillaTipo$ = this._plantillaTipoSource.asObservable(); // <-- Nuevo observable

    // Observable para saber si ha habido cambios
    // hayCambios$ = combineLatest([this.cliente$, this.clienteOriginal$]).pipe(
    //     map(([actual, original]) => this._clientesSonDiferentes(actual, original))
    // );

    // BehaviorSubject para el estado de validez de los formularios hijos
    private _validacionFormsSource = new BehaviorSubject<Record<string, boolean>>({});
    private _validacionForms$ = this._validacionFormsSource.asObservable();

    // Observable que combina si hay cambios Y si todos los formularios hijos son válidos
    //? botonGuardarHabilitado$: Observable<boolean> = combineLatest([
    //     this.hayCambios$,
    //     this._validacionForms$
    //         .pipe(
    //             map(validaciones => Object.values(validaciones).every(v => v)) // Verifica que todos sean true
    //         )])
    //     .pipe(
    //         map(([hayCambios, todosValidos]) => hayCambios && todosValidos)
    //     );

    // constructor()
    //?        private _tipoService: TipoService) { }

    // Método para cargar el cliente original
    // ?setClienteOriginal(cliente: Cliente): void {
    //     console.log('[Servicio] Cargando cliente original:', cliente);
    //     this._clienteOriginalSource.next({ ...cliente });
    //     this._clienteSource.next({ ...cliente });
    // }

    // Actualiza un solo flag dentro del campo 'datos'
    //? actualizarDatoFlag(flagName: keyof DatosTipoCliente, value: boolean): void {
    //     const currentCliente = this._clienteSource.getValue();
    //     const datosObj = this._tipoService.getTipoObj(currentCliente.datos || 0);
    //     datosObj[flagName] = value;
    //     const newDatosNumber = this._tipoService.getDatosNumero(datosObj);
    //     this.actualizarCampo('datos', newDatosNumber);
    // }

    // // Método para actualizar el cliente actual
    // setCliente(cliente: Cliente): void {
    //     this._clienteSource.next({ ...cliente });
    // }

    // // Nuevo: Método para actualizar la plantilla del tipo actual
    // setPlantillaTipo(plantilla: PlantillaTipo | null): void {
    //     this._plantillaTipoSource.next(plantilla);
    // }

    // getCliente(): Cliente {
    //     return this._clienteSource.getValue();
    // }

    // getPlantillaTipo(): PlantillaTipo | null { // <-- Nuevo getter
    //     return this._plantillaTipoSource.getValue();
    // }

    // // Al actualizar cualquier campo:
    // actualizarCampo<K extends keyof Cliente>(
    //     campo: K,
    //     valor: Cliente[K]
    // ): void {

    //     const actual = this._clienteSource.getValue();
    //     this._clienteSource.next({ ...actual, [campo]: valor });
    // }

    // // Al actualizar varios campos a la vez
    // actualizarClienteCompleto(datos: Partial<Cliente>): void {
    //     const actual = this._clienteSource.getValue();
    //     this._clienteSource.next({ ...actual, ...datos });
    // }

    // crearVacio(): Cliente {
    //     return new Clientes();
    // }

    // // Método privado para comparar clientes
    // private _clientesSonDiferentes(cli1: Cliente, cli2: Cliente): boolean {
    //     const keys = Object.keys(cli1) as (keyof Cliente)[];
    //     for (const key of keys) {
    //         if (JSON.stringify(cli1[key]) !== JSON.stringify(cli2[key])) {
    //             return true;
    //         }
    //     }
    //     return false;
    // }

    // // --- MÉTODOS PARA VALIDACIÓN DE FORMULARIOS HIJOS ---
    // registrarForm(id: string, formGroup: FormGroup): Subscription {
    //     const validacion$ = formGroup.statusChanges.pipe(
    //         startWith(formGroup.status), // Usar status para asegurar el valor inicial correcto
    //         map(status => status === 'VALID')
    //     );

    //     const subscription = validacion$.subscribe(esValido => {
    //         const validacionesActuales = this._validacionFormsSource.value;
    //         this._validacionFormsSource.next({
    //             ...validacionesActuales,
    //             [id]: esValido
    //         });
    //     });

    //     return subscription;
    // }

    // desRegistrarForm(id: string): void {
    //     const validacionesActuales = { ...this._validacionFormsSource.value };
    //     delete validacionesActuales[id];
    //     this._validacionFormsSource.next(validacionesActuales);
    // }
}