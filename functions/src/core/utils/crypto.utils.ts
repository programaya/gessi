import * as forge from 'node-forge';
import { ArcaError } from '../errors/arca-error';

/**
 * Utilidades criptográficas para firmar XML con CMS/PKCS7
 */

/**
 * Firma un XML usando certificado y clave privada
 * @param xml XML a firmar
 * @param certPem Certificado en formato PEM
 * @param keyPem Clave privada en formato PEM
 * @returns CMS/PKCS7 firmado en base64
 */
export function firmarXML(xml: string, certPem: string, keyPem: string): string {
    try {
        // Parsear certificado y clave
        const cert = forge.pki.certificateFromPem(certPem);
        const key = forge.pki.privateKeyFromPem(keyPem);

        // Crear CMS/PKCS7
        const p7 = forge.pkcs7.createSignedData();
        p7.content = forge.util.createBuffer(xml, 'utf8');
        p7.addCertificate(cert);

        p7.addSigner({
            key,
            certificate: cert,
            digestAlgorithm: forge.pki.oids.sha256,
            authenticatedAttributes: [
                { type: forge.pki.oids.contentType, value: forge.pki.oids.data },
                { type: forge.pki.oids.messageDigest },
                { type: forge.pki.oids.signingTime, value: getSigningTime() }
            ]
        });

        p7.sign({ detached: false });

        // Convertir a DER y luego a base64
        const der = forge.asn1.toDer(p7.toAsn1()).getBytes();
        const cms = forge.util.encode64(der);

        return cms;
    } catch (error) {
        throw new ArcaError(
            'Error al firmar XML',
            'CRYPTO_FIRMA_ERROR',
            error instanceof Error ? error.message : String(error),
            error
        );
    }
}

/**
 * Genera el SigningTime para el CMS (formato ASN.1 UTCTime)
 */
export function getSigningTime(): string {
    const d = new Date();
    return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}${String(d.getUTCSeconds()).padStart(2, '0')}Z`;
}

/**
 * Extrae información del certificado
 * @param certPem Certificado en formato PEM
 * @returns Información del certificado
 */
export function extraerInfoCertificado(certPem: string): {
    subject: any;
    issuer: any;
    serialNumber: string;
    validFrom: Date;
    validTo: Date;
} {
    try {
        const cert = forge.pki.certificateFromPem(certPem);

        return {
            subject: cert.subject.attributes,
            issuer: cert.issuer.attributes,
            serialNumber: cert.serialNumber,
            validFrom: new Date(cert.validity.notBefore),
            validTo: new Date(cert.validity.notAfter)
        };
    } catch (error) {
        throw new ArcaError(
            'Error al extraer información del certificado',
            'CRYPTO_CERT_INFO_ERROR',
            error instanceof Error ? error.message : String(error),
            error
        );
    }
}

/**
 * Convierte un certificado de PEM a DER
 * @param pem Certificado en formato PEM
 * @returns Certificado en formato DER (base64)
 */
export function pemToDer(pem: string): string {
    try {
        const cert = forge.pki.certificateFromPem(pem);
        const der = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
        return forge.util.encode64(der);
    } catch (error) {
        throw new ArcaError(
            'Error al convertir PEM a DER',
            'CRYPTO_PEM_TO_DER_ERROR',
            error instanceof Error ? error.message : String(error),
            error
        );
    }
}

/**
 * Convierte una clave privada de PEM a DER
 * @param pem Clave privada en formato PEM
 * @returns Clave privada en formato DER (base64)
 */
export function privateKeyPemToDer(pem: string): string {
    try {
        const key = forge.pki.privateKeyFromPem(pem);
        const der = forge.asn1.toDer(forge.pki.privateKeyToAsn1(key)).getBytes();
        return forge.util.encode64(der);
    } catch (error) {
        throw new ArcaError(
            'Error al convertir clave privada PEM a DER',
            'CRYPTO_KEY_PEM_TO_DER_ERROR',
            error instanceof Error ? error.message : String(error),
            error
        );
    }
}

/**
 * Genera un hash SHA-256 de un string
 * @param data Datos a hashear
 * @returns Hash SHA-256 en hexadecimal
 */
export function sha256(data: string): string {
    try {
        const md = forge.md.sha256.create();
        md.update(data, 'utf8');
        return md.digest().toHex();
    } catch (error) {
        throw new ArcaError(
            'Error al generar hash SHA-256',
            'CRYPTO_SHA256_ERROR',
            error instanceof Error ? error.message : String(error),
            error
        );
    }
}