"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArcaError = void 0;
class ArcaError extends Error {
    message;
    errorCode;
    details;
    originalError;
    constructor(message, errorCode, details, originalError) {
        super(message);
        this.message = message;
        this.errorCode = errorCode;
        this.details = details;
        this.originalError = originalError;
        this.name = "ArcaError";
    }
}
exports.ArcaError = ArcaError;
//# sourceMappingURL=arcaError.js.map