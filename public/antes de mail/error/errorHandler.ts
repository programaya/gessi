/**
 * Responsabilidad: implementación de errorHandler dentro de public/antes de mail/error.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// utils/handleArcaError.ts
import { Response } from "express";
import { ArcaError } from "./arcaError";

interface ArcaErrorResponse {
  success: boolean;
  error: true;
  message: string;
  errorCode: string;
  details?: string;
  demo?: boolean;
}

export function handleArcaError(
  error: any,
  res: Response,
  demo: boolean = false
): Response<ArcaErrorResponse> {


  let message = "Ocurrió un error inesperado al procesar la factura.";
  let errorCode = "UNKNOWN_ERROR";
  let details: string | undefined;

  if (error instanceof ArcaError) {
    // ✅ Usamos el mensaje y details del ArcaError
    message = error.message;
    errorCode = error.errorCode;
    details = error.details;

    const detailMsg = error.details?.toLowerCase();

    // if (
    //   detailMsg?.includes("cms.cert.expired") ||
    //   detailMsg?.includes("certificado expirado") ||
    //   detailMsg?.includes("expired") ) {
    //     errorCode = "CERTIFICATE_EXPIRED";
    //     message = "El certificado de ARCA está vencido. Por favor, renuévelo.";
    // }

    if (detailMsg?.includes("rechaz") || detailMsg?.includes("rejected")) {
      errorCode = "AUTH_REJECTED";
      message = "La autenticación fue rechazada. Verifique sus credenciales.";
    }

    if (detailMsg?.includes("timeout") || detailMsg?.includes("network")) {
      errorCode = "NETWORK_ERROR";
      message = "No se pudo conectar con el servicio de ARCA. Intente más tarde.";
    }


  } else if (error?.code === "ENOENT") {
    errorCode = "FILE_NOT_FOUND";
    message = "No se encontró el archivo de certificado o clave. Verifique las rutas.";
    details = error.message;

  } else {

    // Errores no estructurados
    const errorMsg = error.message || error.toString();
    details = errorMsg;

    if (errorMsg.includes("cms.cert.expired") || errorMsg.includes("Certificado expirado")) {
      errorCode = "CERTIFICATE_EXPIRED";
      message = "El certificado de ARCA está vencido. Por favor, renuévelo.";
    } else if (errorMsg.includes("SOAP") || errorMsg.includes("wsdl")) {
      errorCode = "SOAP_ERROR";
      message = "Error de comunicación con el servicio de ARCA.";
    } else {
      errorCode = "INTERNAL_ERROR";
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