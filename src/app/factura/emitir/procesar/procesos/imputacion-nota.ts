/** Calcula la imputación de notas comerciales sin efectuar escrituras. */
import { Cliente } from '@dbTabla/clientes.model';
import { FlagsCliente } from '@comun/flags/flags-cliente';
import { centavos } from '@dbIx/factura-saldo.service';

/** Distribución expresada en centavos para evitar redondeos en los movimientos. */
export interface ImputacionNota {
  cuentaCorrienteCentavos: number;
  efectivoCentavos: number;
}

/**
 * Determina importes positivos por destino. El signo del movimiento depende del
 * tipo de nota y se aplica al registrar los efectos, no en esta distribución.
 * Una cuenta sin límite utiliza el total; un saldo acreedor amplía el disponible.
 */
export function calcularImputacionNota(tipo: 'C' | 'D', total: number, cliente?: Cliente): ImputacionNota {
  const importe = centavos(total);
  if (importe <= 0) throw new Error('La nota debe tener un importe positivo.');
  if (!cliente) return { cuentaCorrienteCentavos: 0, efectivoCentavos: importe };
  if (!Number.isSafeInteger(cliente.datos) || cliente.datos < 0) throw new Error('Flags de cliente inválidos.');
  const habilitada = (cliente.datos & FlagsCliente.CtaCte) !== 0;
  const bloqueada = (cliente.datos & FlagsCliente.CtaCteBloqueada) !== 0;
  if (!habilitada || (tipo === 'D' && (!cliente.activo || bloqueada))) {
    return { cuentaCorrienteCentavos: 0, efectivoCentavos: importe };
  }
  if (tipo === 'C') return { cuentaCorrienteCentavos: importe, efectivoCentavos: 0 };
  const saldo = centavos(cliente.saldo ?? 0);
  const limite = centavos(cliente.limiteCredito ?? 0);
  if (limite < 0) throw new Error('Límite de crédito inválido.');
  const disponible = limite === 0 ? importe : Math.min(importe, Math.max(0, limite - saldo));
  if (!Number.isSafeInteger(disponible)) throw new Error('Disponible de crédito fuera de rango.');
  return { cuentaCorrienteCentavos: disponible, efectivoCentavos: importe - disponible };
}
