/** Configura IndexedDB. v5 añade el histórico vacío sin transformar datos existentes. */
import { ctacteHistoricoEsquemas } from '../Modelos/ctacte-historico.model';
import { DBConfig } from 'ngx-indexed-db';
import { environment } from '@envs/environment';
import { Migracion } from './db-migracion';

// Esquemas
import { productoEsquema } from '@dbTabla/producto.model'
import { clienteEsquema } from '@dbTabla/clientes.model'
import { facturaEsquema } from '@dbTabla/factura.model'
import { cajaEsquema } from '@dbTabla/caja.model'
import { ctacteEsquema } from '@base/src/app/DBase/Modelos/ctacte.model'

// Extendemos DBConfig para que acepte la propiedad requerida por ngx-indexed-db
export const DB_CONFIG: DBConfig & { migrationFactory?: Function } = {
  name: environment.DBNombre,
  version: 5,
  objectStoresMeta: [
    // Esquemas
    productoEsquema,
    clienteEsquema,
    facturaEsquema,
    cajaEsquema,
    ctacteEsquema,
    ...ctacteHistoricoEsquemas
  ],
  migrationFactory: Migracion
};
