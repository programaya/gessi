/** Pruebas de distribución de notas entre cuenta corriente y efectivo. */
import { Cliente } from '@dbTabla/clientes.model';
import { FlagsCliente } from '@comun/flags/flags-cliente';
import { calcularImputacionNota } from './imputacion-nota';

describe('calcularImputacionNota', () => {
  const cliente = (cambios: Partial<Cliente> = {}): Cliente => ({
    activo: true, datos: FlagsCliente.CtaCte, saldo: 70, limiteCredito: 100, ...cambios
  } as Cliente);

  it('imputa el crédito a cuenta habilitada aunque esté bloqueada', () => {
    expect(calcularImputacionNota('C', 40, cliente({ datos: FlagsCliente.CtaCte | FlagsCliente.CtaCteBloqueada })))
      .toEqual({ cuentaCorrienteCentavos: 4000, efectivoCentavos: 0 });
  });
  it('distribuye débito según el límite y registra el excedente en efectivo', () => {
    expect(calcularImputacionNota('D', 40, cliente()))
      .toEqual({ cuentaCorrienteCentavos: 3000, efectivoCentavos: 1000 });
  });
  it('imputa a efectivo sin cuenta o cuando el débito está bloqueado', () => {
    expect(calcularImputacionNota('C', 10)).toEqual({ cuentaCorrienteCentavos: 0, efectivoCentavos: 1000 });
    expect(calcularImputacionNota('D', 10, cliente({ datos: FlagsCliente.CtaCte | FlagsCliente.CtaCteBloqueada })))
      .toEqual({ cuentaCorrienteCentavos: 0, efectivoCentavos: 1000 });
  });
  it('considera el saldo a favor y el límite cero como ilimitado', () => {
    expect(calcularImputacionNota('D', 40, cliente({ saldo: -20, limiteCredito: 10 })).efectivoCentavos).toBe(1000);
    expect(calcularImputacionNota('D', 40, cliente({ limiteCredito: 0 })).cuentaCorrienteCentavos).toBe(4000);
  });
  it('rechaza importes y límites inválidos', () => {
    expect(() => calcularImputacionNota('D', NaN, cliente())).toThrow();
    expect(() => calcularImputacionNota('D', 10, cliente({ limiteCredito: -1 }))).toThrow();
  });
});
