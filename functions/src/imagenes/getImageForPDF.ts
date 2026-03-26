// functions/src/imagenes/getImageForPDF.ts

import { onRequest } from "firebase-functions/v2/https";
import { Request, Response } from "express";
import * as admin from "firebase-admin";

// Inicializar Admin SDK si no está inicializado
if (!admin.apps.length) {
    admin.initializeApp();
}
const bucket = admin.storage().bucket();

export const getImageForPDF = onRequest({ cors: true }, async (req: Request, res: Response) => {
    console.log("🖼️ Llamada recibida a getImageForPDF");

    // Solo permitimos POST
    if (req.method !== "POST") {
        res.status(405).json({ error: "Método no permitido. Solo POST." });
        return;
    }

    const { imageUrl, uid } = req.body;

    console.log("🖼️ Datos recibidos:", { imageUrl, uid });

    // Validaciones básicas
    if (!imageUrl) {
        res.status(400).json({
            success: false,
            error: "Falta el campo requerido: imageUrl",
        });
        return;
    }

    // 🔒 Validación de autenticación (opcional pero recomendado)
    if (uid) {
        try {
            await admin.auth().verifyIdToken(uid);
        } catch {
            res.status(401).json({
                success: false,
                error: "Token de autenticación inválido",
            });
            return;
        }
    }

    try {
        // Extraer el path del archivo desde la URL de Firebase Storage
        // Formato: https://firebasestorage.googleapis.com/v0/b/BUCKET/o/PATH?alt=media
        const urlObj = new URL(imageUrl);
        const pathMatch = urlObj.pathname.match(/\/o\/(.+?)(?:\?|$)/);

        if (!pathMatch) {
            throw new Error("No se pudo extraer el path del archivo desde la URL");
        }

        const filePath = decodeURIComponent(pathMatch[1]);
        console.log(`📁 Descargando archivo: ${filePath}`);

        // Descargar el archivo desde el bucket
        const file = bucket.file(filePath);
        const [exists] = await file.exists();

        if (!exists) {
            res.status(404).json({
                success: false,
                error: `Archivo no encontrado: ${filePath}`,
            });
            return;
        }

        const [contents] = await file.download();

        // Determinar content type
        const contentType = filePath.toLowerCase().endsWith('.png')
            ? 'image/png'
            : 'image/jpeg';

        // Convertir a Base64
        const base64 = contents.toString('base64');

        console.log(`✅ Imagen procesada: ${contents.length} bytes`);

        res.status(200).json({
            success: true,
            base64: `${contentType};base64,${base64}`,
            contentType,
            size: contents.length,
        });

    } catch (error: unknown) {
        console.error("🔥 Error en getImageForPDF:", error);
        const message = error instanceof Error ? error.message : "Error desconocido";

        res.status(500).json({
            success: false,
            error: "Error interno al procesar la imagen",
            message: message,
        });
    }
});