"use strict";
//  functions/src/index.ts
/**
 * Punto de entrada principal de Cloud Functions
 * Exporta todas las funciones HTTP disponibles
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.enviarEmail = exports.obtieneDatosFiscales = exports.emiteFactura = void 0;
// Facturación Electrónica
var emitir_factura_function_1 = require("./factura/http/emitir-factura.function");
Object.defineProperty(exports, "emiteFactura", { enumerable: true, get: function () { return emitir_factura_function_1.emiteFactura; } });
// Consulta de Padrón A13
var consulta_padron_function_1 = require("./padron/http/consulta-padron.function");
Object.defineProperty(exports, "obtieneDatosFiscales", { enumerable: true, get: function () { return consulta_padron_function_1.obtieneDatosFiscales; } });
// Envío de Email
var enviar_email_function_1 = require("./mail/http/enviar-email.function");
Object.defineProperty(exports, "enviarEmail", { enumerable: true, get: function () { return enviar_email_function_1.enviarEmail; } });
//# sourceMappingURL=index.js.map