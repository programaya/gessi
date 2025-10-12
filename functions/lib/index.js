"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enviarEmail = exports.emiteFactura = void 0;
// functions/src/index.ts
var emiteFactura_1 = require("./factura/emiteFactura");
Object.defineProperty(exports, "emiteFactura", { enumerable: true, get: function () { return emiteFactura_1.emiteFactura; } });
var enviarMail_1 = require("./mail/enviarMail");
Object.defineProperty(exports, "enviarEmail", { enumerable: true, get: function () { return enviarMail_1.enviarEmail; } });
//# sourceMappingURL=index.js.map