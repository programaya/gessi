"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleArcaError = void 0;
const arcaError_1 = require("./arcaError");
function handleArcaError(error, res, demo = false) {
    console.error('🚨 Error manejado en handleArcaError:', error);
    let message = 'Ocurrió un error inesperado al procesar la factura.';
    let errorCode = 'UNKNOWN_ERROR';
    let details;
    if (error instanceof arcaError_1.ArcaError) {
        // ✅ Usamos el mensaje y details del ArcaError
        message = error.message;
        errorCode = error.errorCode;
        details = error.details;
        const detailMsg = error.details?.toLowerCase();
        // if (
        //   detailMsg?.includes('cms.cert.expired') ||
        //   detailMsg?.includes('certificado expirado') ||
        //   detailMsg?.includes('expired') ) {
        //     errorCode = 'CERTIFICATE_EXPIRED';
        //     message = 'El certificado de ARCA está vencido. Por favor, renuévelo.';
        // }
        if (detailMsg?.includes('rechaz') || detailMsg?.includes('rejected')) {
            errorCode = 'AUTH_REJECTED';
            message = 'La autenticación fue rechazada. Verifique sus credenciales.';
        }
        if (detailMsg?.includes('timeout') || detailMsg?.includes('network')) {
            errorCode = 'NETWORK_ERROR';
            message = 'No se pudo conectar con el servicio de ARCA. Intente más tarde.';
        }
    }
    else if (error?.code === 'ENOENT') {
        errorCode = 'FILE_NOT_FOUND';
        message = 'No se encontró el archivo de certificado o clave. Verifique las rutas.';
        details = error.message;
    }
    else {
        // Errores no estructurados
        const errorMsg = error.message || error.toString();
        details = errorMsg;
        if (errorMsg.includes('cms.cert.expired') || errorMsg.includes('Certificado expirado')) {
            errorCode = 'CERTIFICATE_EXPIRED';
            message = 'El certificado de ARCA está vencido. Por favor, renuévelo.';
        }
        else if (errorMsg.includes('SOAP') || errorMsg.includes('wsdl')) {
            errorCode = 'SOAP_ERROR';
            message = 'Error de comunicación con el servicio de ARCA.';
        }
        else {
            errorCode = 'INTERNAL_ERROR';
        }
    }
    // Puedes agregar más casos según necesites
    return res.status(400).json({
        success: false,
        error: true,
        message,
        errorCode,
        details,
        demo,
    });
}
exports.handleArcaError = handleArcaError;
//# sourceMappingURL=errorHandler.js.map