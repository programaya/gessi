/** Regresiones de autorización de deuda nueva y compatibilidad de medios de pago. */
import { Clientes } from '../Modelos/clientes.model';
import { FlagsCliente } from '../../common/flags/flags-cliente';
import { centavos, esPagoCtaCte, validarCredito } from './factura-saldo.service';

describe('Facturación: crédito', () => {
    it('reconoce el medio persistido por el modal y sus variantes históricas', () => {
        expect(esPagoCtaCte('cta_cte')).toBeTrue();
        expect(esPagoCtaCte('ctacte')).toBeTrue();
        expect(esPagoCtaCte('efectivo')).toBeFalse();
    });
    it('autoriza sin límite y comprueba solo la porción financiada', () => {
        const cliente = new Clientes({ activo: true, datos: FlagsCliente.CtaCte, saldo: 90, limiteCredito: 100 });
        expect(() => validarCredito(cliente, 1000)).not.toThrow();
        expect(() => validarCredito(cliente, 1001)).toThrow();
        cliente.limiteCredito = 0;
        expect(() => validarCredito(cliente, 100000)).not.toThrow();
    });
    it('rechaza deuda bloqueada pero no restringe pagos de contado', () => {
        const cliente = new Clientes({ activo: true, datos: FlagsCliente.CtaCte | FlagsCliente.CtaCteBloqueada, saldo: 0 });
        expect(() => validarCredito(cliente, 1)).toThrow();
        expect(() => validarCredito(cliente, 0)).not.toThrow();
    });
    it('mantiene precisión de centavos y rechaza saldos inválidos', () => {
        expect(centavos(0.1) + centavos(0.2)).toBe(30);
        expect(() => centavos(NaN)).toThrow();
    });
});
