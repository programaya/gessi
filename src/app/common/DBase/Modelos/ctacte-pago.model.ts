import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '../sync/sync.interface';

export interface CtaCtePago extends SyncItem {
  id: string;
  clienteId: string;
  fecha: string;
  monto: number;
  medio: string;
  referencia: string;
  observaciones: string;
  anulado?: boolean;
}

export const ctactePagoEsquema = {
  store: 'ctacte_pagos',
  storeConfig: { keyPath: 'id', autoIncrement: false },
  storeSchema: [
    { name: 'clienteIdIndex', keypath: 'clienteId', options: { unique: false } },
    { name: 'fechaIndex', keypath: 'fecha', options: { unique: false } },
    EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch
  ]
};
