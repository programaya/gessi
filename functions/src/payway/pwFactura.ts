/**
 * Responsabilidad: implementación de pwFactura dentro de functions/src/payway.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// functions/src/payway/emitirFacturaSuscripcion.ts

import * as admin from "firebase-admin";
import { WsfeService } from "../arca/wsfe.service";
import { TicketService } from "../arca/ticket.Service";

const db = admin.firestore();

interface EmitirFacturaParams {
  userId: string;
  paymentId: string;
  amount: number;
  periods: number;
  planId: string;
}

export async function emitirFacturaSuscripcion(
  params: EmitirFacturaParams
): Promise<{ cae: string; numero: number; puntoVenta: number } | null> {
  const { userId, paymentId, amount, periods, planId } = params;

  // 1. Obtener datos del usuario y configuración fiscal
  const userDoc = await db.doc(`users/${userId}`).get();
  if (!userDoc.exists) return null;
  const user = userDoc.data()!;

  const configDoc = await db.doc(`config/fiscal`).get();
  if (!configDoc.exists) {
    return null;
  }
  const config = configDoc.data()!;

  // 2. Calcular importes (asumiendo IVA 21% - ajustar según tu condición)
  const ivaRate = 0.21;
  const impNeto = Math.round((amount / (1 + ivaRate)) * 100) / 100;
  const impIVA = Math.round((amount - impNeto) * 100) / 100;

  // 3. Construir la factura usando tu estructura existente
  const factura = {
    puntoVenta: config.puntoVenta,
    tipoComprobante: user.condicionIVA === "responsable_inscripto" ? 1 : 6, // 1=A, 6=B
    concepto: 2, // Servicios
    tipoDocumento: user.tipoDocumento === "CUIT" ? 80 : 96, // 80=CUIT, 96=DNI
    nroDocumento: parseInt(user.nroDocumento),
    cbteFecha: new Date().toISOString().slice(0, 10).replace(/-/g, ""),
    impTotal: amount,
    impTotConc: 0,
    impNeto: impNeto,
    impOpEx: 0,
    impIVA: impIVA,
    impTrib: 0,
    monId: "PES",
    monCotiz: 1,
    CondIVAReceptorId: user.condicionIVAId || 5, // 5=Consumidor Final
    iva: [
      {
        id: 5, // 21%
        baseImp: impNeto,
        importe: impIVA,
      },
    ],
    fchServDesde: new Date().toISOString().slice(0, 10).replace(/-/g, ""),
    fchServHasta: new Date(Date.now() + periods * 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, ""),
    fchVtoPago: new Date(Date.now() + periods * 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, ""),
  };

  // 4. Usar tu WsfeService existente
  const credenciales = {
    cuit: config.cuit,
    certUrl: config.certUrl,
    keyUrl: config.keyUrl,
    pathCuenta: config.pathCuenta,
  };

  const ticketService = new TicketService(credenciales, config.demo || false);
  const wsfeService = new WsfeService(ticketService, config.demo || false);

  // 5. Obtener último número y emitir
  const ultimo = await wsfeService.consultarUltimoComprobante(
    factura.puntoVenta,
    factura.tipoComprobante
  );
  const numero = ultimo + 1;

  const resultado = await wsfeService.emitir({
    ...factura,
    cbteDesde: numero,
    cbteHasta: numero,
  });

  if (!resultado.success) {
    throw new Error(`Factura rechazada: ${resultado.message}`);
  }

  return {
    cae: resultado.cae!,
    numero: resultado.numero!,
    puntoVenta: resultado.puntoVenta!,
  };
}