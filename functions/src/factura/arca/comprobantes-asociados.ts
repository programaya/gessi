/** Convierte y valida las referencias fiscales para el contrato WSFEv1. */
import { FacturaElectronica } from "./modelos";

/** Rechaza referencias incompletas o repetidas antes de solicitar autorización. */
export function prepararComprobantesAsociados(asociados: FacturaElectronica["cbtesAsoc"]) {
  if (!asociados?.length) return undefined;
  const vistos = new Set<string>();
  return { CbteAsoc: asociados.map((item) => {
    if (!Number.isInteger(item.tipo) || item.tipo <= 0 || !Number.isInteger(item.ptoVta) ||
        item.ptoVta <= 0 || item.ptoVta >= 99999 || !Number.isInteger(item.nro) || item.nro <= 0 || item.nro >= 99999999 ||
        (item.Cuit !== undefined && !/^\d{11}$/.test(item.Cuit)) ||
        (item.CbteFch !== undefined && !/^\d{8}$/.test(item.CbteFch))) {
      throw new Error("Comprobante asociado inválido.");
    }
    const clave = `${item.tipo}:${item.ptoVta}:${item.nro}`;
    if (vistos.has(clave)) throw new Error("Hay comprobantes asociados repetidos.");
    vistos.add(clave);
    return { Tipo: item.tipo, PtoVta: item.ptoVta, Nro: item.nro,
      ...(item.Cuit ? { Cuit: item.Cuit } : {}), ...(item.CbteFch ? { CbteFch: item.CbteFch } : {}) };
  }) };
}
