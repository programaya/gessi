// functions/src/afip/arca-error.ts

export class ArcaError extends Error {
    readonly code: string;
    readonly details?: string;
    readonly cause?: any;
  
    constructor(message: string, code: string, details?: string, cause?: any) {
      super(message);
      this.name = 'ArcaError';
      this.code = code;
      this.details = details;
      this.cause = cause;
  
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
        cause: this.cause?.message || null
      };
    }
  }