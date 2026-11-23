/**
 * Responsabilidad: implementación de getImageForPDF dentro de functions/src/imagenes.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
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

  // Solo permitimos POST
  if (req.method !== "POST") {
    res.status(405).json({ error: "Método no permitido. Solo POST." });
    return;
  }

  const { imageUrl, uid } = req.body;


  // Validaciones básicas
  if (!imageUrl) {
    res.status(400).json({
      success: false,
      error: "Falta el campo requerido: imageUrl",
    });
    return;
  }

  let usuario: admin.auth.DecodedIdToken;
  try {
    if (typeof uid !== "string" || !uid) throw new Error("Sin token");
    usuario = await admin.auth().verifyIdToken(uid, true);
  } catch {
    res.status(401).json({ success: false, error: "Se requiere una sesión válida." });
    return;
  }

  try {
    // Extraer el path del archivo desde la URL de Firebase Storage
    // Formato: https://firebasestorage.googleapis.com/v0/b/BUCKET/o/PATH?alt=media
    const urlObj = new URL(imageUrl);
    if (urlObj.protocol !== "https:" || urlObj.hostname !== "firebasestorage.googleapis.com" ||
        !urlObj.pathname.startsWith(`/v0/b/${bucket.name}/o/`)) {
      res.status(400).json({ success: false, error: "URL de imagen inválida." });
      return;
    }
    const pathMatch = urlObj.pathname.match(/\/o\/(.+?)(?:\?|$)/);

    if (!pathMatch) {
      throw new Error("No se pudo extraer el path del archivo desde la URL");
    }

    const filePath = decodeURIComponent(pathMatch[1]);

    // Solo imágenes de la cuenta del usuario; nunca certificados u otros objetos.
    const partes = filePath.split("/");
    if (partes.length < 4 || !["cuentas", "zTest-cuentas"].includes(partes[0]) || partes[2] !== "imagenes") {
      res.status(403).json({ success: false, error: "Acceso a la imagen denegado." });
      return;
    }
    const usuarios = partes[0] === "cuentas" ? "usuarios" : "zTest-usuarios";
    const perfil = await admin.firestore().collection(usuarios).doc(usuario.uid).get();
    if (!perfil.exists || perfil.data()?.idCuenta !== partes[1] || perfil.data()?.estado !== "Activo") {
      res.status(403).json({ success: false, error: "Acceso a la imagen denegado." });
      return;
    }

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
    const contentType = filePath.toLowerCase().endsWith(".png") ?
      "image/png" :
      "image/jpeg";

    // Convertir a Base64
    const base64 = contents.toString("base64");


    res.status(200).json({
      success: true,
      base64: `${contentType};base64,${base64}`,
      contentType,
      size: contents.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error desconocido";

    res.status(500).json({
      success: false,
      error: "Error interno al procesar la imagen",
      message: message,
    });
  }
});
