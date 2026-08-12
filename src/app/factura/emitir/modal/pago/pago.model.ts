// factura/emitir/modal/pago/pago.model.ts
export interface ResultadoPago {
    pagos: facturaPago[]
    montoTotal: number;
    cancelado: boolean;
}

export interface facturaPago {
    id: string;
    descripcion: string; // Ejemplo: 'efectivo', 'tarjeta', etc.
    monto: number;
    tipo: string;
}

export interface Pagos {
    tipo: string; // Ejemplo: 'efectivo', 'tarjeta', etc.
    descripcion: string; // Ejemplo: 'efectivo', 'tarjeta', etc.
    monto: number;
}

