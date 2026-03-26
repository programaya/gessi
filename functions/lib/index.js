"use strict";
// functions/src/index.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.getImageForPDF = exports.obtieneDatosFiscales = exports.enviarEmail = exports.emiteFactura = void 0;
var emiteFactura_1 = require("./factura/emiteFactura");
Object.defineProperty(exports, "emiteFactura", { enumerable: true, get: function () { return emiteFactura_1.emiteFactura; } });
var enviarMail_1 = require("./mail/enviarMail");
Object.defineProperty(exports, "enviarEmail", { enumerable: true, get: function () { return enviarMail_1.enviarEmail; } });
var consultaPadron_1 = require("./padron/consultaPadron");
Object.defineProperty(exports, "obtieneDatosFiscales", { enumerable: true, get: function () { return consultaPadron_1.obtieneDatosFiscales; } });
var getImageForPDF_1 = require("./imagenes/getImageForPDF");
Object.defineProperty(exports, "getImageForPDF", { enumerable: true, get: function () { return getImageForPDF_1.getImageForPDF; } });
//# sourceMappingURL=index.js.map