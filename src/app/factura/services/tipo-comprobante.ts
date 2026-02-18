// src/app/shared/constants/tipos-comprobante.ts
export const TIPOS_COMPROBANTE: Record<string, string> = {
    'F': 'Factura',
    'C': 'Nota de Crédito',
    'D': 'Nota de Débito',
    'O': 'Orden',
    'P': 'Presupuesto'
} as const;

export type TipoComprobanteKey = keyof typeof TIPOS_COMPROBANTE;