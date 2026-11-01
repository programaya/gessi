// functions/src/payway/payway.models.ts

export interface PaywayConfig {
  apiKey: string;
  merchantId: string;
  sandbox: boolean; // true = homologación, false = producción
}

export interface PaywayItem {
  name: string;
  quantity: number;
  price: number; // en centavos o pesos según endpoint
  description?: string;
}

export interface CrearCheckoutRequest {
  userId: string;
  planId: string;
  periods: number; // 1, 6 o 12
  promoCode?: string;
  customerEmail: string;
  customerDocType?: string;
  customerDocNumber?: string;
  successUrl: string;
  failureUrl: string;
  pendingUrl?: string;
}

export interface PaywayCheckoutResponse {
  id: string;
  init_url: string;
  status: string;
  amount: number;
  external_reference: string;
}

export interface PaywayWebhookPayload {
  id: string;
  status: "approved" | "pending" | "rejected" | "cancelled" | "refunded" | "charged_back";
  status_detail?: string;
  amount: number;
  external_reference: string;
  payment_method_id?: string;
  date_approved?: string;
  payer?: {
    email?: string;
    identification?: {
      type?: string;
      number?: string;
    };
  };
  metadata?: any;
}

export interface PaywaySuscripcion {
  id: string;
  customer_id: string;
  plan_id: string;
  status: "active" | "paused" | "cancelled";
  start_date: string;
  next_payment_date?: string;
}

export interface SuscripcionUsuario {
  status: "active" | "past_due" | "canceled" | "trial";
  planId: string;
  periods: number;
  expirationDate: string;
  paywaySubscriptionId?: string;
  paywayCheckoutId?: string;
  lastPaymentId?: string;
  lastUpdated: FirebaseFirestore.FieldValue;
}

export interface RegistroPago {
  userId: string;
  planId: string;
  periods: number;
  amount: number;
  amountBase: number;
  discountApplied: number;
  promoCode?: string;
  status: "pending" | "approved" | "rejected";
  paywayCheckoutId: string;
  facturaEmitida?: {
    cae: string;
    numero: number;
    puntoVenta: number;
  };
  createdAt: FirebaseFirestore.FieldValue;
  approvedAt?: FirebaseFirestore.FieldValue;
}