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
}

/**
 * Representa el Ticket de Acceso (TA) devuelto por WSAA
 */
export interface TicketAcceso {
    token: string;
    sign: string;
    expirationTime: Date;
}

/**
 * Servicio base para obtener Ticket de Acceso (TA) de WSAA
 * Es genérico y puede usarse para cualquier servicio de AFIP
 */
export class WSAAService {
    private readonly WSDL_WSAA_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl';
    private readonly WSDL_WSAA_PROD = 'https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl';

    constructor(
        private readonly credentials: WSAACredentials,
        private readonly service: string, // Ej: 'wsfe', 'ws_sr_padron_a13'
        private readonly esDemo: boolean = false
    ) {
        if (!credentials.certUrl || !credentials.keyUrl || !credentials.cuit) {
            throw new ArcaError(
                'Credenciales WSAA incompletas',
                'WSAA_CREDENCIALES_INVALIDAS',
                'Faltan certUrl, keyUrl o cuit'
            );
        }
    }

    /**
     * Obtiene un TA vigente desde caché o genera uno nuevo
     */
    async obtener(): Promise<TicketAcceso> {
        console.log(`🎫 [WSAA] Obteniendo TA para servicio: ${this.service}`);

        // Intentar obtener TA vigente desde caché
        const taCacheado = await this.obtenerDesdeCache();
        if (taCacheado) {
            console.log('✅ [WSAA] TA vigente encontrado en caché');
            return taCacheado;
        }

        // Generar nuevo TA
        console.log('🆕 [WSAA] Generando nuevo TA...');
        const nuevoTA = await this.generarNuevo();

        // Guardar en caché
        await this.guardarEnCache(nuevoTA);

        return nuevoTA;
    }

    /**
     * Obtiene TA vigente desde Firestore (cache)
     */
    private async obtenerDesdeCache(): Promise<TicketAcceso | null> {
        try {
            const db = admin.firestore();
            const cuit = this.credentials.cuit.replace(/-/g, '');

            const snapshot = await db
                .collection(`arca-tickets-${this.service}`)
                .where('cuit', '==', cuit)
                .where('servicio', '==', this.service)
                .orderBy('createdAt', 'desc')
                .limit(1)
                .get();

            if (snapshot.empty) {
                console.log('📭 [WSAA] No hay TA en caché');
                return null;
            }

            const doc = snapshot.docs[0].data() as any;
            const ahora = Date.now();

            // Verificar vigencia (margen de 10 minutos)
            if (doc.expirationTime && doc.expirationTime.toDate().getTime() - 600000 > ahora) {
                return {
                    token: doc.token,
                    sign: doc.sign,
                    expirationTime: doc.expirationTime.toDate()
                };
            } else {
                console.log('⏰ [WSAA] TA expirado o por expirar');
                await snapshot.docs[0].ref.delete();
                return null;
            }
        } catch (error) {
            console.error('❌ [WSAA] Error al obtener TA de caché:', error);
            return null;
        }
    }

    /**
     * Guarda TA en Firestore (cache)
     */
    private async guardarEnCache(ta: TicketAcceso): Promise<void> {
        try {
            const db = admin.firestore();
            const cuit = this.credentials.cuit.replace(/-/g, '');

            await db.collection(`arca-tickets-${this.service}`).add({
                cuit,
                servicio: this.service,
                token: ta.token,
                sign: ta.sign,
                expirationTime: ta.expirationTime,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });

            console.log('💾 [WSAA] TA guardado en caché');
        } catch (error) {
            console.error('❌ [WSAA] Error al guardar TA en caché:', error);
        }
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
            const { createClient } = require('soap');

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
                    const expTime = new Date(Date.now() + 12 * 3600000);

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

                    client.loginCms({ in0: cms }, (err: any, res: any) => {
                        if (err) {
                            const msg = err.message || String(err);
                            if (msg.includes('401')) {
                                return reject(new ArcaError(
                                    'Acceso denegado. Verifique certificado y clave.',
                                    'WSAA_AUTH_ERROR',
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