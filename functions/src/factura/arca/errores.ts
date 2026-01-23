/**
 * Clase de error personalizada para errores relacionados con ARCA (AFIP).
 */
export class ArcaError extends Error {
  readonly code: string;
  readonly details?: string;
  readonly cause?: unknown;

  /**
   * Crea una instancia de ArcaError.
   * @param message - Mensaje descriptivo del error.
   * @param code - Código único del error.
   * @param details - Detalles adicionales (opcional).
   * @param cause - Causa original del error (opcional).
   */
  constructor(
    message: string,
    code: string,
    details?: string,
    cause?: unknown
  ) {
    super(message);
    this.name = "ArcaError";
    this.code = code;
    this.details = details;
    this.cause = cause;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, ArcaError);
    }
  }

  /**
   * Convierte el error a un objeto serializable.
   * @returns Objeto plano con información del error.
   */
  toJSON() {
    const causeMessage =
      typeof this.cause === "object" &&
        this.cause !== null &&
        "message" in this.cause &&
        typeof (this.cause as any).message === "string"
        ? (this.cause as any).message
        : null;

    return {
      name: this.name,
      message: this.message,
      code: this.code,
      details: this.details,
      cause: causeMessage,
    };
  }
}