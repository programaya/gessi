// functions/src/qr/generaQRFactura.ts

import { onRequest } from "firebase-functions/v2/https";
//import { TicketService } from "../factura/arca/ticket.Service";
//import { WsfeService } from "../factura/arca/wsfe.service";
import { Request, Response } from "express";
import * as admin from "firebase-admin";
import QRCode from "qrcode";

//const db = admin.firestore();

/**
 * Estructura de datos para el QR según RG 4848/2020 (ARCA)
 */
interface ArcaQRData {
    ver: number;              // Versión (1)
    fecha: string;            // Fecha del comprobante (AAAAMMDD)
    cuit: number;             // CUIT del emisor
    ptoVta: number;           // Punto de venta
    tipoCmp: number;          // Tipo de comprobante
    nroCmp: number;           // Número de comprobante
    importe: number;          // Importe total
    moneda: string;           // Código de moneda (PES)
    ctz: number;              // Cotización de moneda (1 para PES)
    tipoDocRec: number;       // Tipo de documento del receptor
    nroDocRec: number;        // Número de documento del receptor
    tipoCodAut: string;       // Tipo de código de autorización (E=CAE, A=CAI)
    codAut: string;           // Código de autorización (CAE/CAI)
}

/**
 * Respuesta de la Cloud Function
 */
interface QRResponse {
    success: boolean;
    qrBase64?: string;        // Imagen QR en base64 (data:image/png;base64,...)
    qrUrl?: string;           // URL de Firebase Storage (opcional)
    qrData?: ArcaQRData;      // Datos codificados en el QR
    cae?: string;             // CAE obtenido (si se consultó)
    error?: string;
    message?: string;
}

export const generaQRFactura = onRequest(
    {
        cors: true,
        memory: "1GiB", // QR generation puede consumir memoria
        timeoutSeconds: 60,
    },
    async (req: Request, res: Response) => {
        console.log("📩 Llamada recibida a generaQRFactura");

        if (req.method !== "POST") {
            res.status(405).json({ error: "Método no permitido" });
            return;
        }

        const { credenciales, factura, returnFormat = "base64" } = req.body;

        // Validar entradas mínimas
        if (!credenciales || !factura) {
            console.warn("❌ Faltan datos: credenciales o factura");
            res.status(400).json({
                success: false,
                error: "Faltan credenciales o factura",
            } as QRResponse);
            return;
        }

        // Campos obligatorios para generar QR
        const requiredFields = [
            "puntoVenta", "tipoComprobante", "numeroComprobante",
            "fecha", "importeTotal", "cuilEmisor",
            "tipoDocumentoReceptor", "numeroDocumentoReceptor",
            "cae" // CAE ya obtenido previamente
        ];

        const missingFields = requiredFields.filter(f => !(f in factura));
        if (missingFields.length > 0) {
            console.warn("❌ Faltan campos en factura:", missingFields);
            res.status(400).json({
                success: false,
                error: "Campos faltantes en factura",
                message: `Faltan: ${missingFields.join(", ")}`,
            } as QRResponse);
            return;
        }

        try {
            // --- PASO 1: Construir datos del QR según normativa ARCA ---
            const qrData: ArcaQRData = {
                ver: 1,
                fecha: factura.fecha, // AAAAMMDD
                cuit: factura.cuilEmisor,
                ptoVta: factura.puntoVenta,
                tipoCmp: factura.tipoComprobante,
                nroCmp: factura.numeroComprobante,
                importe: parseFloat(factura.importeTotal.toFixed(2)),
                moneda: "PES",
                ctz: 1,
                tipoDocRec: factura.tipoDocumentoReceptor,
                nroDocRec: factura.numeroDocumentoReceptor,
                tipoCodAut: "E", // E = CAE
                codAut: factura.cae,
            };

            console.log("[QR] Datos a codificar:", qrData);

            // --- PASO 2: Generar string JSON para el QR ---
            const qrString = JSON.stringify(qrData);

            // --- PASO 3: Generar imagen QR en base64 ---
            const qrBase64 = await QRCode.toDataURL(qrString, {
                width: 300,
                margin: 2,
                color: {
                    dark: "#000000",
                    light: "#FFFFFF",
                },
                errorCorrectionLevel: "M", // Nivel de corrección medio
            });

            console.log("[QR] Imagen generada, longitud base64:", qrBase64.length);

            let qrUrl: string | undefined;

            // --- PASO 4 (Opcional): Guardar en Firebase Storage si se solicita ---
            if (returnFormat === "url" || factura.guardarEnStorage) {
                const bucket = admin.storage().bucket();
                const fileName = `qr/${factura.cuilEmisor}/${factura.puntoVenta}-${factura.tipoComprobante}-${factura.numeroComprobante}.png`;
                const file = bucket.file(fileName);

                // Extraer base64 puro (sin prefix data:image/png;base64,)
                const base64Data = qrBase64.split(",")[1];
                await file.save(Buffer.from(base64Data, "base64"), {
                    contentType: "image/png",
                    metadata: {
                        firebaseStorageDownloadTokens: admin.firestore.Timestamp.now().toMillis().toString(),
                        customMetadata: {
                            cuit: factura.cuilEmisor.toString(),
                            cbte: `${factura.puntoVenta}-${factura.tipoComprobante}-${factura.numeroComprobante}`,
                            generatedAt: new Date().toISOString(),
                        },
                    },
                });

                [qrUrl] = await file.getSignedUrl({
                    action: "read",
                    expires: "03-01-2500",
                });

                console.log("[QR] Imagen guardada en Storage:", qrUrl);
            }

            // --- PASO 5: Respuesta exitosa ---
            const response: QRResponse = {
                success: true,
                qrBase64: returnFormat === "base64" ? qrBase64 : undefined,
                qrUrl: qrUrl,
                qrData: qrData,
                cae: factura.cae,
            };

            res.status(200).json(response);
            return;

        } catch (error) {
            console.error("[QR] ❌ Error generando QR:", error);

            res.status(500).json({
                success: false,
                error: "Error Generación QR",
                message: `Error al generar el código QR: ${(error as Error).message}`,
                details: (error as Error).stack,
            } as QRResponse);
            return;
        }
    }
);