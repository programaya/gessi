// Producto

import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '@dbSync/sync.interface'

// Modelo
export interface Producto extends SyncItem {
  id: string;           // Identificador único (Firestore ID, UUID, etc.)
  nombre: string;       // Título o nombre del producto
  descripcion: string;  // Descripción detallada
  sku: string;          // Stock Keeping Unit (unidad de control de existencias)
  precio: number;
  categoria?: string;   // Campo opcional
  imagenUrl?: string;   // Campo opcional
}

//Esquema
export let productoEsquema = {

  store: 'productos', // tabla

  storeConfig: {
    keyPath: 'id',          
    autoIncrement: false    
  },

  storeSchema: [
    {
      name: 'skuIndex',         
      keypath: 'sku',           
      options: { unique: true } 
    },
    {
      name: 'nombreIndex',      
      keypath: 'nombre',        
      options: { unique: false } 
    },

    // Sincronizacion
    EsquemaSyncVersion, 
    EsquemaSyncPendiente, 
    EsquemaSyncConflicto, 
    EsquemaSyncBranch    

  ]
}

// Inicializacion
export class ProductoIni implements Producto {
    id!: "";         
    nombre!: "";
    descripcion!: "";
    sku!: "";         
    precio!: 0;
    categoria!: "";
    imagenUrl!: ""

    //Sincronizacion
    createdAt!: '';
    updatedAt!: '';
    _localVersion!: 0;
    _deviceId!: '';
    _branchId!: '';
    _pendingSync!: false
}


// en el componente usarlo como
// producto: Producto = new ProductoIni();

