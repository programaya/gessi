import { DBConfig } from 'ngx-indexed-db';
import { environment } from '@envs/environment';

// Esquemas
import { productoEsquema } from '@dbTabla/producto.model'

export const DB_CONFIG: DBConfig = {
  name: environment.DBNombre,
  version: 2,
  objectStoresMeta: [

    // Esquemas
    productoEsquema,
  ],
};