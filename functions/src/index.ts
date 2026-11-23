/** Exporta las funciones activas; las integraciones de pago quedan aplazadas. */

export { emiteFactura } from "./factura/emiteFactura";
export { enviarEmail } from "./mail/enviarMail";
export { obtieneDatosFiscales } from "./padron/consultaPadron";
export { getImageForPDF } from "./imagenes/getImageForPDF";
export { generaQRFactura } from "./imagenes/generaQRFactura";
