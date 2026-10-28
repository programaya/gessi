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