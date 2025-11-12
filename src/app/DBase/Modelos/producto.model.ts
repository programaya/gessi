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
  datos: number
  categoria?: string;   // Campo opcional
  subcategoria?: string; // Campo opcional
  categoriaDatos: number
  etiquetas?: string[]; // Campo opcional
  tipo: 'producto' | 'servicio' | 'fabricado' | 'insumo'; // Tipo de Producto  
  fechaCreacion: string; // Fecha de creación (ISO 8601)
  fechaModificacion: string; // Fecha de última modificación (ISO 8601)
  usuario: string; // Usuario que creó o modificó el producto

  // Precios
  precioPublico:   number
  margenPublico:   number
  descuentoMaximo: number
  precioxMayor:    number
  margenxMayor:    number
  minimoxMayor:    number
  costoProducto:   number
  costoAdicional:  number
  costoTotal:      number
  costoPromedio:   number

  // Existencia
  stock:      number
  stkMinimo:  number
  stkMaximo:  number
  unidCompra: string
  unidVenta:  string
  factor:     number
  ubicacion:  string
  peso:       string
  volumen:    string
//  tiempoEntrega: string
//  disponible: 'tienda' | 'onLine'

  //Impuestos
  iva:      number
  ingBr:    number
  impIntI:  number  // Impuesto interno monto fijo
  impIntP:  number  // Impuesto interno porcentaje
  PersIva:  number
  PersIB:   number
  PersGan:  number
  ImpNac:   number
  ImpMun:   number
  ImpPrv:   number

  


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
  datos: number
  categoria?: string;   // Campo opcional
  subcategoria?: string; // Campo opcional
  categoriaDatos: number
  etiquetas?: string[]; // Campo opcional
  tipo: 'producto' | 'servicio' | 'fabricado' | 'insumo'; // Tipo de Producto  
  tipoDatos: number 
  fechaCreacion: string; // Fecha de creación (ISO 8601)
  fechaModificacion: string; // Fecha de última modificación (ISO 8601)
  usuario: string; // Usuario que creó o modificó el producto

  // Precios
  precioPublico:   number
  margenPublico:   number
  descuentoMaximo: number
  precioxMayor:    number
  margenxMayor:    number
  minimoxMayor:    number
  costoProducto :  number
  costoAdicional:  number
  costoTotal:      number
  costoPromedio:   number

  // Existencia
  stock:      number
  stkMinimo:  number
  stkMaximo:  number
  unidCompra: string
  unidVenta:  string
  factor:     number
  ubicacion:  string
  peso:       string
  volumen:    string

  //Impuestos
  iva:      number
  ingBr:    number
  impIntI:  number  // Impuesto interno monto fijo
  impIntP:  number  // Impuesto interno porcentaje
  PersIva:  number
  PersIB:   number
  PersGan:  number
  ImpNac:   number
  ImpMun:   number
  ImpPrv:   number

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
    this.datos = dato.datos || 0;
    this.categoria = dato.categoria || '';
    this.subcategoria = dato.subcategoria || '';
    this.categoriaDatos = dato.categoriaDatos || 0;
    this.etiquetas = dato.etiquetas || [];
    this.tipo = dato.tipo || '';
    this.tipoDatos = dato.tipoDato || 0;

    this.fechaCreacion = dato.fechaCreacion || new Date().toISOString();
    this.fechaModificacion = dato.fechaModificacion || new Date().toISOString();
    this.usuario = dato.usuario || '';

    // Precios
    this.precioPublico = dato.precioPublico || 0
    this.margenPublico = dato.margenPublico || 0
    this.descuentoMaximo = dato.descuentoMaximo || 0
    this.precioxMayor = dato.precioxMayor || 0  
    this.margenxMayor = dato.margenxMayor || 0
    this.minimoxMayor = dato.minimoxMayor || 0
    this.costoProducto = dato.costoProducto || 0
    this.costoAdicional = dato.costoAdicional || 0
    this.costoTotal = dato.costoTotal || 0
    this.costoPromedio = dato.costoPromedio || 0

    // Existencia
    this.stock = dato.stock || 0
    this.stkMinimo = dato.stkMinimo || 0
    this.stkMaximo = dato.stkMaximo || 0
    this.unidCompra = dato.unidCompra || 'Unid.'
    this.unidVenta = dato.unidVenta || 'Unid.'
    this.factor = dato.factor || 1
    this.ubicacion = dato.ubicacion || ''
    this.peso = dato.peso || ''
    this.volumen = dato.volumen || ''

    //Impuestos
    this.iva = dato.iva || 5      // por defecto 5 = 21%
    this.ingBr = dato.ingBr || 0
    this.impIntI = dato.impIntI || 0
    this.impIntP = dato.impIntP || 0
    this.PersIva = dato.PercIva || 0
    this.PersIB = dato.PercIB || 0
    this.PersGan = dato.PerGan || 0
    this.ImpNac = dato.ImpNac || 0
    this.ImpMun = dato.ImpMun || 0
    this.ImpPrv = dato.ImpPrv || 0

  

    // Sincronizacion
    this.createdAt = dato.createdAt || '';
    this.updatedAt = dato.updatedAt || '';
    this._localVersion = dato._localVersion || 0;
    this._deviceId = dato._deviceId || '';
    this._branchId = dato._branchId || '';
    this._pendingSync = dato._pendingSync || false;

  }

}


