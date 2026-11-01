/** GESSI-DEV-001: regresiones de estado compartido, flags y preservación del saldo
 * sobre la versión vigente utilizada por el guardado transaccional.
 */
import { FormControl, FormGroup } from '@angular/forms';
import { Clientes } from '@dbTabla/clientes.model';
import { FlagsCliente, ClienteFlagsUtils } from '@comun/flags/flags-cliente';
import { ClientesFormService } from './clientes.form.service';

describe('ClientesFormService', () => {
    let service: ClientesFormService;
    beforeEach(() => { service = new ClientesFormService(); service.cargar(new Clientes()); });

    it('inicia sin saldo ni flags de cuenta corriente y exige ambas secciones válidas', () => {
        expect(service.cliente.saldo).toBe(0);
        expect(service.cliente.datos).toBe(0);
        service.actualizarCredito(100, 30);
        expect(service.puedeGuardar).toBeFalse();
        service.registrarForm('general', new FormGroup({ nombre: new FormControl('Cliente') }));
        expect(service.puedeGuardar).toBeFalse();
        service.registrarForm('ctacte', new FormGroup({}));
        expect(service.puedeGuardar).toBeTrue();
        service.desRegistrarForm('ctacte');
        expect(service.puedeGuardar).toBeFalse();
    });

    it('conserva saldo actualizado y campos no expuestos al editar preferencias', () => {
        service.actualizarCredito(100, 30);
        const vigente = new Clientes({ saldo: -25.01, nota: 'conservar' });
        const resultado = service.prepararGuardado(vigente);
        expect(resultado.saldo).toBe(-25.01);
        expect(resultado.nota).toBe('conservar');
        expect(resultado.limiteCredito).toBe(100);
        expect(resultado.diasCredito).toBe(30);
        expect(vigente.limiteCredito).toBe(0);
    });

    it('preserva bits ajenos y limpia bloqueo al deshabilitar con saldo cero', () => {
        const ajeno = 1 << 7; // 128
        service.cargar(new Clientes({ datos: ajeno | FlagsCliente.CtaCte | FlagsCliente.CtaCteBloqueada }));
        service.actualizarFlags(false, true);
        expect(service.cliente.datos).toBe(ajeno);
        const vigente = new Clientes({ datos: ajeno | (1 << 8), saldo: 0 }); // 256: bit concurrente
        expect(service.prepararGuardado(vigente).datos).toBe(ajeno | (1 << 8));
    });

    it('rechaza deshabilitación si aparece deuda después de abrir el formulario', () => {
        service.cargar(new Clientes({ datos: FlagsCliente.CtaCte, saldo: 0 }));
        service.actualizarFlags(false, false);
        expect(() => service.prepararGuardado(new Clientes({ saldo: 0.01 }))).toThrow();
        expect(() => service.prepararGuardado(new Clientes({ saldo: -0.01 }))).toThrow();
    });

    it('bloquear y desbloquear no cambia saldo ni estado activo', () => {
        service.cargar(new Clientes({ datos: FlagsCliente.CtaCte, saldo: 50, activo: false }));
        service.actualizarFlags(true, true);
        expect(service.cliente.saldo).toBe(50);
        expect(service.cliente.activo).toBeFalse();
        service.actualizarFlags(true, false);
        expect(service.cliente.saldo).toBe(50);
    });

    it('no interpreta saldo ausente, inválido o residuos como cero', () => {
        for (const saldo of [undefined, NaN, Infinity, 0.004, -0.004]) {
            expect(() => ClienteFlagsUtils.deshabilitar(FlagsCliente.CtaCte, saldo as number)).toThrow();
        }
        expect(ClienteFlagsUtils.deshabilitar(3, 0)).toBe(0);
    });

    it('conserva ausente el saldo histórico al editar otros campos', () => {
        const vigente = new Clientes();
        delete (vigente as Partial<Clientes>).saldo;
        service.cargar(vigente);
        service.actualizarCredito(10, 5);
        expect(service.prepararGuardado(vigente).saldo).toBeUndefined();
    });
    it('permite activar crédito histórico sin saldo y preserva el saldo ausente', () => {
        const historico = new Clientes({ condicionPago: 'credito', datos: 1 << 7 }); // 128
        delete (historico as Partial<Clientes>).saldo;
        service.cargar(historico);
        service.actualizarFlags(true, false);
        const resultado = service.prepararGuardado(historico);
        expect(resultado.datos).toBe((1 << 7) | FlagsCliente.CtaCte);
        expect(resultado.saldo).toBeUndefined();
        expect(resultado.condicionPago).toBe('credito');
        expect(() => service.actualizarFlags(false, false)).toThrow();
    });

});
