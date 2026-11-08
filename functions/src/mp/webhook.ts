/**
 * Responsabilidad: implementación de webhook dentro de functions/src/mp.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { onRequest } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import * as crypto from "crypto";
import { Request, Response } from "express";
import { MpService } from "./mp.service";
import { MpError } from "./errores";

export const mpWebhook = onRequest(
    {
        secrets: ["MP_ACCESS_TOKEN", "MP_WEBHOOK_SECRET"],
    },
    async (req: Request, res: Response) => {

        // 1. Verificar firma
        if (!verifySignature(req)) {
            res.status(401).send("Firma inválida");
            return;
        }

        const topic = req.query.topic || req.body.type;
        const id = req.query.id || req.query["data.id"] || req.body.data?.id;


        try {
            if (topic === "payment" || topic === "merchant_order") {
                await handlePayment(id as string);
            } else if (topic === "preapproval") {
                await handlePreapproval(id as string);
            }

            res.status(200).send("OK");
        } catch (error) {
            res.status(500).send("Error");
        }
    }
);

/**
 * Verifica la firma del webhook de Mercado Pago
 */
function verifySignature(req: Request): boolean {
    const xSignature = req.get("x-signature");
    const xRequestId = req.get("x-request-id");

    if (!xSignature || !xRequestId) return false;

    const parts = xSignature.split(",");
    const ts = parts.find((p) => p.startsWith("ts="))?.split("=")[1];
    const hash = parts.find((p) => p.startsWith("v1="))?.split("=")[1];

    if (!ts || !hash) return false;

    const dataId =
        req.query["data.id"] || req.body?.data?.id || req.body?.id;
    const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;

    const hmac = crypto
        .createHmac("sha256", process.env.MP_WEBHOOK_SECRET!)
        .update(manifest)
        .digest("hex");

    return hmac === hash;
}

/**
 * Procesa notificaciones de pago
 */
async function handlePayment(paymentId: string) {

    const mpService = new MpService({
        accessToken: process.env.MP_ACCESS_TOKEN!,
        webhookSecret: process.env.MP_WEBHOOK_SECRET!,
        appUrl: process.env.APP_URL || "https://tu-app.com",
    });

    const payment = await mpService.obtenerPago(paymentId);
    const externalRef = payment.external_reference as string;

    if (!externalRef?.startsWith("sub_")) {
        return;
    }

    // Buscar suscripción
    const subsSnap = await admin.firestore()
        .collection("subscriptions")
        .where("mpExternalRef", "==", externalRef)
        .limit(1)
        .get();

    if (subsSnap.empty) {
        return;
    }

    const subRef = subsSnap.docs[0].ref;
    const sub = subsSnap.docs[0].data();

    // Registrar pago
    await admin.firestore().collection("payments").add({
        subscriptionId: subRef.id,
        mpPaymentId: payment.id,
        amount: payment.transaction_amount,
        status: payment.status,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    if (payment.status === "approved") {

        // Calcular fecha de expiración
        const months = sub.pricing?.months || 1;
        const expiresAt = new Date();
        expiresAt.setMonth(expiresAt.getMonth() + months);

        await subRef.update({
            status: "active",
            startDate: admin.firestore.FieldValue.serverTimestamp(),
            expiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
            nextBillingDate:
                sub.period === "monthly"
                    ? admin.firestore.FieldValue.serverTimestamp()
                    : null,
        });

        // Actualizar cuenta
        await admin.firestore().collection("accounts").doc(sub.accountId).update({
            subscriptionId: subRef.id,
            pendingSubscriptionId: admin.firestore.FieldValue.delete(),
        });

        // Incrementar uso del código de descuento
        if (sub.discountCodeApplied) {
            await admin.firestore()
                .collection("discountCodes")
                .doc(sub.discountCodeApplied)
                .update({ usedCount: admin.firestore.FieldValue.increment(1) });
        }

    } else if (payment.status === "rejected") {
        await subRef.update({ status: "rejected" });
    }
}

/**
 * Procesa notificaciones de suscripción (Preapproval)
 */
async function handlePreapproval(preapprovalId: string) {

    const mpService = new MpService({
        accessToken: process.env.MP_ACCESS_TOKEN!,
        webhookSecret: process.env.MP_WEBHOOK_SECRET!,
        appUrl: process.env.APP_URL || "https://tu-app.com",
    });

    const preapproval = await mpService.obtenerSuscripcion(preapprovalId);

    const subsSnap = await admin.firestore()
        .collection("subscriptions")
        .where("mpExternalRef", "==", preapprovalId)
        .limit(1)
        .get();

    if (subsSnap.empty) {
        return;
    }

    const subRef = subsSnap.docs[0].ref;

    const statusMap: Record<string, string> = {
        authorized: "active",
        paused: "paused",
        cancelled: "cancelled",
        expired: "cancelled",
    };

    const newStatus = statusMap[preapproval.status] || preapproval.status;

    await subRef.update({ status: newStatus });
}