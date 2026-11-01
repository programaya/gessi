/** GESSI-DEV-001: estado compartido de una instancia del formulario de Clientes.
 * Los hijos publican campos editables; saldo y metadatos permanecen fuera del parche.
 * No persiste datos ni adapta automáticamente clientes históricos a los nuevos flags.
 */
import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { Cliente } from '@dbTabla/clientes.model';
import { FlagsCliente, ClienteFlagsUtils } from '@comun/flags/flags-cliente';
import { FlagsUtils } from '@comun/flags/flags.utils';

export type ClienteGeneral = Pick<Cliente, 'cuit' | 'nombres' | 'apellido' | 'empresa' | 'nombre' |
    'email' | 'tel' | 'domicilio' | 'ciudad' | 'provincia' | 'codPostal' | 'iva' | 'categoria' | 'activo' | 'etiquetas'> & { esEmpresa: boolean };
export type ClienteEdicion = Partial<ClienteGeneral & Pick<Cliente, 'limiteCredito' | 'diasCredito'>>;

@Injectable()
export class ClientesFormService {
    private readonly estado = new BehaviorSubject<Cliente | null>(null);
    readonly cliente$ = this.estado.asObservable();
    private original!: Cliente;
    private cambios: ClienteEdicion = {};
    private readonly formularios = new Map<string, FormGroup>();
    private flagsEditados = false;
    inicializado = false;

    get cliente(): Cliente { return this.estado.value!; }
    get puedeGuardar(): boolean {
        return this.inicializado && ['general', 'ctacte'].every(id => this.formularios.get(id)?.valid === true)
            && JSON.stringify(this.cliente) !== JSON.stringify(this.original);
    }

    /** Reinicia el estado al cargar; las copias aíslan etiquetas del registro original. */
    cargar(cliente: Cliente): void {
        this.original = structuredClone(cliente);
        this.cambios = {};
        this.flagsEditados = false;
        this.formularios.clear();
        this.estado.next(structuredClone(cliente));
        this.inicializado = true;
    }

    /** Registra también las pestañas no visitadas para impedir guardados sin validación. */
    registrarForm(id: string, form: FormGroup): void { this.formularios.set(id, form); }
    /** Retira secciones destruidas para no conservar validez obsoleta. */
    desRegistrarForm(id: string): void { this.formularios.delete(id); }
    /** Marca ambas secciones cuando se solicita guardar con errores. */
    marcarErrores(): void { this.formularios.forEach(form => form.markAllAsTouched()); }

    /** Combina campos generales; el tipo público excluye saldo y datos. */
    actualizarGeneral(campos: ClienteGeneral): void {
        this.cambios = { ...this.cambios, ...campos };
        this.estado.next({ ...this.cliente, ...campos });
    }

    /** Actualiza preferencias de crédito conservando el nombre persistido diasCredito. */
    actualizarCredito(limiteCredito: number, diasCredito: number): void {
        this.cambios = { ...this.cambios, limiteCredito, diasCredito };
        this.estado.next({ ...this.cliente, limiteCredito, diasCredito });
    }

    /** Aplica máscaras sobre el estado vigente, sin alterar bits ajenos a cuenta corriente. */
    actualizarFlags(habilitada: boolean, bloqueada: boolean): void {
        let datos = this.cliente.datos ?? 0;
        datos = habilitada ? FlagsUtils.activar(datos, FlagsCliente.CtaCte)
            : ClienteFlagsUtils.deshabilitar(datos, this.cliente.saldo);
        datos = FlagsUtils.establecer(datos, FlagsCliente.CtaCteBloqueada, habilitada && bloqueada);
        this.flagsEditados = datos !== (this.original.datos ?? 0);
        this.estado.next({ ...this.cliente, datos });
    }

    /** Compone el guardado sobre el registro releído dentro de la transacción.
     * Conserva saldo, campos no editados y flags desconocidos. Revalida deshabilitación
     * con el saldo actual para impedir que una pantalla abierta utilice un saldo viejo.
     */
    prepararGuardado(vigente: Cliente): Cliente {
        let datos = vigente.datos;
        if (this.flagsEditados) {
            const habilitada = FlagsUtils.tiene(this.cliente.datos, FlagsCliente.CtaCte);
            datos = habilitada ? FlagsUtils.activar(datos ?? 0, FlagsCliente.CtaCte)
                : ClienteFlagsUtils.deshabilitar(datos ?? 0, vigente.saldo);
            datos = FlagsUtils.establecer(datos, FlagsCliente.CtaCteBloqueada,
                habilitada && FlagsUtils.tiene(this.cliente.datos, FlagsCliente.CtaCteBloqueada));
        }
        return { ...vigente, ...this.cambios, ...(this.flagsEditados ? { datos } : {}) };
    }
}
