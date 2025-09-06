"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emiteFactura = void 0;
// functions/src/index.ts
const https_1 = require("firebase-functions/v2/https");
const ticket_Service_1 = require("./arca/ticket.Service");
const wsfe_service_1 = require("./arca/wsfe.service");
// import { ArcaCredentials } from './arca/modelos';
// import { ArcaError } from './arca/errores'; // Ajusta según tu estructura
exports.emiteFactura = (0, https_1.onRequest)({ cors: true }, (req, res) => {
    console.log('📩 Llamada recibida a emiteFactura');
    // Validar método HTTP
    if (req.method !== 'POST') {
        res.status(405).json({ error: 'Método no permitido' });
        return; // ✅ return sin valor → Promise<void>
    }
    const { credenciales, factura, demo = false } = req.body;
    if (!credenciales || !factura) {
        console.warn('❌ Faltan datos en el cuerpo');
        res.status(400).json({ error: 'Faltan credentials o factura' });
    }
    if (!credenciales.certUrl || !credenciales.keyUrl) {
        console.warn('❌ Faltan certUrl o keyUrl', credenciales);
        res.status(400).json({ error: 'credenciales: faltan certUrl o keyUrl' });
    }
    // ✅ Manejamos async dentro sin que la función principal devuelva una promesa
    (async () => {
        try {
            //? 1. Crear cliente Arca
            const ticket = new ticket_Service_1.TicketService(credenciales, demo);
            const wsfe = new wsfe_service_1.WsfeService(ticket, demo);
            const resultado = await wsfe.emitir(factura);
            return resultado;
        }
        catch (error) {
            console.error('🔥 Error en emitirFactura:', error.details);
            // Errores comunes
            if (error.code === 'ENOENT') {
                console.error('❌ Archivo no encontrado en Storage');
            }
            res.status(500).json({
                success: false,
                error: 'Error al procesar la factura',
                message: error.message,
                code: error.code,
                details: error.details
            });
            return { success: false, error: error.message };
        }
    })();
});
//# sourceMappingURL=index.js.map