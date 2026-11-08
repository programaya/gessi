/**
 * Responsabilidad: implementación de pwCrearCheckout dentro de functions/src/payway.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// functions/src/payway/crearCheckout.ts

import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { PaywayService } from "./payway.service";
import { PaywayError } from "./payway.errors";

const db = admin.firestore();

export const crearCheckout = onCall(
  {
    region: "southamerica-east1", // Región recomendada para Argentina
    memory: "512MiB",
    timeoutSeconds: 60,
  },
  async (request) => {
    // 1. Validar autenticación
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Debe iniciar sesión para pagar.");
    }
    const userId = request.auth.uid;
    const { planId, periods, promoCode, successUrl, failureUrl } = request.data;

    if (!planId || !periods || ![1, 6, 12].includes(periods)) {
      throw new HttpsError("invalid-argument", "Plan o períodos inválidos.");
    }

    // 2. Obtener datos del usuario y plan
    const [userDoc, planDoc] = await Promise.all([
      db.doc(`users/${userId}`).get(),
      db.doc(`plans/${planId}`).get(),
    ]);

    if (!userDoc.exists) throw new HttpsError("not-found", "Usuario no encontrado.");
    if (!planDoc.exists) throw new HttpsError("not-found", "Plan no encontrado.");

    const user = userDoc.data()!;
    const plan = planDoc.data()!;

    // 3. Calcular precio base
    const precioBaseMensual = plan.monthlyPrice;
    let importeTotal = precioBaseMensual * periods;
    let descuentoAplicado = 0;

    // 4. Aplicar bonificación por pago anticipado
    if (periods === 6 && plan.discount6m) {
      descuentoAplicado += importeTotal * plan.discount6m;
    } else if (periods === 12 && plan.discount12m) {
      descuentoAplicado += importeTotal * plan.discount12m;
    }
    importeTotal -= descuentoAplicado;

    // 5. Aplicar código de descuento (si existe)
    let promoUtilizado: string | undefined;
    if (promoCode) {
      const promoSnap = await db
        .collection("promoCodes")
        .where("code", "==", promoCode.toUpperCase())
        .where("active", "==", true)
        .limit(1)
        .get();

      if (!promoSnap.empty) {
        const promo = promoSnap.docs[0].data();
        if (promo.maxRedemptions > promo.currentRedemptions) {
          if (promo.discountType === "percentage") {
            descuentoAplicado += importeTotal * (promo.discountValue / 100);
          } else {
            descuentoAplicado += promo.discountValue;
          }
          importeTotal -= promo.discountType === "percentage"
            ? importeTotal * (promo.discountValue / 100)
            : promo.discountValue;
          promoUtilizado = promo.code;

          // Incrementar contador de usos
          await promoSnap.docs[0].ref.update({
            currentRedemptions: admin.firestore.FieldValue.increment(1),
          });
        }
      }
    }

    importeTotal = Math.round(importeTotal * 100) / 100; // 2 decimales

    // 6. Crear instancia de PaywayService
    const paywayService = new PaywayService({
      apiKey: process.env.PAYWAY_API_KEY || "",
      merchantId: process.env.PAYWAY_MERCHANT_ID || "",
      sandbox: process.env.PAYWAY_SANDBOX === "true",
    });

    // 7. Generar referencia externa única
    const externalReference = `${userId}_${planId}_${periods}m_${Date.now()}`;

    // 8. URL del webhook (se obtiene al desplegar la función)
    const webhookUrl = process.env.PAYWAY_WEBHOOK_URL ||
      "https://southamerica-east1-TU-PROYECTO.cloudfunctions.net/webhookPayway";

    // 9. Crear checkout en Payway
    try {
      const checkout = await paywayService.crearCheckout(
        [{
          name: `${plan.name} - ${periods} Meses`,
          quantity: 1,
          price: importeTotal,
          description: `Suscripción al plan ${plan.name}`,
        }],
        externalReference,
        webhookUrl,
        successUrl,
        failureUrl
      );

      // 10. Registrar el intento de pago en Firestore
      await db.collection(`users/${userId}/payments`).add({
        planId,
        periods,
        amount: importeTotal,
        amountBase: precioBaseMensual * periods,
        discountApplied: descuentoAplicado,
        promoCode: promoUtilizado,
        status: "pending",
        paywayCheckoutId: checkout.id,
        externalReference,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return {
        success: true,
        checkoutId: checkout.id,
        redirectUrl: checkout.init_url,
        amount: importeTotal,
      };
    } catch (error) {
      if (error instanceof PaywayError) {
        throw new HttpsError("internal", error.message, { code: error.code });
      }
      throw new HttpsError("internal", "Error al generar el enlace de pago.");
    }
  }
);