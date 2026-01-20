// app/DBase/Modelos/cliente.model.ts
import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '@dbSync/sync.interface'

// Modelo
export interface Cliente extends SyncItem {

  // Generales
  id: string;           // Identificador único (Firestore ID, UUID, etc.)
  codigo: string;       // Código del cliente
  esEmpresa: boolean;   // Indica si es empresa o persona
  nombres: string;      // Nombres (para personas)
  apellido: string;     // Apellido (para personas)
  empresa: string;      // Nombre de la empresa
  nombre: string;       // Nombre completo o razón social
  iva: string;          // Condición frente al IVA
  cuit: string;         // CUIT/CUIL
  email: string;        // Correo electrónico
  domicilio: string;    // Dirección
  ciudad: string;       // Ciudad
  provincia: string;    // Provincia
  codPostal: string;    // Código postal
  tel: string;          // Teléfono
  noIngBruto: string;   // Número de inscripción en ingresos brutos
  datos: number;        // Campo para flags de configuración
  categoria?: string;   // Campo opcional
  subcategoria?: string; // Campo opcional
  categoriaDatos: number;
  etiquetas?: string[]; // Campo opcional
  tipo: 'consumidor-final' | 'minorista' | 'mayorista' | 'empresa'; // Tipo de Cliente  
  fechaCreacion: string; // Fecha de creación (ISO 8601)
  fechaModificacion: string; // Fecha de última modificación (ISO 8601)
  usuario: string; // Usuario que creó o modificó el cliente

  // Crédito y Condición de Pago
  limiteCredito: number;  // Límite de crédito
  diasCredito: number;    // Días de crédito
  condicionPago: 'contado' | 'credito' | 'otro'; // Condición de pago
  descuento: number;      // Descuento por defecto

  // Estado
  activo: boolean;        // Indica si el cliente está activo

}

// Esquema
export let clienteEsquema = {

  store: 'clientes', // tabla

  storeConfig: {
    keyPath: 'id',
    autoIncrement: false
  },

  storeSchema: [
    {
      name: 'codigoIndex',
      keypath: 'codigo',
      options: { unique: true }
    },
    {
      name: 'cuitIndex',
      keypath: 'cuit',
      options: { unique: false }
    },
    {
      name: 'emailIndex',
      keypath: 'email',
      options: { unique: false }
    },
    {
      name: 'nombreIndex',
      keypath: 'nombre',
      options: { unique: false }
    },

    // Sincronización
    EsquemaSyncVersion,
    EsquemaSyncPendiente,
    EsquemaSyncConflicto,
    EsquemaSyncBranch

  ]
}

// Inicialización
export class Clientes implements Cliente {

  // Generales
  id: string;
  codigo: string;
  esEmpresa: boolean;
  nombres: string;
  apellido: string;
  empresa: string;
  nombre: string;
  iva: string;
  cuit: string;
  email: string;
  domicilio: string;
  ciudad: string;
  provincia: string;
  codPostal: string;
  tel: string;
  noIngBruto: string;
  datos: number;
  categoria?: string;
  subcategoria?: string;
  categoriaDatos: number;
  etiquetas?: string[];
  tipo: 'consumidor-final' | 'minorista' | 'mayorista' | 'empresa';
  tipoDatos: number;
  fechaCreacion: string;
  fechaModificacion: string;
  usuario: string;

  // Crédito y Condición de Pago
  limiteCredito: number;
  diasCredito: number;
  condicionPago: 'contado' | 'credito' | 'otro';
  descuento: number;

  // Estado
  activo: boolean;

  // Sincronización
  createdAt!: '';
  updatedAt!: '';
  _localVersion!: 0;
  _deviceId!: '';
  _branchId!: '';
  _pendingSync!: false;

  constructor(dato?: any) {

    dato = dato || {};

    // Generales
    this.id = dato.id || '';
    this.codigo = dato.codigo || '';
    this.esEmpresa = dato.esEmpresa !== undefined ? dato.esEmpresa : false;
    this.nombres = dato.nombres || '';
    this.apellido = dato.apellido || '';
    this.empresa = dato.empresa || '';
    this.nombre = dato.nombre || '';
    this.iva = dato.iva || 'CF';
    this.cuit = dato.cuit || '';
    this.email = dato.email || '';
    this.domicilio = dato.domicilio || '';
    this.ciudad = dato.ciudad || '';
    this.provincia = dato.provincia || '';
    this.codPostal = dato.codPostal || '';
    this.tel = dato.tel || '';
    this.noIngBruto = dato.noIngBruto || '';
    this.datos = dato.datos || 0;
    this.categoria = dato.categoria || '';
    this.subcategoria = dato.subcategoria || '';
    this.categoriaDatos = dato.categoriaDatos || 0;
    this.etiquetas = dato.etiquetas || [];
    this.tipo = dato.tipo || 'consumidor-final';
    this.tipoDatos = dato.tipoDato || 0;

    this.fechaCreacion = dato.fechaCreacion || new Date().toISOString();
    this.fechaModificacion = dato.fechaModificacion || new Date().toISOString();
    this.usuario = dato.usuario || '';

    // Crédito y Condición de Pago
    this.limiteCredito = dato.limiteCredito || 0;
    this.diasCredito = dato.diasCredito || 0;
    this.condicionPago = dato.condicionPago || 'contado';
    this.descuento = dato.descuento || 0;

    // Estado
    this.activo = dato.activo !== undefined ? dato.activo : true;

    // Sincronización
    this.createdAt = dato.createdAt || '';
    this.updatedAt = dato.updatedAt || '';
    this._localVersion = dato._localVersion || 0;
    this._deviceId = dato._deviceId || '';
    this._branchId = dato._branchId || '';
    this._pendingSync = dato._pendingSync || false;

  }

}