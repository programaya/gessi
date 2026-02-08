// functions/src/factura/models/factura.model.ts

/**
 * Credenciales necesarias para autenticarse con los servicios web de AFIP.
 */
export interface ArcaCredentials {
    certUrl: string; // URL del certificado público (.crt)
    keyUrl: string; // URL de la clave privada (.key)
    cuit: string; // CUIT del contribuyente emisor (ej: "20123456789")
    puntoVenta: number; // Punto de venta habilitado para facturación
    pathCuenta: string; // Ruta en Firestore para esta cuenta
}

/**
 * Datos de una factura electrónica a emitir.
 */
export interface FacturaElectronica {
    tipoComprobante: number; // Código del tipo de comprobante
    puntoVenta: number; // Punto de venta
    concepto: number; // Código del concepto (1=Producto, 2=Servicio, 3=Ambos)
    tipoDocumento: number; // Código del tipo de documento del receptor
    nroDocumento: string | number; // Número de documento del receptor (STRING para evitar truncamiento)
    cbteDesde: number; // Número del primer comprobante del lote
    cbteHasta: number; // Número del último comprobante del lote
    cbteFecha: string; // Fecha del comprobante (AAAAMMDD)
    impTotal: number; // Importe total del comprobante
    impTotConc: number; // Importe total de conceptos no gravados
    impNeto: number; // Importe neto no gravado
    impOpEx: number; // Importe exento
    impTrib: number; // Importe total de tributos
    impIVA: number; // Importe total de IVA
    fchServDesde?: string; // Fecha de inicio del servicio (opcional, AAAAMMDD)
    fchServHasta?: string; // Fecha de fin del servicio (opcional, AAAAMMDD)
    fchVtoPago?: string; // Fecha de vencimiento de pago (opcional, AAAAMMDD)
    monId: string; // Código de moneda (PES = Pesos Argentinos)
    monCotiz: number; // Cotización en pesos argentinos de la moneda usada
    CanMisMonExt?: string; // S o N. Se cancela en misma moneda del comprobante
    CondIVAReceptorId?: number; // Condición Frente al IVA del receptor
    CondIVAReceptorDesc?: string;

    /** Comprobantes asociados (notas de débito/crédito) */
    cbtesAsoc?: Array<{
        tipo: number;
        ptoVta: number;
        nro: number;
        Cuit?: string;
        CbteFch?: string;
    }>;

    /** Otros tributos aplicables */
    tributos?: Array<{
        id: number;
        desc?: string;
        baseImp: number;
        alic: number;
        importe: number;
    }>;

    /** Detalle de alícuotas de IVA aplicadas */
    iva?: Array<{
        id: number;
        baseImp: number;
        importe: number;
    }>;

    opcionales?: Array<{
        id: number;
        valor: string;
    }>;

    compradores?: Array<{
        docTipo: number;
        cocNro: string;
        porcentaje: number;
    }>;

    PeriodoAsoc?: Array<{
        FchDesde: string;
        FchHasta: string;
    }>;

    actividades?: Array<{
        id: number;
    }>;
}

/**
 * Respuesta estandarizada de los métodos del cliente WSFE.
 */
export interface ArcaResponse {
    cae: string; // CAE otorgado por AFIP
    caeFechaVencimiento?: Date; // Fecha de vencimiento del CAE
    numero?: number; // Número de comprobante asignado por AFIP
    puntoVenta?: number; // Punto de venta del comprobante
    tipoComprobante?: number; // Tipo de comprobante
    message?: string; // Mensaje adicional sobre el resultado
    observaciones?: string[]; // Lista de observaciones
    eventos?: string[];
    success: boolean; // Indica si la operación fue exitosa
    data?: any; // Datos de la respuesta si fue exitosa
    error?: string; // Mensaje de error si la operación falló
}