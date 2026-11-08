/**
 * Responsabilidad: implementación de pw.service dentro de functions/src/payway.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// functions/src/payway/payway.service.ts

import axios, { AxiosInstance, AxiosError } from "axios";
import { PaywayConfig, PaywayCheckoutResponse, PaywayItem } from "./payway.models";
import { PaywayError } from "./payway.errors";

export class PaywayService {
  private readonly client: AxiosInstance;
  private readonly baseUrl: string;

  constructor(private config: PaywayConfig) {
    this.baseUrl = config.sandbox
      ? "https://api.mercadopago.com" // Payway usa infraestructura similar, ajustar según docs oficiales
      : "https://api.payway.ar";

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "X-Merchant-Id": config.merchantId,
      },
    });

    // Interceptor para manejo global de errores
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const status = error.response?.status;
        const data = error.response?.data as any;
        const msg = data?.message || error.message;

        if (status === 401) {
          throw new PaywayError(
            "API Key inválida o sin permisos",
            "PAYWAY_AUTH_ERROR",
            msg,
            error
          );
        }
        if (status === 400) {
          throw new PaywayError(
            "Datos inválidos enviados a Payway",
            "PAYWAY_BAD_REQUEST",
            JSON.stringify(data),
            error
          );
        }
        if (status === 404) {
          throw new PaywayError(
            "Recurso no encontrado en Payway",
            "PAYWAY_NOT_FOUND",
            msg,
            error
          );
        }
        if (!status || status >= 500) {
          throw new PaywayError(
            "Servicio de Payway no disponible",
            "PAYWAY_SERVICE_ERROR",
            msg,
            error
          );
        }
        throw new PaywayError("Error desconocido con Payway", "PAYWAY_UNKNOWN", msg, error);
      }
    );
  }

  /**
   * Crea un checkout (pago único) en Payway.
   * Útil para pagos de 1, 6 o 12 meses anticipados.
   */
  async crearCheckout(
    items: PaywayItem[],
    externalReference: string,
    notificationUrl: string,
    successUrl: string,
    failureUrl: string,
    pendingUrl?: string
  ): Promise<PaywayCheckoutResponse> {
    try {
      const payload = {
        items,
        external_reference: externalReference,
        notification_url: notificationUrl,
        success_url: successUrl,
        failure_url: failureUrl,
        pending_url: pendingUrl || successUrl,
        auto_return: "approved",
      };


      const response = await this.client.post("/rest/api/v1/checkout", payload);

      if (!response.data?.id || !response.data?.init_url) {
        throw new PaywayError(
          "Respuesta inválida de Payway",
          "PAYWAY_INVALID_RESPONSE",
          JSON.stringify(response.data)
        );
      }

      return {
        id: response.data.id,
        init_url: response.data.init_url,
        status: response.data.status || "pending",
        amount: response.data.total_amount,
        external_reference: response.data.external_reference,
      };
    } catch (error) {
      if (error instanceof PaywayError) throw error;
      throw new PaywayError(
        "Error al crear checkout en Payway",
        "PAYWAY_CHECKOUT_ERROR",
        (error as Error).message,
        error
      );
    }
  }

  /**
   * Consulta el estado de un pago/checkout en Payway.
   */
  async consultarPago(checkoutId: string): Promise<any> {
    try {
      const response = await this.client.get(`/rest/api/v1/checkout/${checkoutId}`);
      return response.data;
    } catch (error) {
      if (error instanceof PaywayError) throw error;
      throw new PaywayError(
        "Error al consultar pago en Payway",
        "PAYWAY_QUERY_ERROR",
        (error as Error).message,
        error
      );
    }
  }

  /**
   * Crea una suscripción recurrente (para cobros mensuales automáticos).
   */
  async crearSuscripcion(
    customerId: string,
    planId: string,
    externalReference: string
  ): Promise<any> {
    try {
      const response = await this.client.post("/rest/api/v1/subscriptions", {
        customer_id: customerId,
        plan_id: planId,
        external_reference: externalReference,
      });
      return response.data;
    } catch (error) {
      if (error instanceof PaywayError) throw error;
      throw new PaywayError(
        "Error al crear suscripción en Payway",
        "PAYWAY_SUBSCRIPTION_ERROR",
        (error as Error).message,
        error
      );
    }
  }
}