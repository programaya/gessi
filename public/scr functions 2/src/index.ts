//  functions/src/index.ts
/**
 * Punto de entrada principal de Cloud Functions
 * Exporta todas las funciones HTTP disponibles
 */

// Facturación Electrónica
export { emiteFactura } from './factura/http/emitir-factura.function';

// Consulta de Padrón A13
export { obtieneDatosFiscales } from './padron/http/consulta-padron.function';

// Envío de Email
export { enviarEmail } from './mail/http/enviar-email.function';