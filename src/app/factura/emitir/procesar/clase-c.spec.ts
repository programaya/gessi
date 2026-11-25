/** Verifica los códigos y el contrato de importes de los comprobantes C. */
import { codigoComprobanteMonotributo, importesClaseC } from './clase-c';

describe('Comprobantes C de monotributo', () => {
  it('identifica facturas y ambas notas independientemente del receptor', () => {
    expect(codigoComprobanteMonotributo('F')).toBe(11);
    expect(codigoComprobanteMonotributo('D')).toBe(12);
    expect(codigoComprobanteMonotributo('C')).toBe(13);
    expect(() => codigoComprobanteMonotributo('X')).toThrow();
  });

  it('envía el total como subtotal sin IVA ni alícuotas', () => {
    expect(importesClaseC(121.35)).toEqual({ impNeto: 121.35, impIVA: 0, iva: [] });
    expect(() => importesClaseC(NaN)).toThrow();
    expect(() => importesClaseC(-1)).toThrow();
  });
});
