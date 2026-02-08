// functions/src/core/auth/wsaa.service.ts

import * as admin from 'firebase-admin';
import * as forge from 'node-forge';
import { ArcaError } from '../errors/arca-error';

/**
 * Credenciales para WSAA (Certificado y Clave Privada)
 */
export interface WSAACredentials {
    certUrl: string; // URL del certificado en Firebase Storage
    keyUrl: string; // URL de la clave privada en Firebase Storage
    cuit: string; // CUIT de la empresa (ej: "20123456789")
    pathCuenta: string; // Path base en Firestore para datos de la cuenta (ej: "empresas/123/")
}

/**
 * Representa el Ticket de Acceso (TA) devuelto por WSAA
 */
export interface TicketAcceso {
    token: string;
    sign: string;
    expirationTime: Date;
}

// Caché en memoria por CUIT y Servicio (por instancia de función)
// Esta capa es la más rápida si ya se solicitó el TA en esta ejecución.
const memoryCache = new Map<string, { ticket: TicketAcceso; expiresAt: number }>();

const db = admin.firestore(); // Inicialización única de Firestore

/**
 * Servicio para obtener Ticket de Acceso (TA) de WSAA con caché en memoria y Firestore.
 * Es genérico y puede usarse para cualquier servicio de AFIP (ej: wsfe, ws_sr_padron_a13).
 */
export class WSAAService {
    private readonly WSDL_WSAA_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';
    private readonly WSDL_WSAA_PROD = 'https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl';

    constructor(
        private readonly credentials: WSAACredentials,
        private readonly service: string, // Ej: 'wsfe', 'ws_sr_padron_a13'
        private readonly esDemo: boolean = false
    ) {
        if (!credentials.certUrl || !credentials.keyUrl || !credentials.cuit || !credentials.pathCuenta) {
            throw new ArcaError(
                'Credenciales WSAA incompletas',
                'WSAA_CREDENCIALES_INVALIDAS',
                'Faltan certUrl, keyUrl, cuit o pathCuenta'
            );
        }
    }

    /**
     * Obtiene un TA vigente: primero desde caché en memoria, luego desde Firestore,
     * y si no, genera uno nuevo.
     */
    async obtener(): Promise<TicketAcceso> {
        const cacheKey = `${this.credentials.cuit}-${this.service}`;
        console.log(`🎫 [WSAA] Obteniendo TA para servicio: ${this.service}, CUIT: ${this.credentials.cuit}`);

        // 1. Verificar en caché en memoria
        const memCached = memoryCache.get(cacheKey);
        if (memCached && memCached.expiresAt > Date.now()) {
            console.log('✅ [WSAA] TA encontrado en caché en memoria');
            return memCached.ticket;
        }

        // 2. Verificar en Firestore
        const docRef = db.collection(`${this.credentials.pathCuenta}arca-tickets`).doc(`${this.credentials.cuit}-${this.service}`);
        const snap = await docRef.get();

        if (snap.exists) {
            console.log('🔍 [WSAA] TA encontrado en Firestore, verificando vigencia...');
            const data = snap.data();
            const expTimeFirestore = data?.expirationTime.toDate();

            // Verificar vigencia (margen de 10 minutos antes de expirar)
            const ahora = Date.now();
            const expTimeMs = expTimeFirestore.getTime();
            if (expTimeMs - 600000 > ahora) { // Vigente
                const ticket: TicketAcceso = {
                    token: data?.token,
                    sign: data?.sign,
                    expirationTime: expTimeFirestore
                };

                console.log('✅ [WSAA] TA vigente encontrado en Firestore');
                // Actualizar caché en memoria
                memoryCache.set(cacheKey, {
                    ticket,
                    expiresAt: expTimeMs
                });
                return ticket;
            } else {
                console.log('⏰ [WSAA] TA en Firestore expirado o por expirar, eliminando...');
                // Borrar ticket expirado de Firestore
                await docRef.delete();
            }
        } else {
            console.log('ostringstream [WSAA] No hay TA en Firestore');
        }

        // 3. Generar nuevo TA
        console.log('🆕 [WSAA] Generando nuevo TA...');
        const nuevoTA = await this.generarNuevo();

        // 4. Guardar en Firestore
        await docRef.set({
            token: nuevoTA.token,
            sign: nuevoTA.sign,
            expirationTime: nuevoTA.expirationTime,
            servicio: this.service, // Para futura referencia o limpieza
            cuit: this.credentials.cuit // Para futura referencia o limpieza
        });

        console.log('💾 [WSAA] Nuevo TA guardado en Firestore');

        // 5. Guardar en caché en memoria
        memoryCache.set(cacheKey, {
            ticket: nuevoTA,
            expiresAt: nuevoTA.expirationTime.getTime()
        });

        console.log('✅ [WSAA] Nuevo TA generado y cacheado exitosamente');
        return nuevoTA;
    }

    /**
     * Genera un nuevo TA llamando a WSAA
     */
    private async generarNuevo(): Promise<TicketAcceso> {
        const [certPem, keyPem] = await Promise.all([
            this.leerArchivo(this.credentials.certUrl),
            this.leerArchivo(this.credentials.keyUrl)
        ]);

        return new Promise<TicketAcceso>((resolve, reject) => {
            const { createClient } = require('soap'); // Requerido dinámicamente si no se usa globalmente

            createClient(
                this.wsdlUrl,
                { wsdl_options: { rejectUnauthorized: false } },
                (err: any, client: any) => {
                    if (err) {
                        return reject(new ArcaError(
                            'Error al inicializar cliente SOAP WSAA',
                            'WSAA_SOAP_CLIENT_ERROR',
                            err.message,
                            err
                        ));
                    }

                    const uniqueId = Math.floor(Date.now() / (12 * 3600000));
                    const genTime = new Date(Date.now() - 60000).toISOString();
                    const expTime = new Date(Date.now() + 12 * 3600000); // 12 horas

                    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<loginTicketRequest version="1.0">
  <header>
    <uniqueId>${uniqueId}</uniqueId>
    <generationTime>${genTime}</generationTime>
    <expirationTime>${expTime.toISOString()}</expirationTime>
  </header>
  <service>${this.service}</service>
</loginTicketRequest>`.trim();

                    let cert, key;
                    try {
                        cert = forge.pki.certificateFromPem(certPem);
                        key = forge.pki.privateKeyFromPem(keyPem);
                    } catch (e) {
                        return reject(new ArcaError(
                            'Error al procesar certificado/clave',
                            'WSAA_CERT_INVALID',
                            'Verifique que el certificado y la clave sean válidos (PEM)',
                            e
                        ));
                    }

                    const p7 = forge.pkcs7.createSignedData();
                    p7.content = forge.util.createBuffer(xml, 'utf8');
                    p7.addCertificate(cert);
                    try {
                        p7.addSigner({
                            key,
                            certificate: cert,
                            digestAlgorithm: forge.pki.oids.sha256,
                            authenticatedAttributes: [
                                { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
                                { type: forge.pki.oids.messageDigest },
                                { type: forge.pki.oids.signingTime, value: this.getSigningTime() }
                            ]
                        });
                        p7.sign({ detached: false });
                    } catch (e) {
                        return reject(new ArcaError(
                            'Error al firmar CMS',
                            'WSAA_CMS_SIGN_ERROR',
                            'Posiblemente clave privada incorrecta',
                            e
                        ));
                    }

                    const der = forge.asn1.toDer(p7.toAsn1()).getBytes();
                    const cms = forge.util.encode64(der);

                    console.log('🔐 [WSAA] Invocando loginCms...');
                    client.loginCms({ in0: cms }, (err: any, res: any) => {
                        if (err) {
                            const msg = err.message || String(err);
                            if (msg.includes('401') || msg.includes('Unauthorized')) {
                                return reject(new ArcaError(
                                    'Acceso denegado. Verifique certificado y clave.',
                                    'WSAA_AUTH_ERROR',
                                    msg,
                                    err
                                ));
                            }
                            if (msg.includes('500') || msg.includes('Internal Server Error')) {
                                return reject(new ArcaError(
                                    'El servicio de WSAA está temporalmente indisponible.',
                                    'WSAA_SERVICE_UNAVAILABLE',
                                    msg,
                                    err
                                ));
                            }
                            if (msg.includes('ECONNABORTED') || msg.includes('ETIMEDOUT')) {
                                return reject(new ArcaError(
                                    'Tiempo de espera agotado al conectar con WSAA.',
                                    'WSAA_CONNECTION_TIMEOUT',
                                    msg,
                                    err
                                ));
                            }
                            return reject(new ArcaError(
                                'Error al comunicarse con WSAA',
                                'WSAA_CONNECTION_ERROR',
                                msg,
                                err
                            ));
                        }

                        const taXml = res?.loginCmsReturn;
                        if (!taXml) {
                            return reject(new ArcaError(
                                'Respuesta vacía de WSAA',
                                'WSAA_INVALID_RESPONSE',
                                'No se recibió XML de ticket de acceso'
                            ));
                        }

                        const token = taXml.match(/<token>(.*?)<\/token>/s)?.[1]?.trim();
                        const sign = taXml.match(/<sign>(.*?)<\/sign>/s)?.[1]?.trim();

                        if (!token || !sign) {
                            const errorCode = taXml.match(/<code>(\d+)<\/code>/)?.[1];
                            const errorMsg = taXml.match(/<description>(.*?)<\/description>/s)?.[1]?.trim();

                            if (errorCode || errorMsg) {
                                return reject(new ArcaError(
                                    `WSAA rechazó la solicitud: ${errorMsg || 'Error desconocido'}`,
                                    `WSAA_ERROR_${errorCode || 'UNKNOWN'}`,
                                    taXml.substring(0, 500)
                                ));
                            }

                            return reject(new ArcaError(
                                'Respuesta de WSAA inválida',
                                'WSAA_INVALID_RESPONSE',
                                taXml.substring(0, 500)
                            ));
                        }

                        console.log('✅ [WSAA] TA obtenido exitosamente');
                        resolve({ token, sign, expirationTime: expTime });
                    });
                }
            );
        });
    }

    /**
     * Lee un archivo desde una URL pública
     */
    private async leerArchivo(url: string): Promise<string> {
        console.log('📥 [WSAA] Leyendo archivo:', url);
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Error al leer archivo ${url}: ${res.status} ${res.statusText}`);
        return await res.text();
    }

    /**
     * Genera el SigningTime para el CMS
     */
    private getSigningTime() {
        const d = new Date();
        return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}${String(d.getUTCSeconds()).padStart(2, '0')}Z`;
    }

    private get wsdlUrl(): string {
        return this.esDemo ? this.WSDL_WSAA_HOMO : this.WSDL_WSAA_PROD;
    }
}