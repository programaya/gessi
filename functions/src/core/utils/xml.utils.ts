// functions/src/core/utils/xml.utils.ts
import { ArcaError } from '../errors/arca-error';

/**
 * Utilidades para manipular y parsear XML
 */

/**
 * Extrae el valor de una etiqueta XML
 * @param xml XML a parsear
 * @param tagName Nombre de la etiqueta
 * @returns Valor de la etiqueta o null si no existe
 */
export function extraerValorXML(xml: string, tagName: string): string | null {
    try {
        const regex = new RegExp(`<${tagName}>([^<]*)</${tagName}>`, 's');
        const match = xml.match(regex);
        return match ? match[1].trim() : null;
    } catch (error) {
        console.error(`❌ Error al extraer valor de ${tagName}:`, error);
        return null;
    }
}

/**
 * Extrae múltiples valores de una etiqueta XML (array)
 * @param xml XML a parsear
 * @param tagName Nombre de la etiqueta
 * @returns Array de valores
 */
export function extraerValoresXML(xml: string, tagName: string): string[] {
    try {
        const regex = new RegExp(`<${tagName}>([^<]*)</${tagName}>`, 'gs');
        const matches = [...xml.matchAll(regex)];
        return matches.map(match => match[1].trim());
    } catch (error) {
        console.error(`❌ Error al extraer valores de ${tagName}:`, error);
        return [];
    }
}

/**
 * Extrae un atributo de una etiqueta XML
 * @param xml XML a parsear
 * @param tagName Nombre de la etiqueta
 * @param attrName Nombre del atributo
 * @returns Valor del atributo o null si no existe
 */
export function extraerAtributoXML(xml: string, tagName: string, attrName: string): string | null {
    try {
        const regex = new RegExp(`<${tagName}\\s+[^>]*${attrName}="([^"]*)"[^>]*>`, 's');
        const match = xml.match(regex);
        return match ? match[1].trim() : null;
    } catch (error) {
        console.error(`❌ Error al extraer atributo ${attrName} de ${tagName}:`, error);
        return null;
    }
}

/**
 * Convierte un objeto a XML
 * @param obj Objeto a convertir
 * @param rootName Nombre de la etiqueta raíz
 * @returns XML como string
 */
export function objetoAXML(obj: any, rootName: string = 'root'): string {
    try {
        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}>`;

        const procesarObjeto = (obj: any, nivel: number = 1): string => {
            let resultado = '';
            const indent = '  '.repeat(nivel);

            for (const [key, value] of Object.entries(obj)) {
                if (value === null || value === undefined) {
                    resultado += `${indent}<${key}/>\n`;
                } else if (typeof value === 'object' && !Array.isArray(value)) {
                    resultado += `${indent}<${key}>\n`;
                    resultado += procesarObjeto(value, nivel + 1);
                    resultado += `${indent}</${key}>\n`;
                } else if (Array.isArray(value)) {
                    for (const item of value) {
                        if (typeof item === 'object') {
                            resultado += `${indent}<${key}>\n`;
                            resultado += procesarObjeto(item, nivel + 1);
                            resultado += `${indent}</${key}>\n`;
                        } else {
                            resultado += `${indent}<${key}>${escapeXML(item.toString())}</${key}>\n`;
                        }
                    }
                } else {
                    resultado += `${indent}<${key}>${escapeXML(value.toString())}</${key}>\n`;
                }
            }

            return resultado;
        };

        xml += procesarObjeto(obj, 1);
        xml += `</${rootName}>`;

        return xml;
    } catch (error) {
        throw new ArcaError(
            'Error al convertir objeto a XML',
            'XML_CONVERSION_ERROR',
            error instanceof Error ? error.message : String(error),
            error
        );
    }
}

/**
 * Escapa caracteres especiales en XML
 * @param str String a escapar
 * @returns String escapado
 */
export function escapeXML(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

/**
 * Desescapa caracteres XML
 * @param str String a desescapar
 * @returns String desescapado
 */
export function unescapeXML(str: string): string {
    return str
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'");
}

/**
 * Formatea XML con indentación
 * @param xml XML a formatear
 * @returns XML formateado
 */
export function formatearXML(xml: string): string {
    try {
        const PADDING = ' '.repeat(2); // Indentación de 2 espacios
        let formatted = '';
        let indent = 0;

        xml.split(/(?=<)/).forEach((node: string) => {
            if (node.match(/^<\//)) {
                indent--;
            }

            formatted += PADDING.repeat(indent) + node + '\n';

            if (node.match(/^<[^\/].*[^\/]>$/) && !node.startsWith('</')) {
                indent++;
            }
        });

        return formatted.trim();
    } catch (error) {
        console.error('❌ Error al formatear XML:', error);
        return xml;
    }
}

/**
 * Verifica si un string es XML válido
 * @param str String a verificar
 * @returns true si es XML válido
 */
export function esXMLValido(str: string): boolean {
    try {
        const regex = /^\s*<\?xml\s+version=["'][^"']*["'].*\?>/i;
        return regex.test(str) || (str.trim().startsWith('<') && str.trim().endsWith('>'));
    } catch (error) {
        return false;
    }
}

/**
 * Extrae todas las etiquetas de un XML
 * @param xml XML a parsear
 * @returns Array de nombres de etiquetas
 */
export function extraerEtiquetasXML(xml: string): string[] {
    try {
        const regex = /<([a-zA-Z0-9_-]+)[\s/>]/g;
        const matches = [...xml.matchAll(regex)];
        return [...new Set(matches.map(match => match[1]))];
    } catch (error) {
        console.error('❌ Error al extraer etiquetas XML:', error);
        return [];
    }
}

/**
 * Cuenta ocurrencias de una etiqueta en XML
 * @param xml XML a analizar
 * @param tagName Nombre de la etiqueta
 * @returns Número de ocurrencias
 */
export function contarEtiquetasXML(xml: string, tagName: string): number {
    try {
        const regex = new RegExp(`<${tagName}[^>]*>`, 'g');
        const matches = xml.match(regex);
        return matches ? matches.length : 0;
    } catch (error) {
        console.error(`❌ Error al contar etiquetas ${tagName}:`, error);
        return 0;
    }
}