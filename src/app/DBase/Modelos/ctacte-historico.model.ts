/** Base del histórico de cuenta corriente. Importes enteros en centavos de la
 * misma unidad monetaria que Cliente.saldo. No modifica el modelo legado CtaCte.
 * Los contratos no implementan registro, imputación ni actualización de saldos.
 */
import { DBConfig } from 'ngx-indexed-db';
import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '../sync/sync.interface';

/** Estado financiero de una factura; no expresa su estado fiscal ni su vencimiento. */
export type CtaCteEstadoFactura = 'adeudada' | 'pago_parcial' | 'saldada';

/** Datos auditables compartidos. origenId identifica la factura o el cobro original;
 * la combinación tipo/origenId es única para impedir registrar dos veces el origen.
 * No duplicar datos personales ni guardar comprobantes completos en este registro.
 */
interface CtaCteMovimientoBase extends SyncItem {
    id: string;
    clienteId: string;
    fecha: string; // ISO 8601 con hora y zona.
    operarioId: string;
    concepto: string;
    origenId: string;
    debeCentavos: number;
    haberCentavos: number;
    saldoAnteriorCentavos: number;
    saldoPosteriorCentavos: number;
}

/** Compra total y pago inmediato: su diferencia incrementa saldo. El pendiente
 * comienza en debe - haber y disminuye mediante imputaciones posteriores.
 * estado debe corresponder exactamente al pendiente; no se edita por separado.
 */
export interface CtaCteMovimientoFactura extends CtaCteMovimientoBase {
    tipo: 'factura';
    estado: CtaCteEstadoFactura;
    pendienteCentavos: number;
    pagosInmediatos: Array<{ tipo: string; montoCentavos: number }>;
}

/** Cobro de deuda anterior; haber registra el importe recibido. Imputarlo después
 * a una factura no vuelve a reducir el saldo del cliente.
 */
export interface CtaCteMovimientoCobro extends CtaCteMovimientoBase {
    tipo: 'cobro';
    medio: string;
    referencia: string;
}

export type CtaCteMovimientoHistorico = CtaCteMovimientoFactura | CtaCteMovimientoCobro;

/** Vincula un cobro del histórico con una factura del mismo cliente. Una fila
 * por pareja; permite repartir un cobro entre facturas o varios cobros en una.
 * No elige facturas automáticamente: la política de asignación sigue pendiente.
 */
export interface CtaCteImputacion extends SyncItem {
    id: string;
    clienteId: string;
    cobroMovimientoId: string;
    facturaMovimientoId: string;
    montoCentavos: number;
    fecha: string;
    operarioId: string;
}

/** Deriva el estado sin tolerancias flotantes. Acepta solo enteros seguros y
 * pendientes dentro del total; rechaza datos corruptos en lugar de saldarlos.
 */
export function estadoFacturaCtaCte(totalCentavos: number, pendienteCentavos: number): CtaCteEstadoFactura {
    if (!Number.isSafeInteger(totalCentavos) || totalCentavos <= 0 ||
        !Number.isSafeInteger(pendienteCentavos) || pendienteCentavos < 0 || pendienteCentavos > totalCentavos) {
        throw new Error('Total o pendiente inválido para el estado de factura.');
    }
    if (pendienteCentavos === 0) return 'saldada';
    return pendienteCentavos === totalCentavos ? 'adeudada' : 'pago_parcial';
}

const indicesSync = [EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch];
type Esquema = DBConfig['objectStoresMeta'][number];

/** Tablas nuevas e independientes de ctacte. Los índices únicos rechazan orígenes
 * duplicados y asignaciones duplicadas; no sustituyen validaciones transaccionales.
 */
export const ctacteHistoricoEsquemas: Esquema[] = [
    {
        store: 'ctacte_movimientos',
        storeConfig: { keyPath: 'id', autoIncrement: false },
        storeSchema: [
            { name: 'clienteIdIndex', keypath: 'clienteId', options: { unique: false } },
            { name: 'clienteFechaIndex', keypath: ['clienteId', 'fecha'], options: { unique: false } },
            { name: 'clienteEstadoIndex', keypath: ['clienteId', 'estado'], options: { unique: false } },
            { name: 'origenIndex', keypath: ['tipo', 'origenId'], options: { unique: true } },
            ...indicesSync
        ]
    },
    {
        store: 'ctacte_imputaciones',
        storeConfig: { keyPath: 'id', autoIncrement: false },
        storeSchema: [
            { name: 'clienteIdIndex', keypath: 'clienteId', options: { unique: false } },
            { name: 'cobroIndex', keypath: 'cobroMovimientoId', options: { unique: false } },
            { name: 'facturaIndex', keypath: 'facturaMovimientoId', options: { unique: false } },
            { name: 'cobroFacturaIndex', keypath: ['cobroMovimientoId', 'facturaMovimientoId'], options: { unique: true } },
            ...indicesSync
        ]
    }
];
