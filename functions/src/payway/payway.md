# Integración de Payway con tu Arquitectura Existente

Analizando tu código actual, veo que tienes una arquitectura muy bien organizada con:
- Patrón de servicios (`TicketService`, `WsfeService`)
- Manejo de errores con clases personalizadas (`ArcaError`)
- Estructura por carpetas (`factura/`, `arca/`, `mail/`, etc.)
- Integración con Firestore y Admin SDK

Vamos a incorporar Payway siguiendo **exactamente el mismo patrón** para mantener la coherencia del proyecto.

---

## 📁 1. Estructura de Carpetas Propuesta

```
functions/src/
├── index.ts                          # (actualizar) Exportar nuevas funciones
├── factura/
│   └── emiteFactura.ts              # (ya existe)
├── arca/
│   ├── ticket.Service.ts            # (ya existe)
│   ├── wsfe.service.ts              # (ya existe)
│   ├── modelos.ts                   # (ya existe)
│   └── errores.ts                   # (ya existe)
├── payway/                          # 🆕 NUEVA CARPETA
│   ├── payway.service.ts            # Servicio principal
│   ├── payway.models.ts             # Interfaces TypeScript
│   ├── payway.errors.ts             # Clase de errores
│   ├── crearCheckout.ts             # Cloud Function (onCall)
│   ├── webhookPayway.ts             # Cloud Function (onRequest)
│   └── emitirFacturaSuscripcion.ts  # 🆕 Integración con emiteFactura
├── mail/
└── imagenes/
```

---

## 📝 2. Modelos de Payway (`payway/payway.models.ts`)

```typescript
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
```

---

## ⚠️ 3. Manejo de Errores (`payway/payway.errors.ts`)

Siguiendo el patrón de `ArcaError`:

```typescript
// functions/src/payway/payway.errors.ts

export class PaywayError extends Error {
  constructor(
    public message: string,
    public code: string,
    public details?: string,
    public originalError?: unknown
  ) {
    super(message);
    this.name = "PaywayError";
  }
}
```

---

## 🔌 4. Servicio de Payway (`payway/payway.service.ts`)

```typescript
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

      console.log("💳 [Payway] Creando checkout:", JSON.stringify(payload, null, 2));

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
```

---

## 💰 5. Cloud Function: Crear Checkout (`payway/crearCheckout.ts`)

Esta función calcula precios, aplica descuentos y genera el link de pago. **Integra con tu sistema de facturación existente**.

```typescript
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
      console.error("❌ [Payway] Error al crear checkout:", error);
      if (error instanceof PaywayError) {
        throw new HttpsError("internal", error.message, { code: error.code });
      }
      throw new HttpsError("internal", "Error al generar el enlace de pago.");
    }
  }
);
```

---

## 🔔 6. Webhook de Payway (`payway/webhookPayway.ts`)

**Aquí está la integración clave con tu facturación existente**. Cuando Payway notifica que el pago fue aprobado, emitimos la factura automáticamente usando tu `emiteFactura` existente.

```typescript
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
      console.warn("⚠️ Firma de webhook inválida");
      res.status(401).json({ error: "Firma inválida" });
      return;
    }

    const payload = req.body as PaywayWebhookPayload;
    console.log("📩 [Payway Webhook] Recibido:", JSON.stringify(payload, null, 2));

    // 3. Solo procesar pagos aprobados
    if (payload.status !== "approved") {
      console.log(`ℹ️ Status ${payload.status} - no se procesa`);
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
        console.warn("⚠️ Pago no encontrado en Firestore para checkout:", payload.id);
        res.status(200).send("OK");
        return;
      }

      const paymentRef = paymentSnap.docs[0].ref;
      const paymentData = paymentSnap.docs[0].data();

      // Evitar procesar dos veces (idempotencia)
      if (paymentData.status === "approved") {
        console.log("ℹ️ Pago ya procesado previamente");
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
          console.log(`✅ Factura emitida: CAE ${facturaEmitida.cae}`);
        }
      } catch (facturaError) {
        // No fallar el webhook si la factura falla - se puede reintentar después
        console.error("❌ Error emitiendo factura (webhook continúa):", facturaError);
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
        console.error("⚠️ Error enviando email:", mailError);
      }

      res.status(200).send("OK");
    } catch (error) {
      console.error("❌ Error procesando webhook:", error);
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
```

---

## 🧾 7. Emisor de Factura de Suscripción (`payway/emitirFacturaSuscripcion.ts`)

Esta función **reutiliza tu `WsfeService` existente** para emitir factura cuando se aprueba un pago:

```typescript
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
    console.warn("⚠️ No hay configuración fiscal - no se emite factura");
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
```

---

## 📤 8. Actualizar `index.ts` para Exportar las Nuevas Funciones

```typescript
// functions/src/index.ts (agregar al final)

// ... tus exports existentes ...
export { emiteFactura } from "./factura/emiteFactura";
export { enviarEmail } from "./mail/enviarMail";
export { obtieneDatosFiscales } from "./padron/consultaPadron";
export { getImageForPDF } from "./imagenes/getImageForPDF";
export { generaQRFactura } from "./imagenes/generaQRFactura";

// 🆕 PAYWAY
export { crearCheckout } from "./payway/crearCheckout";
export { webhookPayway } from "./payway/webhookPayway";
```

---

## 🔐 9. Configuración de Variables de Entorno en Firebase

Ejecuta en tu terminal:

```bash
firebase functions:config:set \
  payway.api_key="tu_api_key" \
  payway.merchant_id="tu_merchant_id" \
  payway.sandbox="true" \
  payway.webhook_secret="tu_secreto_webhook"

# Para leerlas en el código, usa process.env.PAYWAY_API_KEY etc.
# O mejor, usa el nuevo sistema de secrets de Firebase:
```

**Recomendado (Secrets Manager):**
```bash
firebase functions:secrets:set PAYWAY_API_KEY
firebase functions:secrets:set PAYWAY_MERCHANT_ID
firebase functions:secrets:set PAYWAY_WEBHOOK_SECRET
```

Y en las funciones:
```typescript
import { defineSecret } from "firebase-functions/params";
const paywayApiKey = defineSecret("PAYWAY_API_KEY");

export const crearCheckout = onCall({
  secrets: [paywayApiKey],
  // ...
}, async (request) => {
  const apiKey = paywayApiKey.value();
  // ...
});
```

---

## 🎨 10. Ajuste en el Frontend Angular

Tu `payment.service.ts` queda casi igual, solo asegúrate de pasar las URLs de retorno:

```typescript
processCheckout(planId: string, periods: number, promoCode?: string) {
  const callable = httpsCallable(this.functions, 'crearCheckout');
  return from(callable({
    planId,
    periods,
    promoCode,
    successUrl: 'https://tu-app.com/pago-exitoso',
    failureUrl: 'https://tu-app.com/pago-fallido',
  }));
}
```

---

## ✅ Checklist Final de Integración

| Paso | Acción | Estado |
|------|--------|--------|
| 1 | Crear carpeta `functions/src/payway/` | ⬜ |
| 2 | Agregar modelos, errores y servicio | ⬜ |
| 3 | Implementar `crearCheckout` y `webhookPayway` | ⬜ |
| 4 | Configurar secrets en Firebase | ⬜ |
| 5 | Desplegar: `firebase deploy --only functions` | ⬜ |
| 6 | Copiar URL del webhook y registrarla en panel Payway | ⬜ |
| 7 | Probar en sandbox con tarjeta de prueba | ⬜ |
| 8 | Validar que la factura se emite automáticamente | ⬜ |

---

## 💡 Consideraciones Importantes

1. **Idempotencia del webhook**: Payway puede enviar el mismo webhook varias veces. El código ya maneja esto verificando `paymentData.status === "approved"` antes de procesar.

2. **Integración con AFIP**: Al aprobarse el pago, se emite automáticamente la factura usando tu `WsfeService` existente. Si falla la emisión, el pago igual se registra como aprobado (puedes reintentar la factura después).

3. **Región**: Usé `southamerica-east1` para reducir latencia desde Argentina.

4. **Validación de firma**: Es **crítica** para evitar que alguien envíe webhooks falsos. Implementa `validarFirma` con el secreto que te da Payway.

5. **Documentación oficial**: Verifica los endpoints exactos en [developers.payway.ar](https://developers.payway.ar) ya que pueden variar según tu tipo de cuenta.

¿Quieres que profundice en algún punto específico, como la validación del webhook, el manejo de suscripciones recurrentes (cobro automático mes a mes), o la integración con tu `AuthGuard` existente?