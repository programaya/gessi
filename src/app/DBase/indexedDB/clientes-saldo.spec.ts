/** GESSI-DEV-001: contrato de migración gradual de saldo al abrir Clientes.
 * Verifica ausencia, idempotencia y conservación exacta de importes y metadatos.
 */
import { Clientes } from '@dbTabla/clientes.model';
import { inicializarSaldoAusente } from './clientes.service';

describe('Migración gradual de saldo de Clientes', () => {
    it('crea saldo cero solo si falta y no modifica el objeto recibido', () => {
        const cliente = new Clientes({ datos: 128, nota: 'conservar' });
        delete (cliente as Partial<Clientes>).saldo;
        const migrado = inicializarSaldoAusente(cliente);
        expect(migrado.saldo).toBe(0);
        expect(migrado.datos).toBe(128);
        expect(migrado.nota).toBe('conservar');
        expect(cliente.saldo).toBeUndefined();
        expect(inicializarSaldoAusente(migrado)).toBe(migrado);
    });

    it('conserva exactamente saldos cero, deudores y a favor, sin redondearlos', () => {
        for (const saldo of [0, 123.45, -123.45, 0.004]) {
            const cliente = new Clientes();
            cliente.saldo = saldo;
            expect(inicializarSaldoAusente(cliente)).toBe(cliente);
            expect(cliente.saldo).toBe(saldo);
        }
    });

    it('no sustituye valores presentes inválidos por cero', () => {
        for (const saldo of [null, NaN, Infinity, '12']) {
            const cliente = new Clientes();
            Object.assign(cliente, { saldo });
            expect(() => inicializarSaldoAusente(cliente)).toThrow();
        }
    });
});
