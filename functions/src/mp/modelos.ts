export interface MpCredenciales {
    accessToken: string;
    webhookSecret: string;
    appUrl: string;
}

export interface Plan {
    id: string;
    name: string;
    monthlyPrice: number;
    discount6Months: number;
    discount12Months: number;
    features: string[];
}

export interface PricingResult {
    baseAmount: number;
    discountPeriod: number;
    discountCode: number;
    finalAmount: number;
    months: number;
}

export interface CheckoutRequest {
    planId: string;
    period: "monthly" | "6months" | "12months";
    discountCode?: string;
}

export interface CheckoutResponse {
    initPoint: string;
    subscriptionId: string;
}

export type PeriodoPago = "monthly" | "6months" | "12months";