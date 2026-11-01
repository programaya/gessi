import { onRequest } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";
import { Request, Response } from "express";
import { MpService } from "./mp.service";
import { PricingService } from "./precios.service";
import { MpError } from "./errores";

export const createCheckout = onRequest(
    {
        cors: true,
        secrets: ["MP_ACCESS_TOKEN", "MP_WEBHOOK_SECRET"],
    },
    async (req: Request, res: Response) => {
        console.log("📩 Llamada recibida a createCheckout");

        if (req.method !== "POST") {
            res.status(405).json({ error: "Método no permitido" });
            return;
        }

        const { accountId, planId, period, discountCode } = req.body;

        // Validar entradas
        if (!accountId || !planId || !period) {
            console.warn("❌ Faltan datos en el cuerpo");
            res.status(400).json({ error: "Faltan datos obligatorios" });
            return;
        }

        try {
            // 1. Obtener datos de la cuenta
            const accountSnap = await admin.firestore()
                .collection("accounts")
                .doc(accountId)
                .get();

            if (!accountSnap.exists) {
                res.status(404).json({ error: "Cuenta no encontrada" });
                return;
            }

            const account = { id: accountSnap.id, ...accountSnap.data() };

            // 2. Calcular precio
            const pricingService = new PricingService();
            const pricing = await pricingService.calculatePrice(
                planId,
                period,
                discountCode
            );

            // 3. Crear servicio de Mercado Pago
            const mpService = new MpService({
                accessToken: process.env.MP_ACCESS_TOKEN!,
                webhookSecret: process.env.MP_WEBHOOK_SECRET!,
                appUrl: process.env.APP_URL || "https://tu-app.com",
            });

            // 4. Crear checkout según el período
            const externalRef = `sub_${accountId}_${Date.now()}`;
            let initPoint: string;

            if (period === "monthly") {
                initPoint = await mpService.crearSuscripcion({
                    planId,
                    email: account.email,
                    amount: pricing.finalAmount,
                    externalReference: externalRef,
                    backUrl: `${process.env.APP_URL}/checkout/success`,
                });
            } else {
                initPoint = await mpService.crearPreferencia({
                    planId,
                    period,
                    email: account.email,
                    amount: pricing.finalAmount,
                    externalReference: externalRef,
                    backUrls: {
                        success: `${process.env.APP_URL}/checkout/success`,
                        failure: `${process.env.APP_URL}/checkout/failure`,
                        pending: `${process.env.APP_URL}/checkout/pending`,
                    },
                });
            }

            // 5. Guardar suscripción pendiente
            const subRef = admin.firestore().collection("subscriptions").doc();
            await subRef.set({
                accountId,
                planId,
                period,
                status: "pending",
                mpExternalRef: externalRef,
                discountCodeApplied: discountCode || null,
                pricing,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });

            // 6. Vincular a la cuenta
            await admin.firestore().collection("accounts").doc(accountId).update({
                pendingSubscriptionId: subRef.id,
            });

            console.log(`✅ Checkout creado: ${subRef.id}`);
            res.status(200).json({
                success: true,
                initPoint,
                subscriptionId: subRef.id,
            });
        } catch (error) {
            console.error("❌ Error en createCheckout:", error);

            if (error instanceof MpError) {
                res.status(500).json({
                    success: false,
                    error: error.code,
                    message: error.message,
                    details: error.details,
                });
            } else {
                res.status(500).json({
                    success: false,
                    error: "INTERNAL_ERROR",
                    message: "Error interno del servidor",
                    details: error instanceof Error ? error.message : String(error),
                });
            }
        }
    }
);