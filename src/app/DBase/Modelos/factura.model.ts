/** Modelo de comprobantes y esquema de su almacén local IndexedDB. */
import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '@dbSync/sync.interface'

/** Referencia fiscal conservada junto al comprobante que la utiliza. */
export interface ComprobanteAsociado {
  /** Identificador del comprobante en Gessi, si está disponible localmente. */
  facturaId?: string;
  docCod: number;
  puntoVenta: number;
  numero: number;
  cuitEmisor?: string;
  /** Fecha fiscal AAAAMMDD cuando corresponda informarla. */
  fecha?: string;
}

// Modelo
export interface Factura extends SyncItem {

  // === Datos generales ===
  id: string              // Identificador único (ej: "FAC-1001")
  puntoVenta: number      // Punto de venta
  numero: number          // Número de factura
  fecha: Date             // Fecha de emisión
  docTipo: string         // Fac A, B, Nota de credito A B, etc.
  docCod: number          // Codigo documento ARCA
  observaciones: string   // Texto opcional
  /** Opcional para conservar compatibilidad con comprobantes anteriores. */
  comprobantesAsociados?: ComprobanteAsociado[];
  /** Período local de la nota por productos, en fechas civiles AAAA-MM-DD. */
  periodoAsociado?: { desde: string; hasta: string };

  // === Cliente ===
  cliente: {
    id: string      // ID del cliente (ej: "CLI-001")
    nombres: string
    apellido: string
    empresa: string
    nombre: string          // Nombre del cliente
    cuit: string          // cuit del cliente
    ivaCod: number       // Codigo CUIT o DNI de ARCA
    ivaDesc: string
    email: string
    telefono: string
    direccion: {
      domicilio: string
      ciudad: string
      provincia: string
      pais: string
      codPostal: string
    },
    noIngBruto: string
  },

  // === Items (array de productos/servicios) ===
  items: Array<
    {
      id: string    // ID del producto
      codSKU: string    // código interno o SKU
      descripcion: string
      cantidad: number
      unitario: number
      ivaCod: number   // código de IVA según ARCA (ej: 5, 21, 10.5, 0)
      ivaPor: number   // alícuota de IVA aplicada al ítem (ej: 21, 10.5, 0)
      ivaImp: number   // monto de IVA aplicado al ítem
      descuento: number    // descuento por ítem
      impInt: number    // impuesto Interno aplicado al ítem
      total: number     // subtotal del ítem (cantidad * precio - descuento + impuesto)
      unidad: string
      neto: number
      servicio: boolean
      esBalanza: boolean
      datos: number
    }
  >,

  // === Totales ===
  totales: {
    total: number
    netoIVA: number[]  // Array de números
    netoIBr: number[]  // Array de números
    iva: number[]      // Array de números
    impInt: number
    percNac: number
    percIVA: number
    percIBr: number
    percMuni: number
    descuento: number
    textDescuento: string
  },

  // CAE
  cae: string,
  caeFechaVencimiento: string

  // === Metadatos ===
  qr: Uint8Array,       // qr
  estado: String,      // "borrador", "emitida", "anulada", "pagada"
  creadoEn: Date,        // fecha de creación en el sistema
  usuarioId: String,       // quién registró la factura

  // Pagos
  idCaja: string, // ID de la caja donde se registró el pago
  pagos: Array<
    {
      tipo: string; // Ejemplo: 'efectivo', 'tarjeta', etc.
      descripcion: string; // Ejemplo: 'efectivo', 'tarjeta', etc.
      monto: number;
    }
  >
}

//Esquema
export let facturaEsquema = {

  store: 'factura', // tabla

  storeConfig: {
    keyPath: 'id',
    autoIncrement: false
  },

  storeSchema: [
    {
      name: 'numeroIndex',
      keypath: 'numero',
      options: { unique: false }
    },
    {
      name: 'nombreIndex',
      keypath: 'nombre',
      options: { unique: false }
    },
    {
      name: 'cuitIndex',
      keypath: 'cuit',
      options: { unique: false }
    },
    {
      name: 'fechaIndex',
      keypath: 'fecha',
      options: { unique: false }
    },
    {
      name: 'cajaIndex',
      keypath: 'idCaja',
      options: { unique: false }
    },

    // Sincronizacion
    EsquemaSyncVersion,
    EsquemaSyncPendiente,
    EsquemaSyncConflicto,
    EsquemaSyncBranch

  ]
}


// Cliente en Factura
export interface ClienteFactura {

  id: string      // ID del cliente (ej: "CLI-001")
  nombres: string
  apellido: string
  empresa: string
  nombre: string
  cuit: string
  iva: number
  ivaDesc: string
  email: string
  telefono: string

  // Direccion
  domicilio: string
  ciudad: string
  provincia: string
  pais: string
  codPostal: string

  noIngBruto: string
}



