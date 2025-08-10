// === INTERFACES ===

/** 
 * Credenciales necesarias para autenticarse con los servicios web de ARCA.
 */
export interface ArcaCredentials {
  
    certUrl: string;// URL del certificado público (.crt) 
    keyUrl: string; // URL de la clave privada (.key)
    cuit: number;  // CUIT del contribuyente emisor 
    puntoVenta: number; // Punto de venta habilitado para facturación
    pathCuenta: string;
}

/**
 * Representa un Ticket de Acceso (TA) obtenido del servicio de autenticación de AFIP (WSAA).
 */
export interface TicketAcceso {
    token: string;  // Token de acceso
    sign: string; // Firma del ticket
    expirationTime: Date; // Fecha y hora de expiración del ticket
}

/**
 * Representa los datos de una factura electrónica a emitir.
 */
export interface FacturaElectronica {
    
    tipoComprobante: number; //Código del tipo de comprobante (ver ARCA_TIPOS_COMPROBANTE)
    puntoVenta: number; //Punto de venta
    concepto: number; //Código del concepto (ver ARCA_CONCEPTOS)
    tipoDocumento: number; // Código del tipo de documento del receptor (ver ARCA_TIPOS_DOCUMENTO)
    nroDocumento: number; // Número de documento del receptor
    cbteDesde: number; //Número del primer comprobante del lote
    cbteHasta: number; //Número del último comprobante del lote
    impTotal: number; //Importe total del comprobante
    impTotConc: number; //Importe total de conceptos no gravados
    impNeto: number; //Importe neto no gravado
    impOpEx: number; // Importe exento
    impIVA: number; //Importe total de IVA
    impTrib: number; //Importe total de tributos
    fechaServicioDesde?: string; //Fecha de inicio del servicio (opcional, formato AAAAMMDD)
    fechaServicioHasta?: string; //Fecha de fin del servicio (opcional, formato AAAAMMDD)
    fechaVtoPago?: string; //Fecha de vencimiento de pago (opcional, formato AAAAMMDD)
    monId: string; //Código de moneda (ver ARCA_MONEDAS)
    monCotiz: number; // Cotización en pesos argentinos de la moneda usada
    importeGravado?: number;     // Si no se pasa, se asume igual a importeTotal
    importeNoGravado?: number;   // Default: 0
    importeIva?: number;         // Si no se pasa, se calcula

      fechaComprobante?: Date;     // Default: hoy
    importeTotal: number;
     periodoFacturadoDesde?: Date;
  periodoFacturadoHasta?: Date;
    moneda: string
    cotizacion?: number;
    
    /** Comprobantes asociados (notas de débito/crédito) */
    cbtesAsoc?: Array<{
        tipo: number; // Tipo de comprobante asociado
        ptoVta: number; // Punto de venta del comprobante asociado
        nro: number; // Número del comprobante asociado
    }>;

    /** Otros tributos aplicables */

    tributos?: Array<{
        id: number; // Código del tributo (ver getTiposTributo)
        desc: string; //Descripción del tributo 
        baseImp: number; //Base imponible para el cálculo del tributo
        alic: number; //Alícuota del tributo
        importe: number; // Importe del tributo
    }>;
    
    /** Detalle de alícuotas de IVA aplicadas */
    iva?: Array<{
        id: number; // Código de alícuota de IVA (ver ARCA_ALICUOTAS_IVA)
        baseImp: number; // Base imponible para el cálculo del IVA
        importe: number; // Importe del IVA
    }>;
}

/**
 * Representa la respuesta estandarizada de los métodos del cliente.
 */
export interface ArcaResponse {
    cae: string; // CAE otorgado por AFIP
    caeFechaVencimiento?: Date; // Fecha de vencimiento del CAE
    numero?: number; // Número de comprobante asignado por AFIP
    puntoVenta?: number; // Punto de venta del comprobante
    tipoComprobante?: number; // Tipo de comprobante
    message?: string; // Mensaje adicional sobre el resultado
    success: boolean; // Indica si la operación fue exitosa
    data?: any; // Datos de la respuesta si fue exitosa
    error?: string; //Mensaje de error si la operación falló
}
