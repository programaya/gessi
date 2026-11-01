import MercadoPagoConfig, {
    PreApprovalClient,
    PreferenceClient,
    PaymentClient,
} from "mercadopago";
import { MpCredenciales } from "./modelos";
import { MpError } from "./errores";

export class MpService {
    private readonly mpClient: MercadoPagoConfig;
    private readonly preApprovalClient: PreApprovalClient;
    private readonly preferenceClient: PreferenceClient;
    private readonly paymentClient: PaymentClient;

    constructor(private credenciales: MpCredenciales) {
        this.mpClient = new MercadoPagoConfig({
            accessToken: credenciales.accessToken,
        });
        this.preApprovalClient = new PreApprovalClient(this.mpClient);
        this.preferenceClient = new PreferenceClient(this.mpClient);
        this.paymentClient = new PaymentClient(this.mpClient);
    }

    /**
     * Crea una suscripción recurrente (Preapproval) para pagos mensuales
     */
    async crearSuscripcion(params: {
        planId: string;
        email: string;
        amount: number;
        externalReference: string;
        backUrl: string;
    }): Promise<string> {
        try {
            const preapproval = await this.preApprovalClient.create({
                body: {
                    reason: `Plan ${params.planId} - Mensual`,
                    external_reference: params.externalReference,
                    payer_email: params.email,
                    auto_recurring: {
                        frequency: 1,
                        frequency_type: "months",
                        transaction_amount: params.amount,
                        currency_id: "ARS",
                        start_date: new Date().toISOString(),
                    },
                    back_url: params.backUrl,
                },
            });

            if (!preapproval.init_point) {
                throw new MpError(
                    "No se recibió URL de checkout",
                    "NO_INIT_POINT",
                    "La respuesta de Mercado Pago no contiene init_point"
                );
            }

            return preapproval.init_point;
        } catch (error) {
            if (error instanceof MpError) throw error;
            throw new MpError(
                "Error al crear suscripción en Mercado Pago",
                "PREAPPROVAL_ERROR",
                error instanceof Error ? error.message : String(error),
                error instanceof Error ? error : undefined
            );
        }
    }

    /**
     * Crea un pago único (Preference) para planes de 6 o 12 meses
     */
    async crearPreferencia(params: {
        planId: string;
        period: "6months" | "12months";
        email: string;
        amount: number;
        externalReference: string;
        backUrls: {
            success: string;
            failure: string;
            pending: string;
        };
    }): Promise<string> {
        try {
            const preference = await this.preferenceClient.create({
                body: {
                    items: [
                        {
                            id: params.planId,
                            title: `Plan ${params.planId} - ${params.period === "6months" ? "6" : "12"
                                } meses`,
                            quantity: 1,
                            unit_price: params.amount,
                            currency_id: "ARS",
                        },
                    ],
                    payer: { email: params.email },
                    external_reference: params.externalReference,
                    back_urls: params.backUrls,
                    auto_return: "approved",
                    expires: true,
                    expiration_date_to: new Date(
                        Date.now() + 30 * 60 * 1000
                    ).toISOString(),
                },
            });

            if (!preference.init_point) {
                throw new MpError(
                    "No se recibió URL de checkout",
                    "NO_INIT_POINT",
                    "La respuesta de Mercado Pago no contiene init_point"
                );
            }

            return preference.init_point;
        } catch (error) {
            if (error instanceof MpError) throw error;
            throw new MpError(
                "Error al crear preferencia en Mercado Pago",
                "PREFERENCE_ERROR",
                error instanceof Error ? error.message : String(error),
                error instanceof Error ? error : undefined
            );
        }
    }

    /**
     * Obtiene los datos de un pago por su ID
     */
    async obtenerPago(paymentId: string): Promise<any> {
        try {
            return await this.paymentClient.get({ id: paymentId });
        } catch (error) {
            throw new MpError(
                "Error al obtener pago de Mercado Pago",
                "PAYMENT_GET_ERROR",
                `Payment ID: ${paymentId}`,
                error instanceof Error ? error : undefined
            );
        }
    }

    /**
     * Obtiene los datos de una suscripción por su ID
     */
    async obtenerSuscripcion(preapprovalId: string): Promise<any> {
        try {
            return await this.preApprovalClient.get({ id: preapprovalId });
        } catch (error) {
            throw new MpError(
                "Error al obtener suscripción de Mercado Pago",
                "PREAPPROVAL_GET_ERROR",
                `Preapproval ID: ${preapprovalId}`,
                error instanceof Error ? error : undefined
            );
        }
    }
}