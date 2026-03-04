// functions/src/factura/arca/ticketPadron.service.ts

import { createClient } from 'soap';
import * as admin from 'firebase-admin';
import * as forge from 'node-forge';

import { ArcaCredenciales, TicketAcceso } from './modelos';
import { ArcaError } from './errores';

// Asumimos que firebase admin ya está inicializado en otro lugar de tu proyecto de Cloud Functions
// Si no, descomenta la línea correspondiente
// admin.initializeApp(); 

const db = admin.firestore();

// Caché en memoria por CUIT (por instancia de función)
const memoryCache = {
    tickets: new Map<string, { ticket: TicketAcceso; expiresAt: number }>(),
    clients: new Map<string, any>() // No se usa directamente en este servicio, pero lo mantenemos por consistencia si se comparte el objeto
};

export class TicketPadronService {
    private readonly WSDL_LOGIN_HOMO = 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms?wsdl'; // Quitado espacio
    private readonly WSDL_LOGIN_PROD = 'https://wsaa.afip.gov.ar/ws/services/LoginCms?wsdl'; // Quitado espacio

    private readonly credenciales: ArcaCredenciales;
    private readonly _demo: boolean;

    constructor(
        private credentials: ArcaCredenciales,
        private esDemo: boolean = false
    ) {
        this.credenciales = this.credentials;
        this._demo = this.esDemo;
    }

    /**
     * Obtiene el ticket de acceso para Padrón A13: primero desde memoria, luego desde Firestore, y si no, genera uno nuevo.
     */
    async obtener(): Promise<TicketAcceso> {
        try {
            console.log("📩 VERIFICA CACHE (Padron) ");
            // 1. Verificar en caché en memoria
            // Usamos un identificador único que también incluya el servicio para evitar colisiones con otros tokens (ej. WSFE)
            const cacheKey = `${this.cuit}_padron`;
            const memCached = memoryCache.tickets.get(cacheKey);
            if (memCached && memCached.expiresAt > Date.now()) {
                console.log("✅ Ticket Padrón encontrado en caché de memoria.");
                return memCached.ticket;
            }

            console.log("📩 COLECCION FIRESTORE (Padron)", this.pathCuenta + 'arca-tickets-padron');
            // 2. Verificar en Firestore
            // Usamos una colección diferente para tickets de Padrón A13
            const docRef = db.collection(this.pathCuenta + 'arca-tickets-padron').doc(this.cuit.toString());
            const snap = await docRef.get();

            if (snap.exists) {
                console.log("📩 Ticket Padrón EXISTE en Firestore");
                const data = snap.data();
                const expTime = data?.expirationTime.toDate();

                if (expTime > new Date()) {
                    const ticket: TicketAcceso = {
                        token: data?.token,
                        sign: data?.sign,
                        expirationTime: expTime
                    };

                    // Actualizar caché en memoria
                    memoryCache.tickets.set(cacheKey, {
                        ticket,
                        expiresAt: expTime.getTime()
                    });

                    console.log("✅ Ticket Padrón recuperado de Firestore.");
                    return ticket;
                } else {
                    console.log("📩 Ticket Padrón expirado, eliminando de Firestore...");
                    // Borrar ticket expirado
                    await docRef.delete();
                }
            }

            console.log("🔄 GENERAR NUEVO TICKET PARA PADRÓN A13");
            // 3. Generar nuevo ticket para Padrón A13
            const newTicket = await this.generarNuevoTicket();

            // 4. Guardar en Firestore
            await docRef.set({
                token: newTicket.token,
                sign: newTicket.sign,
                expirationTime: new Date(newTicket.expirationTime)
            });

            // 5. Guardar en caché en memoria
            memoryCache.tickets.set(cacheKey, {
                ticket: newTicket,
                expiresAt: newTicket.expirationTime.getTime()
            });

            console.log("✅ Nuevo ticket Padrón generado y almacenado.");
            return newTicket;
        } catch (error) {
            if (error instanceof ArcaError) throw error;
            throw new ArcaError(
                'Error inesperado al obtener el ticket de acceso para Padrón A13.',
                'INTERNAL_ERROR',
                'Error en TicketPadronService.obtener()',
                error
            );
        }
    }

    // ==========================================================================
    //  Funciones Privadas
    // ==========================================================================

    /**
     * Genera un nuevo ticket de acceso firmando el CMS con el certificado y clave privada.
     * El token generado será específico para 'ws_sr_padron_a13'.
     */
    private async generarNuevoTicket(): Promise<TicketAcceso> {
        const [certPem, keyPem] = await Promise.all([
            this.leerArchivo(this.certUrl).catch(err => {
                throw new ArcaError(
                    'No se pudo leer el certificado o clave privada para Padrón A13.',
                    'FILE_READ_ERROR',
                    `URL: ${this.certUrl} o ${this.keyUrl}`,
                    err
                );
            }),
            this.leerArchivo(this.keyUrl).catch(err => {
                throw new ArcaError(
                    'No se pudo leer el certificado o clave privada para Padrón A13.',
                    'FILE_READ_ERROR',
                    `URL: ${this.keyUrl}`,
                    err
                );
            })
        ]);

        console.log("Archivos de certificado y clave para Padrón A13 leídos correctamente");

        return new Promise<TicketAcceso>((resolve, reject) => {
            createClient(
                this.wsdlLoginUrl,
                { wsdl_options: { rejectUnauthorized: false } },
                (err: any, client: any) => {
                    if (err) {
                        const message = err.message || String(err);
                        // Distinguir errores comunes
                        if (message.includes('ECONNREFUSED') || message.includes('ETIMEDOUT')) {
                            return reject(new ArcaError(
                                'No se pudo conectar con el servicio de WSAA de AFIP para Padrón A13.',
                                'AFIP_CONNECTION_ERROR',
                                `WSDL: ${this.wsdlLoginUrl}`,
                                err
                            ));
                        }
                        return reject(new ArcaError(
                            'Error al inicializar el cliente SOAP para WSAA (Padrón A13).',
                            'SOAP_CLIENT_ERROR',
                            message,
                            err
                        ));
                    }

                    const uniqueId = Math.floor(Date.now() / (12 * 3600000)); // Aprox 12 horas en segundos
                    const genTime = new Date(Date.now() - 60000).toISOString(); // Hace 1 minuto
                    const expTime = new Date(Date.now() + 12 * 3600000); // Expira en 12 horas

                    // --- CAMBIO CRÍTICO: Especificar el servicio correcto ---
                    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<loginTicketRequest version="1.0">
  <header>
    <uniqueId>${uniqueId}</uniqueId>
    <generationTime>${genTime}</generationTime>
    <expirationTime>${expTime.toISOString()}</expirationTime>
  </header>
  <service>ws_sr_padron_a13</service> <!-- Este es el servicio para Padrón A13 -->
</loginTicketRequest>`.trim();

                    let cert, key;
                    try {
                        cert = forge.pki.certificateFromPem(certPem);
                        key = forge.pki.privateKeyFromPem(keyPem);
                    } catch (e) {
                        return reject(new ArcaError(
                            'Error al procesar el certificado o la clave privada para Padrón A13.',
                            'CERT_INVALID',
                            'Verifique que el certificado y la clave sean válidos (PEM).',
                            e instanceof Error ? e : undefined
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
                            'Error al firmar el CMS para Padrón A13.',
                            'CMS_SIGN_ERROR',
                            'Error: Posiblemente clave privada incorrecta o formato inválido.',
                            e instanceof Error ? e : undefined
                        ));
                    }

                    const der = forge.asn1.toDer(p7.toAsn1()).getBytes();
                    const cms = forge.util.encode64(der);

                    console.log("Invocando loginCms para Padrón A13...");
                    client.loginCms({ in0: cms }, (err: any, res: any) => {
                        if (err) {
                            const msg = err.message || String(err);
                            // Mapeo de errores comunes de AFIP
                            if (msg.includes('401') || msg.includes('Unauthorized')) {
                                return reject(new ArcaError(
                                    'Acceso denegado a WSAA para Padrón A13. Verifique el certificado y la clave privada.',
                                    'AFIP_AUTH_ERROR_PADRON',
                                    'Error: Error 401 en loginCms (Padrón)',
                                    err
                                ));
                            }
                            if (msg.includes('500') || msg.includes('Internal Server Error')) {
                                return reject(new ArcaError(
                                    'El servicio de WSAA de AFIP está temporalmente indisponible para Padrón A13.',
                                    'AFIP_SERVICE_UNAVAILABLE_PADRON',
                                    'Error: Error 500 en loginCms (Padrón)',
                                    err
                                ));
                            }
                            if (msg.includes('ECONNABORTED') || msg.includes('ETIMEDOUT')) {
                                return reject(new ArcaError(
                                    'Tiempo de espera agotado al conectar con WSAA para Padrón A13.',
                                    'AFIP_CONNECTION_ERROR_PADRON',
                                    'Error: Timeout en loginCms (Padrón)',
                                    err
                                ));
                            }
                            return reject(new ArcaError(
                                'Error al comunicarse con WSAA para obtener token de Padrón A13.',
                                'AFIP_CONNECTION_ERROR_PADRON',
                                msg,
                                err
                            ));
                        }

                        const taXml = res?.loginCmsReturn;
                        if (!taXml) {
                            return reject(new ArcaError(
                                'Respuesta vacía del servicio de WSAA para Padrón A13.',
                                'AFIP_INVALID_RESPONSE_PADRON',
                                'Error: No se recibió XML de ticket de acceso (Padrón)'
                            ));
                        }

                        const token = taXml.match(/<token>(.*?)<\/token>/s)?.[1]?.trim();
                        const sign = taXml.match(/<sign>(.*?)<\/sign>/s)?.[1]?.trim();

                        if (!token || !sign) {
                            // Puede venir un error en el XML
                            const errorCode = taXml.match(/<code>(\d+)<\/code>/)?.[1];
                            const errorMsg = taXml.match(/<description>(.*?)<\/description>/s)?.[1]?.trim();

                            if (errorCode || errorMsg) {
                                return reject(new ArcaError(
                                    `WSAA rechazó la solicitud para Padrón A13: ${errorMsg || 'Error desconocido'}`,
                                    `WSAA_ERROR_PADRON_${errorCode || 'UNKNOWN'}`,
                                    `Respuesta: ${taXml.substring(0, 500)}...`
                                ));
                            }

                            return reject(new ArcaError(
                                'Respuesta de WSAA inválida para Padrón A13: no contiene token ni sign.',
                                'WSAA_INVALID_RESPONSE_PADRON',
                                `XML recibido: ${taXml.substring(0, 500)}...`
                            ));
                        }

                        console.log("✅ Token de acceso para Padrón A13 obtenido exitosamente.");
                        resolve({ token, sign, expirationTime: expTime });
                    });
                }
            );
        });
    }

    /**
     * Lee un archivo desde una URL pública (certificado o clave)
     */
    private async leerArchivo(url: string): Promise<string> {
        console.log('📥 Leyendo archivo para Padrón A13:', url);
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Error al leer archivo ${url}: ${res.status} ${res.statusText}`);
        return await res.text();
    }

    /**
     * Genera el SigningTime para el CMS (formato ASN.1 UTCTime)
     */
    private getSigningTime() {
        const d = new Date();
        return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}${String(d.getUTCSeconds()).padStart(2, '0')}Z`;
    }

    // ------------------------------------
    // Funciones Getter
    // ------------------------------------

    private get cuit(): number {
        return this.credenciales.cuit;
    }

    private get wsdlLoginUrl(): string {
        return this.demo ? this.WSDL_LOGIN_HOMO : this.WSDL_LOGIN_PROD;
    }

    private get certUrl(): string {
        return this.credenciales.certUrl;
    }

    private get keyUrl(): string {
        return this.credenciales.keyUrl;
    }

    private get pathCuenta(): string {
        return this.credenciales.pathCuenta;
    }

    private get demo(): boolean {
        return this._demo;
    }
}