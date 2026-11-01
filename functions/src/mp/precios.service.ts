import * as admin from "firebase-admin";
import { Plan, PricingResult, PeriodoPago } from "./modelos";
import { MpError } from "./errores";

export class PricingService {
    /**
     * Calcula el precio final aplicando descuentos por período y código
     */
    async calculatePrice(
        planId: string,
        period: PeriodoPago,
        discountCode?: string
    ): Promise<PricingResult> {
        try {
            const planSnap = await admin.firestore()
                .collection("plans")
                .doc(planId)
                .get();

            if (!planSnap.exists) {
                throw new MpError(
                    "Plan no encontrado",
                    "PLAN_NOT_FOUND",
                    `Plan ID: ${planId}`
                );
            }

            const plan = planSnap.data() as Plan;
            const months = period === "monthly" ? 1 : period === "6months" ? 6 : 12;
            const baseAmount = plan.monthlyPrice * months;

            // Bonificación por período
            let periodDiscount = 0;
            if (period === "6months") periodDiscount = plan.discount6Months || 0;
            if (period === "12months") periodDiscount = plan.discount12Months || 0;

            // Código de descuento
            let codeDiscount = 0;
            if (discountCode) {
                const codeSnap = await admin.firestore()
                    .collection("discountCodes")
                    .doc(discountCode.toUpperCase())
                    .get();

                if (!codeSnap.exists) {
                    throw new MpError(
                        "Código de descuento inválido",
                        "INVALID_CODE",
                        `Código: ${discountCode}`
                    );
                }

                const code = codeSnap.data()!;
                if (!code.active) {
                    throw new MpError(
                        "Código de descuento inactivo",
                        "INACTIVE_CODE",
                        `Código: ${discountCode}`
                    );
                }

                if (code.validUntil?.toDate() < new Date()) {
                    throw new MpError(
                        "Código de descuento vencido",
                        "EXPIRED_CODE",
                        `Código: ${discountCode}`
                    );
                }

                if (code.maxUses && code.usedCount >= code.maxUses) {
                    throw new MpError(
                        "Código de descuento sin usos disponibles",
                        "MAX_USES_REACHED",
                        `Código: ${discountCode}`
                    );
                }

                codeDiscount = code.percentage / 100;
            }

            const amountAfterPeriod = baseAmount * (1 - periodDiscount);
            const finalAmount = Math.round(amountAfterPeriod * (1 - codeDiscount));

            return {
                baseAmount,
                discountPeriod: periodDiscount,
                discountCode: codeDiscount,
                finalAmount,
                months,
            };
        } catch (error) {
            if (error instanceof MpError) throw error;
            throw new MpError(
                "Error al calcular el precio",
                "PRICING_ERROR",
                error instanceof Error ? error.message : String(error),
                error instanceof Error ? error : undefined
            );
        }
    }
}