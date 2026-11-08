/**
 * Responsabilidad: implementación de pwWebhook dentro de functions/src/payway.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// functions/src/payway/webhookPayway.ts

import { onRequest } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { PaywayWebhookPayload } from "./payway.models";
import { emitirFacturaSuscripcion } from "./emitirFacturaSuscripcion";

const db = admin.firestore();

export const webhookPayway = onRequest(
  {
    region: "southamerica-east1",
    memory: "512MiB",
    timeoutSeconds: 120,
  },
  async (req, res) => {
    // 1. Validar que sea POST
    if (req.method !== "POST") {
      res.status(405).json({ error: "Método no permitido" });
      return;
    }

    // 2. ⚠️ IMPORTANTE: Validar firma del webhook (HMAC)
    // Payway envía un header X-Signature que debes validar
    const signature = req.headers["x-signature"] as string;
    const webhookSecret = process.env.PAYWAY_WEBHOOK_SECRET;
    if (webhookSecret && !validarFirma(req, signature, webhookSecret)) {
      res.status(401).json({ error: "Firma inválida" });
      return;
    }

    const payload = req.body as PaywayWebhookPayload;

    // 3. Solo procesar pagos aprobados
    if (payload.status !== "approved") {
      res.status(200).send("OK");
      return;
    }

    try {
      // 4. Buscar el pago en Firestore por external_reference
      const externalRef = payload.external_reference;
      if (!externalRef) {
        throw new Error("external_reference no encontrado en el webhook");
      }

      const [userId, planId, periodsStr] = externalRef.split("_");
      const periods = parseInt(periodsStr);

      // Buscar el registro de pago
      const paymentSnap = await db
        .collection(`users/${userId}/payments`)
        .where("paywayCheckoutId", "==", payload.id)
        .limit(1)
        .get();

      if (paymentSnap.empty) {
        res.status(200).send("OK");
        return;
      }

      const paymentRef = paymentSnap.docs[0].ref;
      const paymentData = paymentSnap.docs[0].data();

      // Evitar procesar dos veces (idempotencia)
      if (paymentData.status === "approved") {
        res.status(200).send("OK");
        return;
      }

      // 5. Actualizar el pago como aprobado
      await paymentRef.update({
        status: "approved",
        approvedAt: admin.firestore.FieldValue.serverTimestamp(),
        paywayStatusDetail: payload.status_detail,
        paymentMethodId: payload.payment_method_id,
      });

      // 6. Actualizar la suscripción del usuario
      const expirationDate = new Date();
      expirationDate.setMonth(expirationDate.getMonth() + periods);

      await db.doc(`users/${userId}/subscription`).set(
        {
          status: "active",
          planId,
          periods,
          expirationDate: expirationDate.toISOString(),
          paywayCheckoutId: payload.id,
          lastPaymentId: payload.id,
          lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      // 7. 🧾 EMITIR FACTURA AUTOMÁTICAMENTE (integración con tu sistema)
      try {
        const facturaEmitida = await emitirFacturaSuscripcion({
          userId,
          paymentId: paymentRef.id,
          amount: paymentData.amount,
          periods,
          planId,
        });

        if (facturaEmitida) {
          await paymentRef.update({
            facturaEmitida: {
              cae: facturaEmitida.cae,
              numero: facturaEmitida.numero,
              puntoVenta: facturaEmitida.puntoVenta,
            },
          });
        }
      } catch (facturaError) {
        // No fallar el webhook si la factura falla - se puede reintentar después
        await paymentRef.update({
          facturaError: (facturaError as Error).message,
        });
      }

      // 8. Enviar email de confirmación (si tienes la función enviarEmail)
      try {
        await db.collection("mail").add({
          to: paymentData.customerEmail,
          message: {
            subject: "Pago confirmado - Tu suscripción está activa",
            html: `<p>Tu pago de $${paymentData.amount} fue aprobado.</p>
                   <p>Plan: ${planId} por ${periods} meses.</p>
                   <p>Vence: ${expirationDate.toLocaleDateString("es-AR")}</p>`,
          },
        });
      } catch (mailError) {
      }

      res.status(200).send("OK");
    } catch (error) {
      // Devolver 500 para que Payway reintente
      res.status(500).json({ error: "Error interno procesando webhook" });
    }
  }
);

/**
 * Valida la firma HMAC del webhook de Payway
 */
function validarFirma(req: any, signature: string, secret: string): boolean {
  if (!signature) return false;
  const crypto = require("crypto");
  const payload = JSON.stringify(req.body);
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return signature === expected;
}