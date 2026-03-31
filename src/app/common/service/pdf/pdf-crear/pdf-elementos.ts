import { inject, Injectable } from '@angular/core';
import { PDFPage, rgb, StandardFonts, Color, PDFDocument } from 'pdf-lib';
import { mm2pt, pt2mm, NAMED_COLORS } from './utils/page-size';
import { EstructuraJSON, RamaColumna, TroncoGeneral, TroncoTabla } from './models/json-estructura.model';
import { PdfImageService } from '@serv/bajaImagen/pdfImage.service';
import { firstValueFrom, Observable } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class ElementosPDFService {

  // paginacion
  itemsPorPagina = 10;
  itemActual = 0;
  paginaActual = 1;
  totalPaginas = 1;
  totalItems = 0;

  constructor(
    private _pdfImageService: PdfImageService
  ) { }

  async armadoElementos(
    estructura: TroncoGeneral | RamaColumna,
    page: PDFPage,
    pdfDoc: PDFDocument,
    dataPDF?: any,
    opciones?: {
      tabla?: TroncoTabla,
      xPosicion?: number,
      fila?: number,
      renglon?: number
    }): Promise<void> {

    const { tabla, xPosicion, fila, renglon } = opciones || {};

    if (estructura.elementos) {
      // 1. Ordenar los Elementos por orden  
      await this._ordenarEstructura(estructura);

      // 2. Procesar los elementos
      for (const elemento of estructura.elementos) {

        switch (elemento.tipo) {
          case 'texto':
            await this.renderizarTexto(page, elemento, tabla, fila, renglon, dataPDF);
            break;
          case 'numero':
            await this.renderizarNumero(page, elemento, tabla, xPosicion, fila, renglon, dataPDF);
            break;
          case 'fecha':
            await this.renderizarFecha(page, elemento, tabla, fila, renglon, dataPDF);
            break;
          case 'linea':
            await this.renderizarLinea(page, elemento);
            break;
          case 'rectangulo':
            await this.renderizarRectangulo(page, elemento);
            break;
          case 'imagen':
            await this.renderizarImagen(page, elemento, pdfDoc, tabla, fila, dataPDF);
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

  async renderizarTexto(page: PDFPage, elemento: any, tabla?: TroncoTabla, fila: number = 0, renglon: number = 0, dataPDF?: any): Promise<void> {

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
      yElemento = tabla.y + tabla.alturaFila + (tabla.alturaFila * renglon) - baseTexto

      console.log("yElemento calculado en tabla", yElemento)
      console.log("renglon", renglon)
      console.log("fila", fila)
    }

    const x = mm2pt(elemento.x);
    const y = height - mm2pt(yElemento)

    if (!dato || dato.trim() === '') {
      console.warn('El contenido del texto está vacío. No se dibujará nada.');
      return;
    }

    // Dato de Texto
    let textoAjustado = dato

    if (dataPDF) {    // en produccion
      textoAjustado = this.reemplazarMarcadores(dato, dataPDF, fila);

      if (elemento.longitud && elemento.longitud > 0) {
        console.log('Ajustando contenido al largo máximo de', elemento.longitud);
        if (textoAjustado.length > elemento.longitud) {
          textoAjustado = textoAjustado.substring(0, elemento.longitud);
          console.log('Contenido recortado a:', textoAjustado);
        }
      }

    } else {      // en diseño
      if (this._tieneMarcador(textoAjustado)) {
        textoAjustado = this._generarCaracteres(elemento.longitud || 20, 'X');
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

  async renderizarNumero(page: PDFPage, elemento: any, tabla?: TroncoTabla, xPosicion?: number, fila: number = 0, renglon: number = 0, dataPDF?: any): Promise<void> {

    const width = page.getWidth();
    const height = page.getHeight();
    let { dato,
      fuente,
      tamanoFuente,
      color,
      colorNegativo } = elemento;

    // 1. Validar valor numérico        
    if (!dataPDF) { // Llamado desde diseño
      if (this._tieneMarcador(dato)) {
        dato = 0 // forzar 0 en diseño si hay marcador
      }

    } else {
      // Aplicar reemplazo de marcadores para obtener la cadena final
      // Antes de intentar parsearla como número
      let textoFinal = this.reemplazarMarcadores(dato, dataPDF, fila);

      // Ahora extraer el valor numérico de la cadena resultante
      // Usamos una expresión regular para encontrar números (incluyendo decimales y signos)
      // Esta regex busca: opcionalmente un signo '-', seguido de dígitos, opcionalmente un punto y más dígitos
      const numeroRegex = /(-?\d+\.?\d*)/;
      const match = textoFinal.match(numeroRegex);

      if (match) {
        // Tomar el primer número encontrado en la cadena
        dato = parseFloat(match[1]); // Usar parseFloat para manejar decimales
        console.log("Valor numérico extraído:", dato, "de la cadena:", textoFinal);
      } else {
        // Si no se encuentra un número en la cadena, usar 0 como fallback
        console.warn("No se pudo extraer un valor numérico de:", textoFinal, "Usando 0.");
        dato = 0;
      }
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
      elemento.cerosIzquierda || 0,
      elemento.miles !== undefined ? elemento.miles : true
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
      yElemento = tabla.y + tabla.alturaFila + (tabla.alturaFila * renglon) - baseTexto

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

  async renderizarFecha(
    page: PDFPage,
    elemento: any,
    tabla?: TroncoTabla,
    fila: number = 0,
    renglon: number = 0,
    dataPDF?: any
  ): Promise<void> {

    const height = page.getHeight();
    let { dato, fuente, tamanoFuente, color } = elemento;

    // 1. Validar y obtener valor de fecha
    let fechaValor: Date | null = null;

    if (!dataPDF) {
      // Modo diseño: si hay marcador, mostrar placeholder o fecha actual
      if (this._tieneMarcador(dato)) {
        fechaValor = new Date(); // Preview con fecha actual
      } else {
        fechaValor = new Date(dato);
      }
    } else {
      // Modo generación: reemplazar marcadores primero
      const textoReemplazado = this.reemplazarMarcadores(dato, dataPDF, fila);

      // Intentar parsear a Date
      fechaValor = this._parsearFecha(textoReemplazado);
    }

    // Si no hay fecha válida, no renderizar (o mostrar placeholder si se desea)
    if (!fechaValor || isNaN(fechaValor.getTime())) {
      // if (elemento.mostrarPlaceholder !== false) {
      //   fechaValor = new Date(); // Fallback a fecha actual
      // } else {
      return;
      //     }
    }

    // 2. Formatear fecha según configuración
    const textoFecha = this.formatearFecha(
      fechaValor,
      elemento.formato || 'DD/MM/YYYY',
      elemento.locale || 'es-AR'
    );

    // 3. Medir texto para alineación
    const font = await page.doc.embedFont(fuente || StandardFonts.Helvetica);
    const textWidth = font.widthOfTextAtSize(textoFecha, tamanoFuente);
    const textHeight = font.heightAtSize(tamanoFuente);

    // 4. Calcular posiciones X e Y
    let yElemento = elemento.y;
    let xElemento = 0;

    if (tabla) {
      const baseTexto = (tabla.alturaFila - pt2mm(textHeight)) / 2;
      yElemento = tabla.y + tabla.alturaFila + (tabla.alturaFila * renglon) - baseTexto;

      if (elemento.alinearDerecha) {
        xElemento = mm2pt(elemento.xPosicion || tabla.x + tabla.ancho) - textWidth;
        xElemento = Math.max(0, xElemento);
      } else {
        xElemento = mm2pt(elemento.x);
      }
    } else {
      if (elemento.alinearDerecha) {
        xElemento = mm2pt(elemento.margenDerecho) - textWidth;
        xElemento = Math.max(0, xElemento);
      } else {
        xElemento = mm2pt(elemento.x);
      }
    }

    const x = xElemento;
    const y = height - mm2pt(yElemento);

    // 5. Dibujar texto
    page.drawText(textoFecha, {
      x: x,
      y: y,
      size: tamanoFuente,
      font: font,
      color: this.toPdfColor(color),
    });
  }

  async renderizarLinea(page: PDFPage, elemento: any): Promise<void> {

    const width = page.getWidth();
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

  async renderizarImagen(page: PDFPage, elemento: any, pdfDoc: PDFDocument, tabla?: TroncoTabla, fila: number = 0, dataPDF?: any): Promise<void> {

    console.log("renderizarImagen", elemento)
    console.log("dataPDF", dataPDF)
    // 1. Validar dato
    let rutaImagen = elemento.ruta
    if (!dataPDF) { // Llamado desde diseño
      if (this._tieneMarcador(rutaImagen)) {
        rutaImagen = 'images/coming-soon/coming-soon.png' // forzar imagen vacia
      }
    } else {
      rutaImagen = this.reemplazarMarcadores(rutaImagen, dataPDF, fila);
    }

    console.log("rutaImagen =", rutaImagen)

    let imagenBytes: Uint8Array;
    // 2. Cargar imagen
    if (this._isFirebaseStorageUrl(rutaImagen)) {
      // Si es una URL de Firebase Storage, obtener la imagen procesada
      imagenBytes = await this._pdfImageService.getImageForPDF(rutaImagen);

    } else if (rutaImagen == 'comprobante.qr') {

      console.log("QRRRRRRRRRRRRR", dataPDF)

      imagenBytes = dataPDF.qr;


    } else {
      // Si no es una URL de Firebase Storage, cargar la imagen local
      imagenBytes = await this.loadImageAsBytes(rutaImagen);

    }

    // 3. Incrustar imagen en el documento (detecta formato automáticamente)
    const embeddedImage = await this.embedImageFromBytes(pdfDoc, imagenBytes);
    //    console.log("embeddedImage", embeddedImage)

    // 4. Obtener tamaño de la página para coordenadas
    const height = page.getHeight();
    const width = page.getWidth();

    const x = mm2pt(elemento.x);
    const y = height - mm2pt(elemento.y);


    console.log("imagen a incluir>>>>>>", embeddedImage)

    // 5. Dibujar la imagen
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
    // 🔹 Caso 1: Data URL (Base64) - ej: "data:image/png;base64,iVBORw0KG..."
    if (url.startsWith('data:image')) {
      const base64Data = url.split(',')[1];
      if (!base64Data) {
        throw new Error('Data URL inválida: no se encontraron datos base64');
      }
      // Decodificar base64 a Uint8Array
      const binaryString = atob(base64Data);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes;
    }

    // 🔹 Caso 2: Blob URL - ej: "blob:https://..."
    if (url.startsWith('blob:')) {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch blob URL: ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      return new Uint8Array(arrayBuffer);
    }

    // 🔹 Caso 3: URL HTTP/HTTPS normal
    try {
      const response = await fetch(url, {
        mode: 'cors', // ← Importante para recursos externos
        credentials: 'omit'
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      return new Uint8Array(arrayBuffer);

    } catch (error) {
      // 🔹 Fallback: Intentar cargar como imagen local (para desarrollo)
      if (url.startsWith('/assets/') || url.startsWith('assets/')) {
        // En Angular, los assets se sirven desde la raíz
        const normalizedUrl = url.startsWith('assets/') ? `/${url}` : url;
        const response = await fetch(normalizedUrl);
        if (!response.ok) {
          throw new Error(`No se pudo cargar la imagen local: ${url}`);
        }
        return new Uint8Array(await response.arrayBuffer());
      }

      // Re-lanzar el error original si no hay fallback
      throw error;
    }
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
    cerosIzquierda: number = 0,
    miles: boolean = true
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
    let enteroConPuntos = ''
    if (miles) {
      enteroConPuntos = enteroConCeros.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    } else {
      enteroConPuntos = enteroConCeros;
    }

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

  /**
   * Obtiene el valor de una variable anidada a partir de una ruta de propiedad en formato de puntos.
   * @param obj El objeto en el que buscar.
   * @param path La ruta de la propiedad (por ejemplo, 'cliente.nombre').
   * @returns El valor encontrado o undefined si no se encuentra.
   */
  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }


  /**
   * Reemplaza marcadores en una cadena de texto con valores de un objeto de datos.
   * Soporta marcadores simples ({{titulo}}), anidados ({{cliente.nombre}}) y de arrays ({{productos.nombre}}).
   * IMPORTANTE: Ahora reemplaza SOLO los marcadores {{...}}, dejando el texto circundante intacto.
   * @param template La cadena de texto con marcadores (ej: "Hola {{nombre}}, tienes {{cantidad}} mensajes.").
   * @param dataPDF El objeto de datos que contiene los valores.
   * @param arrayIndex El índice del array a leer (solo para marcadores de arrays).
   * @returns La cadena de texto con los marcadores reemplazados por sus valores, o el texto original si falta algún valor.
   */
  reemplazarMarcadores(template: string, dataPDF: any, arrayIndex: number = 0): string {
    // Validación temprana
    if (!template || typeof template !== 'string') return template;

    // Expresión regular global para encontrar TODOS los marcadores {{...}} en la cadena
    // 'g' flag es crucial para encontrar todas las coincidencias, no solo la primera
    const markerRegex = /{{\s*([^{}]+)\s*}}/g;

    console.log("arrayIndex en reemplazarMarcadores:", arrayIndex);

    // Usamos template.replace(regex, replacerFunction) para procesar cada coincidencia
    // 'match' es la cadena completa encontrada (ej: "{{ numero }}")
    // 'marker' es el grupo capturado, es decir, el contenido interno sin llaves (ej: "numero ")
    return template.replace(markerRegex, (match, marker) => {
      const trimmedMarker = marker.trim(); // Limpiar espacios internos (ej: "numero")

      // Dividir el marcador en partes para identificar posibles estructuras anidadas o arrays
      const partes = trimmedMarker.split('.');
      const primeraParte = partes[0];

      // --- Lógica para Arrays ---
      // Verificar si la primera parte del marcador corresponde a un array en dataPDF
      if (dataPDF && dataPDF[primeraParte] && Array.isArray(dataPDF[primeraParte]) && dataPDF[primeraParte].length > 0) {
        const arrayData = dataPDF[primeraParte];
        const propertyPath = partes.slice(1).join('.'); // Ruta de la propiedad dentro del objeto del array (ej: "nombre" de "productos.nombre")

        // Verificar que el índice del array sea válido
        if (arrayIndex >= 0 && arrayIndex < arrayData.length) {
          const item = arrayData[arrayIndex]; // Obtener el objeto en el índice específico del array
          // Buscar el valor anidado dentro de ese objeto individual del array
          const valorDelArray = this.getNestedValue(item, propertyPath);
          // Devolver el valor encontrado o dejar el marcador original si no se encuentra
          return valorDelArray != null ? String(valorDelArray) : match;
        } else {
          // Si el índice está fuera de rango, dejar el marcador original
          console.warn(`Índice de array fuera de rango (${arrayIndex}) para '${primeraParte}'. Marcador mantenido: ${match}`);
          return match;
        }
      }

      // --- Lógica para Marcadores No-Array (Objetos normales) ---
      // Si no es un array, buscar la propiedad directamente en el objeto dataPDF
      const valorNormal = this.getNestedValue(dataPDF, trimmedMarker);
      // Devolver el valor encontrado o dejar el marcador original si no se encuentra
      return valorNormal != null ? String(valorNormal) : match;
    });
  }

  /**
   * Busca un array en un objeto y devuelve su longitud.
   * @param obj El objeto en el que buscar el array.
   * @returns La longitud del array encontrado, o 0 si no se encuentra ningún array.
  */
  getArrayLength(obj: any): number {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        if (Array.isArray(value)) {
          return value.length;
        }
      }
    }
    return 0; // Devolver 0 si no se encuentra ningún array
  }

  private _tieneMarcador(texto: string): boolean {
    if (typeof texto !== 'string') return false;
    return /\{\{[^}]*\}\}/.test(texto);
  }

  private _isFirebaseStorageUrl(input: string): boolean {
    // Verifica si es una URL completa de Firebase Storage
    return input.startsWith('https://') &&
      input.includes('firebasestorage.googleapis.com');
  }

  private _generarCaracteres(
    longitud: number,
    caracter: string = "x"
  ): string {
    if (longitud < 0) {
      throw new Error("La longitud debe ser un número positivo");
    }
    if (caracter.length !== 1) {
      throw new Error("El carácter debe ser de 1 solo caracter");
    }
    return caracter.repeat(longitud);
  }

  // ———————————————————————————————————————————————————————
  // 🎨 Helper: De fecha
  // ———————————————————————————————————————————————————————
  private _parsearFecha(input: any): Date | null {
    if (!input) return null;

    // Si ya es Date, retornar
    if (input instanceof Date) {
      return isNaN(input.getTime()) ? null : input;
    }

    // Si es string, intentar parsear
    if (typeof input === 'string') {
      // Formato ISO o timestamp numérico como string
      if (/^\d{4}-\d{2}-\d{2}/.test(input) || /^\d+$/.test(input)) {
        const date = new Date(input);
        return isNaN(date.getTime()) ? null : date;
      }
      // Formato DD/MM/YYYY
      if (/^\d{2}\/\d{2}\/\d{4}/.test(input)) {
        const [d, m, y] = input.split('/').map(Number);
        const date = new Date(y, m - 1, d);
        return isNaN(date.getTime()) ? null : date;
      }
    }

    // Fallback: intentar con constructor Date genérico
    const date = new Date(input);
    return isNaN(date.getTime()) ? null : date;
  }

  /**
 * Formatea una fecha según el formato especificado.
 * Formatos soportados: 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 
 * 'DD/MM/YY', 'LARGO' (ej: "29 de marzo de 2026"), 'HORA' (HH:mm), etc.
 */
  formatearFecha(
    fecha: Date,
    formato: string = 'DD/MM/YYYY',
    locale: string = 'es-AR'
  ): string {

    if (!fecha || isNaN(fecha.getTime())) {
      return '';
    }

    // Caso especial: formato largo con nombre de mes en español
    if (formato === 'LARGO') {
      const meses = [
        'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
        'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
      ];
      const dia = fecha.getDate();
      const mes = meses[fecha.getMonth()];
      const anio = fecha.getFullYear();
      return `${dia} de ${mes} de ${anio}`;
    }

    // Caso especial: solo hora
    if (formato === 'HORA' || formato === 'HH:mm') {
      return fecha.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    }

    // Extraer componentes
    const d = String(fecha.getDate()).padStart(2, '0');
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const y = fecha.getFullYear();
    const yy = String(y).slice(-2);
    const h = String(fecha.getHours()).padStart(2, '0');
    const min = String(fecha.getMinutes()).padStart(2, '0');

    // Reemplazos según formato
    let resultado = formato
      .replace('DD', d)
      .replace('MM', m)
      .replace('YYYY', String(y))
      .replace('YY', yy)
      .replace('HH', h)
      .replace('mm', min);

    return resultado;
  }

}