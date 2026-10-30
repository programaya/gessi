import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '../sync/sync.interface';

export interface CtaCte extends SyncItem {
  id: string;
  clienteId: string;
  fecha: string;
  monto: number;
  medio: string;
  referencia: string;
  observaciones: string;
  anulado?: boolean;
}

export const ctacteEsquema = {
  store: 'ctacte',
  storeConfig: { keyPath: 'id', autoIncrement: false },
  storeSchema: [
    { name: 'clienteIdIndex', keypath: 'clienteId', options: { unique: false } },
    { name: 'fechaIndex', keypath: 'fecha', options: { unique: false } },
    EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch
  ]
};
