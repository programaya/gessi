/** GESSI-DEV-001: regresiones del interruptor de Cta. Cte. para clientes
 * históricos. Comprueba controles reales sin acceder a persistencia ni datos personales.
 */
import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { Clientes } from '@dbTabla/clientes.model';
import { FlagsCliente } from '@comun/flags/flags-cliente';
import { ClientesFormService } from '../clientes.form.service';
import { ClientesFormCtacteComponent } from './clientes-form-ctacte.component';

describe('ClientesFormCtacteComponent: clientes históricos', () => {
    let service: ClientesFormService;
    let component: ClientesFormCtacteComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [ClientesFormService, FormBuilder] });
        service = TestBed.inject(ClientesFormService);
        const historico = new Clientes({ condicionPago: 'credito' });
        delete (historico as Partial<Clientes>).saldo;
        service.cargar(historico);
        component = TestBed.runInInjectionContext(() => new ClientesFormCtacteComponent());
        component.ngOnInit();
    });
    afterEach(() => component.ngOnDestroy());

    it('habilita el interruptor y permite activar sin inventar saldo', () => {
        expect(component.form.controls.habilitada.enabled).toBeTrue();
        component.form.controls.habilitada.setValue(true);
        expect(service.cliente.datos & FlagsCliente.CtaCte).toBe(FlagsCliente.CtaCte);
        expect(service.cliente.saldo).toBeUndefined();
        expect(component.form.controls.bloqueada.enabled).toBeTrue();
    });

    it('rechaza deshabilitar con saldo desconocido y restaura el interruptor', () => {
        component.form.controls.habilitada.setValue(true);
        component.form.controls.habilitada.setValue(false);
        expect(component.form.controls.habilitada.value).toBeTrue();
        expect(component.error).not.toBe('');
        expect(service.cliente.saldo).toBeUndefined();
    });
    it('acepta límite y días vacíos, manteniendo cero en el contrato persistido', () => {
        component.form.controls.limiteCredito.setValue(null);
        component.form.controls.diasCredito.setValue(null);
        expect(component.form.valid).toBeTrue();
        expect(service.cliente.limiteCredito).toBe(0);
        expect(service.cliente.diasCredito).toBe(0);
        component.configurarLimite('diasCredito', true);
        expect(component.form.valid).toBeFalse();
        component.form.controls.diasCredito.setValue(-1);
        expect(component.form.valid).toBeFalse();
        component.form.controls.diasCredito.setValue(1.5);
        expect(component.form.valid).toBeFalse();
    });

    it('exige un importe positivo al activar y elimina la restricción al desactivar', () => {
        expect(component.form.controls.limiteCredito.disabled).toBeTrue();
        component.configurarLimite('limiteCredito', true);
        expect(component.form.valid).toBeFalse();
        component.form.controls.limiteCredito.setValue(0);
        expect(component.form.valid).toBeFalse();
        component.form.controls.limiteCredito.setValue(100);
        expect(component.form.valid).toBeTrue();
        expect(service.cliente.limiteCredito).toBe(100);
        component.configurarLimite('limiteCredito', false);
        expect(component.form.controls.limiteCredito.disabled).toBeTrue();
        expect(service.cliente.limiteCredito).toBe(0);
    });

    it('separa enteros negativos y centavos para el superíndice', () => {
        service.cargar(new Clientes({ saldo: -1234.56 }));
        expect(component.saldoPresentacion).toEqual({ entero: '$ -1.234', decimales: ',56', completo: '$ -1.234,56' });
    });

});
