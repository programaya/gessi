"use strict";
// functions/src/afip/arca-error.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArcaError = void 0;
class ArcaError extends Error {
    code;
    details;
    cause;
    constructor(message, code, details, cause) {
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
exports.ArcaError = ArcaError;
//# sourceMappingURL=errores.js.map