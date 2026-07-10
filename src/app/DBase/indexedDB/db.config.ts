import { DBConfig } from 'ngx-indexed-db';
import { environment } from '@envs/environment';

// Esquemas
import { productoEsquema } from '@dbTabla/producto.model'
import { clienteEsquema } from '@dbTabla/clientes.model'
import { facturaEsquema } from '@dbTabla/factura.model'



export const DB_CONFIG: DBConfig = {
  name: environment.DBNombre,
  version: 3.1,
  objectStoresMeta: [

    // Esquemas
    productoEsquema,
    clienteEsquema,
    facturaEsquema,
  ],
};