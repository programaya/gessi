/** GESSI-DEV-001 — flags del campo Cliente.datos.
 * Verificar en datos históricos antes de activar en producción.
 */
import { FlagsUtils } from './flags.utils';
export const FlagsCliente = {
  CtaCte: 1 << 0, // 1
  CtaCteBloqueada: 1 << 1, // 2
} as const;
export class ClienteFlagsUtils {
  /** Determina si puede comprar a cuenta corriente (sin validar límite de crédito). */
  static puedeComprar(datos: number): boolean {
    return FlagsUtils.tiene(datos, FlagsCliente.CtaCte) && !FlagsUtils.tiene(datos, FlagsCliente.CtaCteBloqueada);
  }
  /** Deshabilita cuenta corriente únicamente cuando el saldo es cero. */
  static deshabilitar(datos: number, saldo: number): number {
    if (!Number.isFinite(saldo) || saldo !== 0) {
      console.warn('[GESSI][CTACTE] No se deshabilita: saldo distinto de cero');
      throw new Error('Para deshabilitar la cuenta corriente, el saldo debe ser cero.');
    }
    return FlagsUtils.desactivar(datos, FlagsCliente.CtaCte | FlagsCliente.CtaCteBloqueada);
  }
}
