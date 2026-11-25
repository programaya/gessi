/** Reglas fiscales de los comprobantes locales de monotributistas. */
export function codigoComprobanteMonotributo(tipo: string): number {
  switch (tipo) {
    case 'F': return 11;
    case 'C': return 13;
    case 'D': return 12;
    default: throw new Error(`Tipo de comprobante ${tipo} no soportado para monotributistas`);
  }
}

/** WSFE exige subtotal por el total e IVA cero cuando no existen tributos adicionales. */
export function importesClaseC(total: number): { impNeto: number; impIVA: number; iva: never[] } {
  if (!Number.isFinite(total) || total < 0) throw new Error('Total inválido para comprobante C');
  return { impNeto: total, impIVA: 0, iva: [] };
}
