/** GESSI-DEV-001: Modelo persistido de Clientes.
 * saldo es contable: NO modificar desde formularios generales.
 * datos almacena flags independientes de activo.
 * No se altera el esquema IndexedDB: saldo no requiere índice.
 */
// app/DBase/Modelos/cliente.model.ts
import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '@dbSync/sync.interface'

// Modelo
export interface Cliente extends SyncItem {

  // Generales
  id: string;           // Identificador único (Firestore ID, UUID, etc.)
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
  pais: string;         // País
  tel: string;          // Teléfono
  noIngBruto: string;   // Número de inscripción en ingresos brutos
  datos: number;        // Campo para flags de Datos adicionales
  categoria?: 'Consumidor Final' | 'Minorista' | 'Mayorista' | 'Distribuidor';   // Campo opcional
  etiquetas?: string[]; // Campo opcional
  fechaCreacion: string; // Fecha de creación (ISO 8601)
  fechaModificacion: string; // Fecha de última modificación (ISO 8601)
  usuario: string; // Usuario que creó o modificó el cliente
  nota: string;       // Nota adicional

  // Crédito y Condición de Pago
  limiteCredito: number;  // Límite de crédito
  diasCredito: number;    // Días de crédito
  condicionPago: 'contado' | 'credito' | 'otro'; // Condición de pago
  descuento: number;      // Descuento por defecto
  saldo: number;         // Saldo actual del cliente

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
      name: 'cuitIndex',
      keypath: 'cuit',
      options: { unique: true }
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
  pais: string;
  codPostal: string;
  tel: string;
  noIngBruto: string;
  datos: number;
  categoria?: 'Consumidor Final' | 'Minorista' | 'Mayorista' | 'Distribuidor';
  etiquetas?: string[];
  fechaCreacion: string;
  fechaModificacion: string;
  usuario: string;
  nota: string;

  // Crédito y Condición de Pago
  limiteCredito: number;
  diasCredito: number;
  condicionPago: 'contado' | 'credito' | 'otro';
  descuento: number;
  saldo: number; // Saldo persistido: solo movimientos de cuenta corriente lo modifican.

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
    this.pais = dato.pais || 'Argentina';
    this.codPostal = dato.codPostal || '';
    this.tel = dato.tel || '';
    this.noIngBruto = dato.noIngBruto || '';
    this.datos = dato.datos || 0;
    this.categoria = dato.categoria || '';
    this.etiquetas = dato.etiquetas || [];
    this.nota = dato.nota || '';

    this.fechaCreacion = dato.fechaCreacion || new Date().toISOString();
    this.fechaModificacion = dato.fechaModificacion || new Date().toISOString();
    this.usuario = dato.usuario || '';

    // Crédito y Condición de Pago
    this.limiteCredito = dato.limiteCredito || 0;
    this.diasCredito = dato.diasCredito || 0;
    this.condicionPago = dato.condicionPago || 'contado';
    this.descuento = dato.descuento || 0;
    // Compatibilidad con clientes anteriores a la incorporación del saldo.
    this.saldo = Number.isFinite(Number(dato.saldo)) ? Math.round(Number(dato.saldo) * 100) / 100 : 0;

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
