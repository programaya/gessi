import { inject, Injectable } from '@angular/core';
import { PDFPage, rgb, StandardFonts, Color, PDFDocument } from 'pdf-lib';
import { mm2pt, pt2mm, NAMED_COLORS } from './utils/page-size';
import { EstructuraJSON, RamaColumna, TroncoGeneral, TroncoTabla } from './models/json-estructura.model';
//import { TablaPDFService } from './pdf-tabla';

@Injectable({
  providedIn: 'root',
})
export class ElementosPDFService {

  constructor() { }

  async armadoElementos(
    estructura: TroncoGeneral | RamaColumna,
    page: PDFPage,
    pdfDoc: PDFDocument,
    dataPDF?: any,
    opciones?: {
      tabla?: TroncoTabla,
      xPosicion?: number
    }): Promise<void> {

    const { tabla, xPosicion } = opciones || {};

    if (estructura.elementos) {
      // 1. Ordenar los Elementos por orden  
      await this._ordenarEstructura(estructura);

      // 2. Procesar los elementos
      for (const elemento of estructura.elementos) {

        switch (elemento.tipo) {
          case 'texto':
            await this.renderizarTexto(page, elemento, tabla, dataPDF);
            break;
          case 'numero':
            await this.renderizarNumero(page, elemento, tabla, xPosicion, dataPDF);
            break;
          case 'linea':
            await this.renderizarLinea(page, elemento);
            break;
          case 'rectangulo':
            await this.renderizarRectangulo(page, elemento);
            break;
          case 'imagen':
            await this.renderizarImagen(page, elemento, pdfDoc, tabla);
            break;
        }

      }
    }

  }

  // Función auxiliar para ordenar un array de elementos por el campo 'orden'
  private async _ordenarElementos(elementos: any[]): Promise<void> {
    if (!elementos || !Array.isArray(elementos)) {
      return;
    }

    elementos.sort((a, b) => {
      const ordenA = a.orden !== undefined ? a.orden : Number.MAX_SAFE_INTEGER;
      const ordenB = b.orden !== undefined ? b.orden : Number.MAX_SAFE_INTEGER;
      return ordenA - ordenB;
    });
  }

  // Función principal para ordenar recursivamente todos los elementos en la estructura
  private async _ordenarEstructura(estructura: any): Promise<void> {
    // Si tiene elementos, los ordenamos
    if (estructura.elementos && Array.isArray(estructura.elementos)) {
      this._ordenarElementos(estructura.elementos);
    }
  }

  async renderizarTexto(page: PDFPage, elemento: any, tabla?: TroncoTabla, dataPDF?: any): Promise<void> {

    let yElemento = elemento.y; // cambia se esta en tabla o en general

    const width = page.getWidth();
    const height = page.getHeight();
    const { dato, fuente, tamanoFuente, color, ancho } = elemento;

    if (tabla) {
      console.log("renderizarTexto en tabla", elemento)

      // 1. Medir texto para alineación 
      const font = await page.doc.embedFont(fuente || StandardFonts.Helvetica);
      const textHeight = pt2mm(font.heightAtSize(tamanoFuente || 10));
      // 2. Calcular posición Y centrada en el alto de la fila
      const baseTexto = (tabla.alturaFila - textHeight) / 2
      yElemento = tabla.y + tabla.alturaFila - baseTexto

    }

    const x = mm2pt(elemento.x);
    const y = height - mm2pt(yElemento)

    if (!dato || dato.trim() === '') {
      console.warn('El contenido del texto está vacío. No se dibujará nada.');
      return;
    }

    let textoAjustado = this.reemplazarMarcadores(dato, dataPDF);

    if (elemento.longitud && elemento.longitud > 0) {
      console.log('Ajustando contenido al largo máximo de', elemento.longitud);
      if (textoAjustado.length > elemento.longitud) {
        textoAjustado = textoAjustado.substring(0, elemento.longitud);
        console.log('Contenido recortado a:', textoAjustado);
      }
    }

    page.drawText(textoAjustado, {
      x: x,
      y: y,
      size: tamanoFuente,
      font: await page.doc.embedFont(fuente || StandardFonts.Helvetica),
      color: this.toPdfColor(color),
    });
  }

  async renderizarNumero(page: PDFPage, elemento: any, tabla?: TroncoTabla, xPosicion?: number, dataPDF?: any): Promise<void> {

    const width = page.getWidth();
    const height = page.getHeight();
    const { dato,
      fuente,
      tamanoFuente,
      color,
      colorNegativo } = elemento;

    // 1. Validar valor numérico        
    if (dato == null || isNaN(Number(dato))) {
      console.warn('El valor del número no es válido. No se dibujará nada.');
      return;
    }

    // 2. paso el string a número
    let valor = Number(dato);

    // 3. Preparar color
    const fontColor = (valor < 0 && colorNegativo)
      ? colorNegativo
      : color;

    // 4. Formateo   
    let textoValor = this.formatearNumero(
      valor,
      elemento.decimales,
      elemento.cerosIzquierda || 0
    );

    if (elemento.simbolo) {
      if (elemento.atras) {
        textoValor = textoValor + ' ' + elemento.simbolo;
      } else {
        textoValor = elemento.simbolo + ' ' + textoValor;
      }
    }

    // 5. Medir texto para alineación 
    const font = await page.doc.embedFont(fuente || StandardFonts.Helvetica);
    const fontSize = tamanoFuente;

    const textWidth = font.widthOfTextAtSize(textoValor, tamanoFuente);
    const textHeight = font.heightAtSize(fontSize);

    // 6. Posiciones X e Y
    let yElemento = elemento.y // cambia se esta en tabla o en general
    let xElemento = 0;

    // 7. Alineacion X e Y en tabla  
    if (tabla) {
      const baseTexto = (tabla.alturaFila - pt2mm(textHeight)) / 2
      yElemento = tabla.y + tabla.alturaFila - baseTexto

      console.log("renderizarNumero en tabla", elemento)
      console.log("textWidth", textWidth)

      if (xPosicion) {
        xElemento = mm2pt(xPosicion) - textWidth;
        // Asegurar que no sea negativo
        xElemento = Math.max(0, xElemento);
      } else {
        // Usar la posición X del elemento
        xElemento = mm2pt(elemento.x);
      }

    } else {
      console.log("renderizarNumero general", elemento)
      console.log("textWidth", textWidth)
      xElemento = mm2pt(elemento.margenDerecho) - textWidth;

      // Asegurar que no sea negativo
      xElemento = Math.max(0, xElemento);
      console.log("xElemento", xElemento)

      //  yElemento = height - mm2pt(yElemento);
    }

    const x = xElemento
    const y = height - mm2pt(yElemento)

    console.log("renderizarNumero", { x, y })

    page.drawText(String(textoValor), {
      x: x,
      y: y,
      size: tamanoFuente,
      font: await page.doc.embedFont(fuente || StandardFonts.Helvetica),
      color: this.toPdfColor(fontColor),
    });

  }

  async renderizarLinea(page: PDFPage, elemento: any): Promise<void> {

    const wuidth = page.getWidth();
    const height = page.getHeight();
    const { grosor, color } = elemento;

    const x1 = mm2pt(elemento.x);
    const y1 = height - mm2pt(elemento.y);
    const x2 = mm2pt(elemento.x2);
    const y2 = height - mm2pt(elemento.y2);

    page.drawLine({
      start: { x: x1, y: y1 },
      end: { x: x2, y: y2 },
      color: this.toPdfColor(color),
      thickness: grosor
    });
  }

  async renderizarRectangulo(page: PDFPage, elemento: any): Promise<void> {

    //    const width = page.getWidth();
    const height = page.getHeight();
    //    const { color } = elemento; 

    const x = mm2pt(elemento.x);
    const y = height - mm2pt(elemento.y);
    const ancho = mm2pt(elemento.ancho || 210);
    const alto = mm2pt(elemento.alto || elemento.y);

    page.drawRectangle({
      x: x,
      y: y,
      width: ancho,
      height: alto,
      borderWidth: elemento.bordeGrosor || 0,
      borderColor: this.toPdfColor(elemento.bordeColor),
      color: this.toPdfColor(elemento.colorRelleno) || undefined,
      opacity: elemento.opacidadRelleno || 0.5,
      borderOpacity: elemento.opacidadBorde || 1,
    });
  }

  async renderizarImagen(page: PDFPage, elemento: any, pdfDoc: PDFDocument, tabla?: TroncoTabla): Promise<void> {
    // 1. Cargar imagen como bytes
    const imageBytes = await this.loadImageAsBytes(elemento.ruta);

    // 2. Incrustar imagen en el documento (detecta formato automáticamente)
    const embeddedImage = await this.embedImageFromBytes(pdfDoc, imageBytes);

    // 3. Obtener tamaño de la página para coordenadas
    const height = page.getHeight();
    const width = page.getWidth();

    const x = mm2pt(elemento.x);
    const y = height - mm2pt(elemento.y);

    // const ancho = mm2pt(elemento.ancho);
    // const alto = mm2pt(elemento.alto);

    // 3. Dibujar la imagen
    page.drawImage(embeddedImage, {
      x: x,
      y: y,
      width: elemento.ancho,
      height: elemento.alto,
    });

  }

  // ———————————————————————————————————————————————————————
  // 🎨 Helper: 
  // ———————————————————————————————————————————————————————

  /**
   * Convierte cualquier entrada común de color a un objeto Color válido para pdf-lib.
   * Soporta:
   *   - null / undefined → negro
   *   - {r,g,b} ya normalizado o en 0–255
   *   - string: #RGB, #RRGGBB, #RRGGBBAA, rgb(...), rgba(...), hsl(...), nombres CSS básicos
   *   - [r,g,b] o [r,g,b,a] (0–255 o 0–1)
   */
  public toPdfColor(color: any): Color {
    // 1. Fallback a negro si no hay color
    if (color == null) {
      return rgb(0, 0, 0);
    }

    // 2. Si ya es un objeto Color válido (con r,g,b normalizados)
    if (typeof color === 'object' && 'r' in color && 'g' in color && 'b' in color) {
      const { r, g, b } = color;
      return rgb(
        Math.min(1, Math.max(0, Number(r) || 0)),
        Math.min(1, Math.max(0, Number(g) || 0)),
        Math.min(1, Math.max(0, Number(b) || 0))
      );
    }

    let r = 0, g = 0, b = 0;

    // 3. Procesar según tipo
    if (typeof color === 'string') {
      const str = color.trim();

      // Caso: hex (#RGB, #RRGGBB, #RRGGBBAA)
      const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(str);
      if (hexMatch) {
        let hex = hexMatch[1];
        if (hex.length === 3) {
          hex = hex.split('').map(c => c + c).join(''); // → 6 chars
        }
        // Tomar solo los primeros 6 caracteres (RGB), ignorar AA
        const rgbHex = hex.length === 8 ? hex.slice(0, 6) : hex;
        if (/^[0-9a-f]{6}$/i.test(rgbHex)) {
          r = parseInt(rgbHex.slice(0, 2), 16) / 255;
          g = parseInt(rgbHex.slice(2, 4), 16) / 255;
          b = parseInt(rgbHex.slice(4, 6), 16) / 255;
        } else {
          console.warn(`Parte RGB inválida en hex: "${str}" → usando negro`);
        }
      }
      // Caso: rgb(...) o rgba(...)
      else if (/^rgba?\s*\(/i.test(str)) {
        const match = /^rgba?\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i.exec(str);
        if (match) {
          r = Math.min(255, Math.max(0, parseInt(match[1], 10))) / 255;
          g = Math.min(255, Math.max(0, parseInt(match[2], 10))) / 255;
          b = Math.min(255, Math.max(0, parseInt(match[3], 10))) / 255;
        } else {
          console.warn(`Formato rgb(a) no válido: "${str}" → usando negro`);
        }
      }
      // Caso: nombre de color (básico)
      else {
        const lower = str.toLowerCase();
        const named = NAMED_COLORS[lower];
        if (named) {
          [r, g, b] = named.map(v => v / 255);
        } else {
          console.warn(`Color desconocido: "${str}" → usando negro`);
        }
        // Nota: hsl() se omite porque pdf-lib no lo usa directamente y requiere conversión
        // Si lo necesitas, puedo añadir una función de conversión hsl→rgb.
      }
    }
    // 4. Caso: array [r, g, b] o [r, g, b, a]
    else if (Array.isArray(color)) {
      const [r0, g0, b0] = color.map(v => Number(v));
      if (!isNaN(r0) && !isNaN(g0) && !isNaN(b0)) {
        if (r0 > 1 || g0 > 1 || b0 > 1) {
          // Asumir 0–255
          r = Math.min(255, Math.max(0, r0)) / 255;
          g = Math.min(255, Math.max(0, g0)) / 255;
          b = Math.min(255, Math.max(0, b0)) / 255;
        } else {
          // Asumir 0–1
          r = Math.min(1, Math.max(0, r0));
          g = Math.min(1, Math.max(0, g0));
          b = Math.min(1, Math.max(0, b0));
        }
      } else {
        console.warn('Array de color con valores no numéricos → usando negro:', color);
      }
    } else {
      console.warn('Tipo de color no soportado → usando negro:', typeof color, color);
    }

    // 5. Garantizar rango [0,1] y devolver
    return rgb(
      Math.min(1, Math.max(0, r)),
      Math.min(1, Math.max(0, g)),
      Math.min(1, Math.max(0, b))
    );
  }

  // Función auxiliar para cargar imagen como Uint8Array (ej. desde URL)
  async loadImageAsBytes(url: string): Promise<Uint8Array> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch image: ${res.statusText}`);
    const arrayBuffer = await res.arrayBuffer();
    return new Uint8Array(arrayBuffer);
  }

  async embedImageFromBytes(pdfDoc: PDFDocument, imageBytes: Uint8Array) {
    // Detección automática por *signature* (bytes iniciales)
    if (imageBytes[0] === 0xFF && imageBytes[1] === 0xD8 && imageBytes[2] === 0xFF) {
      // JPEG signature: 0xFF 0xD8 0xFF ...
      return await pdfDoc.embedJpg(imageBytes);
    } else if (
      imageBytes[0] === 0x89 &&
      imageBytes[1] === 0x50 &&
      imageBytes[2] === 0x4E &&
      imageBytes[3] === 0x47
    ) {
      // PNG signature: 0x89 0x50 0x4E 0x47 ...
      return await pdfDoc.embedPng(imageBytes);
    } else {
      throw new Error('Formato de imagen no soportado. Solo PNG y JPG.');
    }
  }

  formatearNumero(
    valor: number | null | undefined,
    decimales: number = 2,
    cerosIzquierda: number = 0
  ): string {

    // Manejar null/undefined/NaN
    if (valor == null || isNaN(valor)) {
      const entero = cerosIzquierda ? '0'.repeat(cerosIzquierda) : '0';
      const parteDecimal = decimales > 0 ? '0'.repeat(decimales) : '';
      return decimales > 0 ? `${entero},${parteDecimal}` : entero;
    }

    //
    const factor = Math.pow(10, decimales);
    const redondeado = Math.round(valor * factor) / factor;
    const esNegativo = redondeado < 0;
    const absValor = Math.abs(redondeado);

    // Separar entero y decimal
    const enteroNum = Math.floor(absValor);
    const enteroStr = enteroNum.toString();

    // Aplicar padding a la parte entera
    const enteroConCeros = cerosIzquierda
      ? enteroStr.padStart(cerosIzquierda, '0')
      : enteroStr;

    // Formatear miles SOLO en la parte entera
    const enteroConPuntos = enteroConCeros.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    // Parte decimal
    let parteDecimal = '';
    if (decimales > 0) {
      const decPart = (absValor - enteroNum).toFixed(decimales).split('.')[1] || '';
      parteDecimal = decPart.padEnd(decimales, '0').slice(0, decimales);
    }

    // Ensamblar
    let resultado = enteroConPuntos;
    if (decimales > 0) {
      resultado += ',' + parteDecimal;
    }

    return esNegativo ? '-' + resultado : resultado;
  }

  reemplazarMarcadores(texto: string, dataPDF?: any): string {
    if (!texto || typeof texto !== 'string') return texto;

    return texto.replace(/\{\{([^}]+)\}\}/g, (match, expr) => {
      const keyPath = expr.trim();
      const valor = this.getValorPorClave(dataPDF, keyPath);
      return valor != null ? String(valor) : ''; // o `match` si quieres mostrar {{clave}} cuando falte
    });
  }

  getValorPorClave(obj: any, keyPath: string): any {
    if (!obj || typeof obj !== 'object' || !keyPath || typeof keyPath !== 'string') {
      return undefined;
    }

    try {
      // Normalizar: reemplazar [ y ] por puntos para tokenizar fácilmente
      // Ej: 'productos[0].nombre' → 'productos.0.nombre'
      let normalized = keyPath
        .replace(/\[/g, '.')
        .replace(/\]/g, '')
        .replace(/\.\./g, '.') // por si hay doble punto
        .replace(/^\./, '')    // eliminar punto inicial
        .replace(/\.$/, '');   // eliminar punto final

      const parts = normalized.split('.').filter(part => part !== '');

      let current: any = obj;
      for (const part of parts) {
        if (current == null) return undefined; // null/undefined → detener

        // Convertir a número si es un índice numérico (ej: '0', '1')
        const key = /^\d+$/.test(part) ? parseInt(part, 10) : part;

        // Acceder: current[key]
        if (typeof current === 'object' && key in current) {
          current = current[key];
        } else {
          return undefined; // ruta no existe
        }
      }

      return current;
    } catch (err) {
      console.error(`Error al acceder a '${keyPath}':`, err);
      return undefined;
    }
  }
}