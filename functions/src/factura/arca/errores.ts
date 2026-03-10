// functions/src/factura/arca/errores.ts

export class ArcaError extends Error {
  readonly code: string;
  readonly details?: string;
  // ✅ Eliminada declaración explícita de 'cause' (ya existe en Error)

  constructor(message: string, code: string, details?: string, cause?: unknown) {
    // ✅ Usa el parámetro 'options' estándar de Error (ES2022+)
    super(message, { cause });
    this.name = "ArcaError";
    this.code = code;
    this.details = details;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ArcaError);
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      details: this.details,
      // ✅ Manejo seguro: causa podría no tener .message
      cause: this.cause instanceof Error ?
        this.cause.message :
        (this.cause as any)?.message || null,
    };
  }
}