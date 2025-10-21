// Producto

import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '@dbSync/sync.interface'

// Modelo
export interface Producto extends SyncItem {

  // Generales
  id: string;           // Identificador único (Firestore ID, UUID, etc.)
  nombre: string;       // Título o nombre del producto
  descripcion: string;  // Descripción detallada
  sku: string;          // Stock Keeping Unit (unidad de control de existencias)
  ean: string;          // Código de barras EAN
  categoria?: string;   // Campo opcional
  subcategoria?: string; // Campo opcional
  etiquetas?: string[]; // Campo opcional
  tipo: 'Producto' | 'Servicio' | 'Fabricación Propia' | 'Materia prima'; // Tipo de Producto         //  (ej: "Producto", "Materia prima", "Servicio", "No vendible")
  estado: 'Activo' | 'Inactivo' | 'Descontinuado'; // Estado del producto
  noVenta: boolean  // Articulo no la la venta
  fechaCreacion: string; // Fecha de creación (ISO 8601)
  fechaModificacion: string; // Fecha de última modificación (ISO 8601)
  usuario: string; // Usuario que creó o modificó el producto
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
    {
      name: 'eanIndex',      
      keypath: 'ean',        
      options: { unique: true } 
    },

    // Sincronizacion
    EsquemaSyncVersion, 
    EsquemaSyncPendiente, 
    EsquemaSyncConflicto, 
    EsquemaSyncBranch    

  ]
}

// Inicializacion
export class Productos implements Producto {

  // Generales
  id: string;           // Identificador único (Firestore ID, UUID, etc.)
  nombre: string;       // Título o nombre del producto
  descripcion: string;  // Descripción detallada
  sku: string;          // Stock Keeping Unit (unidad de control de existencias)
  ean: string;          // Código de barras EAN
  categoria?: string;   // Campo opcional
  subcategoria?: string; // Campo opcional
  etiquetas?: string[]; // Campo opcional
  tipo: 'Producto' | 'Servicio' | 'Fabricación Propia' | 'Materia prima'; // Tipo de Producto         //  (ej: "Producto", "Materia prima", "Servicio", "No vendible")
  estado: 'Activo' | 'Inactivo' | 'Descontinuado'; // Estado del producto
  noVenta: boolean  // Articulo no la la venta
  fechaCreacion: string; // Fecha de creación (ISO 8601)
  fechaModificacion: string; // Fecha de última modificación (ISO 8601)
  usuario: string; // Usuario que creó o modificó el producto

  //Sincronizacion
  createdAt!: '';
  updatedAt!: '';
  _localVersion!: 0;
  _deviceId!: '';
  _branchId!: '';
  _pendingSync!: false


  
  constructor(dato?: any) {

    dato = dato || {};

    // Generales
    this.id = dato.id || '';
    this.nombre = dato.nombre || '';
    this.descripcion = dato.descripcion || '';
    this.sku = dato.sku || '';
    this.ean = dato.ean || '';
    this.categoria = dato.categoria || '';
    this.subcategoria = dato.subcategoria || '';
    this.etiquetas = dato.etiquetas || [];
    this.tipo = dato.tipo || 'Producto';
    this.estado = dato.estado || 'Activo';
    this.noVenta = dato.noVenta || false;
    this.fechaCreacion = dato.fechaCreacion || new Date().toISOString();
    this.fechaModificacion = dato.fechaModificacion || new Date().toISOString();
    this.usuario = dato.usuario || '';

    // Sincronizacion
    this.createdAt = dato.createdAt || '';
    this.updatedAt = dato.updatedAt || '';
    this._localVersion = dato._localVersion || 0;
    this._deviceId = dato._deviceId || '';
    this._branchId = dato._branchId || '';
    this._pendingSync = dato._pendingSync || false;

  }

}


