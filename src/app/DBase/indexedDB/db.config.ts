import { DBConfig } from 'ngx-indexed-db';
import { environment } from '@envs/environment';
import { Migracion } from './db-migracion';

// Esquemas
import { productoEsquema } from '@dbTabla/producto.model'
import { clienteEsquema } from '@dbTabla/clientes.model'
import { facturaEsquema } from '@dbTabla/factura.model'
import { cajaEsquema } from '@dbTabla/caja.model'

// Extendemos DBConfig para que acepte la propiedad requerida por ngx-indexed-db
export const DB_CONFIG: DBConfig & { migrationFactory?: Function } = {
  name: environment.DBNombre,
  version: 4,
  objectStoresMeta: [
    // Esquemas
    productoEsquema,
    clienteEsquema,
    facturaEsquema,
    cajaEsquema,
  ],
  migrationFactory: Migracion
};
