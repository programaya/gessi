// Factura
import { SyncItem, EsquemaSyncVersion, EsquemaSyncPendiente, EsquemaSyncConflicto, EsquemaSyncBranch } from '@dbSync/sync.interface'

// Modelo
export interface Factura extends SyncItem {

    // === Datos generales ===
    id:               string        // Identificador único (ej: "FAC-1001")
    puntoVen:         number        // Punto de venta
    numero:           number        // Número de factura
    fecha:            Date          // Fecha de emisión
    tipo:             string        // Fac A, B, Nota de credito A B, etc.
    cuit:             string        // cuit del cliente   
    nombre: string

    observaciones:    string        // Texto opcional

    // === Cliente ===
    cliente: {
      id:               string      // ID del cliente (ej: "CLI-001")
      esEmpresa: boolean
      nombres: string
      apellido: string
      empresa: string 
      tipo: string
      doc:             string
      email:            string
      telefono:         string
      direccion: {
        calle:            string
        ciudad:           string
        provincia: string
        pais:             string
        codPostal:     string
      },
      noIngBruto: string
    },

    // === Items (array de productos/servicios) ===
    items: [
      {
        id:                 string    // ID del producto
        codSKU: string    // código interno o SKU
        barra: string
        descripcion: string
        cantidad: number
        unitario: number
        iva: number
        descuento:          number    // descuento por ítem
        impInt:           number    // impuesto Interno aplicado al ítem
        total:              number     // subtotal del ítem (cantidad * precio - descuento + impuesto)
        unidad: string
        neto: number
        servicio: boolean
      }
    ],

    // === Totales ===
    totales: {
      total: number
      netoIVA: []
      netoIBr: []
      iva: []
      impInt: number
      percNac: number
      percIVA: number
      percIBr: number
      percMuni: number
      descuento: number
      textDescuento: string    
    },

//     <ar:CbtesAsoc>
// <ar:CbteAsoc>
// <ar:Tipo>short</ar:Tipo>
// <ar:PtoVta>int</ar:PtoVta>
// <ar:Nro>Long</ar:Nro>
// <ar:Cuit>String</ar:Cuit>
// <ar:CbteFch>String</ar:CbteFch>
// </ar:CbteAsoc>
// </ar:CbtesAsoc>

// <ar:Tributos>
// <ar:Tributo>
// <ar:Id>short</ar:Id>
// <ar:Desc>string</ar:Desc>
// <ar:BaseImp>double</ar:BaseImp>
// <ar:Alic>double</ar:Alic>
// <ar:Importe>double</ar:Importe>
// </ar:Tributo>
// </ar:Tributos>
// <ar:Iva>
// <ar:AlicIva>
// <ar:Id>short</ar:Id>
// <ar:BaseImp>double</ar:BaseImp>
// <ar:Importe>double</ar:Importe>
// </ar:AlicIva>
// </ar:Iva>

// <ar:FchServDesde>string</ar:FchServDesde>
// <ar:FchServHasta>string</ar:FchServHasta>
// <ar:FchVtoPago>string</ar:FchVtoPago>
// <ar:MonId>string</ar:MonId>
// <ar:MonCotiz>double</ar:MonCotiz>

    // === Metadatos ===
    estado:             String,      // "borrador", "emitida", "anulada", "pagada"
    creadoEn:           Date,        // fecha de creación en el sistema
    usuarioId:          String       // quién registró la factura
    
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
      options: { unique: true } 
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

    // Sincronizacion
    EsquemaSyncVersion, 
    EsquemaSyncPendiente, 
    EsquemaSyncConflicto, 
    EsquemaSyncBranch    

  ]
}