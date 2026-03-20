import { Injectable, Inject, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PDFDocument, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import {
  getPageSize,
  PageSizeName,
  mm2pt,
  pt2mm
} from './utils/page-size';
import { EstructuraJSON } from './models/json-estructura.model';
import { DepuracionPDFService } from './pdf-depuracion';
import { ElementosPDFService } from './pdf-elementos';
import { TablaPDFService } from './pdf-tabla';
import { JsonFileService } from './json-file/json-file.service';
import { firstValueFrom, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { forEach } from 'lodash';

@Injectable({
  providedIn: 'root',
})
export class PdfGeneratorService {
  pdfDoc!: PDFDocument;
  page!: PDFPage;

  modoDepuracion = false; // ← Actívalo desde tu componente si quieres reglas

  #regla = inject(DepuracionPDFService);
  #elementos = inject(ElementosPDFService);
  #tabla = inject(TablaPDFService);
  #jsonFileService = inject(JsonFileService); // Inyectar el servicio

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private _http: HttpClient
  ) {
    // Garantizar que solo se use en navegador
    if (!isPlatformBrowser(this.platformId)) {
      throw new Error('PdfGeneratorService solo debe usarse en el navegador (cliente).');
    }
  }

  // Método para cargar JSON desde una URL
  private async _loadJsonFromUrl(url: string): Promise<any> {
    try {
      // Usamos firstValueFrom para convertir el Observable de HttpClient en una Promise
      const data = await firstValueFrom(this._http.get(url));
      return data;
    } catch (error) {
      console.error('Error al cargar el archivo JSON desde la URL:', url, error);
      throw error; // Lanza el error para que pueda ser manejado por el llamador
    }
  }

  async imprimirPDF(urlPlantilla: string, dataParaPDF: any): Promise<Blob> {


    try {
      //? 1. Carga el JSON de la plantilla desde la URL (por ejemplo, 'pdf/precios.json')
      const estructuraJson = await this._loadJsonFromUrl(urlPlantilla);

      // Configurar paginación
      this.#elementos.totalItems = await this.#elementos.getArrayLength(dataParaPDF);
      this.#elementos.itemsPorPagina = estructuraJson.tabla?.maxRowsPerPage || 10;
      this.#elementos.totalPaginas = Math.max(1, Math.ceil(this.#elementos.totalItems / this.#elementos.itemsPorPagina));

      //? 2. Genera el PDF usando la estructura y los datos proporcionados
      const pdfBytes = await this.generar(estructuraJson, false, dataParaPDF);
      const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });

      return pdfBlob;

    } catch (error) {
      console.error('Error en imprimirPDF:', error);
      // Maneja el error adecuadamente (mostrar mensaje al usuario, etc.)
      throw error; // Re-lanzar el error para que el componente pueda manejarlo
    }
  }

  async generar(estructura: EstructuraJSON, debug = true, dataPDF?: any): Promise<Uint8Array> {
    //    console.log('Generando PDF con estructura:', estructura)

    this.modoDepuracion = debug;

    // Validar estructura básica
    if (!estructura || !estructura.general) {
      throw new Error('Estructura JSON inválida o incompleta.');
    }

    console.log("estructura", estructura.general);
    console.log("dataPDF", dataPDF);

    // Establecer datos generales por omisión
    estructura.general.nombre = estructura.general.nombre || 'Reporte';
    estructura.general.tamanoPapel = estructura.general.tamanoPapel || 'A4';
    estructura.general.orientacion = estructura.general.orientacion || 'normal';
    estructura.general.fuente = estructura.general.fuente || 'Courier';
    estructura.general.tamanoFuente = estructura.general.tamanoFuente || 12;
    estructura.general.color = estructura.general.color || '#000000';
    estructura.general.alturaEncabezado = estructura.general.alturaEncabezado || 50;
    estructura.general.alturaPie = estructura.general.alturaPie || 10;

    this.page = await this._crearPagina(estructura);

    // ———————————————————————————————————————————————————————
    // 📐 Modo Depuración: Reglas y Cuadricula
    // ———————————————————————————————————————————————————————

    if (this.modoDepuracion) {
      //  console.log('🛠️ Modo depuración activado: dibujando reglas y cuadrícula');
      console.log("MODO DEPURACION");
      await this.#regla.depuracion(estructura, this.page);
    }

    for (this.#elementos.paginaActual = 1; this.#elementos.paginaActual <= this.#elementos.totalPaginas; this.#elementos.paginaActual++) {

      if (this.#elementos.paginaActual > 1) {
        this.page = await this._agregarPagina(this.pdfDoc, estructura); // sin plantilla

      }

      // Configurar índices para paginación
      this.#elementos.itemActual = (this.#elementos.paginaActual - 1) * this.#elementos.itemsPorPagina;
      const finItem = Math.min(this.#elementos.itemActual + this.#elementos.itemsPorPagina, this.#elementos.totalItems);

      // ———————————————————————————————————————————————————————
      // 🖼️ Renderizado de Elementos Generales
      // ———————————————————————————————————————————————————————   
      await this.#elementos.armadoElementos(estructura.general, this.page, this.pdfDoc, dataPDF);

      // ———————————————————————————————————————————————————————
      // 📊 Renderizado de Tabla
      // ———————————————————————————————————————————————————————    
      await this.#tabla.armadoTabla(estructura, this.page, this.pdfDoc, dataPDF);
    }
    // ———————————————————————————————————————————————————————
    // 📤 Guardar y devolver PDF final
    // ———————————————————————————————————————————————————————  
    return await this.pdfDoc.save();
  }

  // ———————————————————————————————————————————————————————
  // 📄 Crear Pagina con o sin plantilla
  // ———————————————————————————————————————————————————————

  private async _crearPagina(
    estructura: EstructuraJSON
  ): Promise<PDFPage> {
    // const archivoRaw = estructura.general?.archivo;

    // // 🔄 ¿Hay plantilla?
    // let plantillaPdf: PDFDocument | null = null;
    // if (archivoRaw && this._esPdfValido(archivoRaw)) {
    //   const arrayBuffer = this._toArrayBuffer(archivoRaw);
    //   plantillaPdf = await PDFDocument.load(arrayBuffer);
    //   console.log('✅ Plantilla cargada');
    // }

    // 🆕 Siempre creamos un PDF nuevo (para control total de tamaño/multipágina)
    this.pdfDoc = await PDFDocument.create();

    // ⚙️ Configurar metadata
    await this._configurarDocumento(estructura);

    // 📄 Crear primera página (con o sin plantilla)
    // if (plantillaPdf) {
    //   this.page = await this._agregarPaginaConPlantilla(this.pdfDoc, estructura, plantillaPdf);
    // } else {
    this.page = await this._agregarPagina(this.pdfDoc, estructura); // sin plantilla
    // }

    // ⚙️ Configuracion General - CON MAPEO DE FUENTES
    const convertedFont = this.convertirFuente(estructura.general.fuente);
    const generalFont = await this.pdfDoc.embedFont(this.getFontByString(convertedFont));
    const fontColor = estructura.general.color;
    // this.page.setFont(generalFont);
    // this.page.setFontSize(estructura.general.tamanoFuente);
    // this.page.setFontColor(rgb(fontColor[0], fontColor[1], fontColor[2]));

    return this.page;
  }

  // ———————————————————————————————————————————————————————
  // 🔍 Helper: Conversión de fuente
  // ———————————————————————————————————————————————————————
  private convertirFuente(fuente: string): string {
    // Convertir el formato 'StandardFonts.Courier' al formato 'Courier'
    if (fuente && fuente.startsWith('StandardFonts.')) {
      let nombreFuente = fuente.replace('StandardFonts.', '');
      // Ajustar nombres especiales
      if (nombreFuente === 'TimesRomanBold') nombreFuente = 'Times-Bold';
      if (nombreFuente === 'TimesRomanItalic') nombreFuente = 'Times-Italic';
      if (nombreFuente === 'TimesRomanBoldItalic') nombreFuente = 'Times-BoldItalic';
      return nombreFuente;
    }
    return fuente;
  }

  // ———————————————————————————————————————————————————————
  // 🔍 Helper: Obtener fuente por string
  // ———————————————————————————————————————————————————————
  private getFontByString(fontName: string) {
    // Mapeo de strings a StandardFonts
    const fontMap: { [key: string]: any } = {
      'Helvetica': StandardFonts.Helvetica,
      'Helvetica-Bold': StandardFonts.HelveticaBold,
      'Helvetica-Oblique': StandardFonts.HelveticaOblique,
      'Helvetica-BoldOblique': StandardFonts.HelveticaBoldOblique,
      'Times-Roman': StandardFonts.TimesRoman,
      // 'Times-Bold': StandardFonts.TimesBold,
      // 'Times-Italic': StandardFonts.TimesItalic,
      // 'Times-BoldItalic': StandardFonts.TimesBoldItalic,
      'Courier': StandardFonts.Courier,
      'Courier-Bold': StandardFonts.CourierBold,
      'Courier-Oblique': StandardFonts.CourierOblique,
      'Courier-BoldOblique': StandardFonts.CourierBoldOblique,
      'Symbol': StandardFonts.Symbol,
      'ZapfDingbats': StandardFonts.ZapfDingbats,
    };

    // Devolver la fuente correspondiente o Helvetica por defecto
    return fontMap[fontName] || StandardFonts.Helvetica;
  }

  private async _agregarPagina(
    pdfDoc: PDFDocument,
    estructura: EstructuraJSON
  ): Promise<PDFPage> {
    const sizePapel = getPageSize(estructura.general.tamanoPapel as PageSizeName,
      estructura.general.orientacion);

    if (!sizePapel) {
      throw new Error(`Tamaño de papel desconocido: ${estructura.general.tamanoPapel}`);
    }

    const page = pdfDoc.addPage(sizePapel);

    return page;
  }

  // private async _agregarPaginaConPlantilla(
  //   pdfDoc: PDFDocument,
  //   estructura: EstructuraJSON,
  //   plantillaPdf: PDFDocument
  // ): Promise<PDFPage> {

  //   // 1️⃣ Determinar tamaño objetivo según estructura
  //   const targetSize = getPageSize(estructura.general.tamanoPapel as PageSizeName,
  //     estructura.general.orientacion);

  //   if (!targetSize) {
  //     throw new Error(`Tamaño de papel desconocido: ${estructura.general.tamanoPapel}`);
  //   }

  //   const targetWidth = targetSize[0];
  //   const targetHeight = targetSize[1];

  //   // 2️⃣ Crear página nueva con el tamaño deseado
  //   const page = pdfDoc.addPage([targetWidth, targetHeight]);

  //   // 3️⃣ Tomar la primera página de la plantilla como fondo
  //   const plantillaPage = plantillaPdf.getPage(0);
  //   const { width, height } = plantillaPage.getSize()
  //   const tplWidth = width;
  //   const tplHeight = height

  //   // 4️⃣ Dibujar la plantilla escalada y centrada en la nueva página

  //   // Calcula el factor de escala
  //   const scaleX = targetWidth / tplWidth;
  //   const scaleY = targetHeight / tplHeight

  //   // Aplica el nuevo tamaño a la plantilla
  //   plantillaPage.setSize(targetWidth, targetHeight);

  //   // Escala el contenido de la plantilla a la nueva dimensión de página
  //   plantillaPage.scaleContent(scaleX, scaleY);

  //   // Centrar el escalado contenido en la nueva pagina
  //   const scaledDiff = {
  //     width: Math.round(targetWidth - scaleX * tplWidth),
  //     height: Math.round(targetHeight - scaleY * tplHeight)
  //   };

  //   page.translateContent(Math.round(scaledDiff.width / 2), Math.round(scaledDiff.height / 2));

  //   return page;

  // }

  // ———————————————————————————————————————————————————————
  // ⚙️ Inicializar Datos Generales
  // ———————————————————————————————————————————————————————
  // private async inicializarDatosGenerales(pdfDoc: PDFDocument, estructura: EstructuraJSON): Promise<void> {
  //   const general = estructura.general || {};

  //   // 🔍 ¿Hay un archivo existente para modificar?
  //   const archivoRaw = general.archivo;

  //   if (archivoRaw && this._esPdfValido(archivoRaw)) {
  //     // 📄 Cargar y modificar PDF existente
  //     const arrayBuffer = this._toArrayBuffer(archivoRaw);
  //     pdfDoc = await PDFDocument.load(arrayBuffer);
  //     console.log('Modificando PDF existente:', pdfDoc.getPageCount(), 'páginas');
  //   } else {
  //     // 🆕 Crear nuevo PDF
  //     pdfDoc = await PDFDocument.create();
  //   }

  // }

  // ———————————————————————————————————————————————————————
  // ⚙️ Configurar metadata (igual que antes)
  // ———————————————————————————————————————————————————————
  private async _configurarDocumento(estructura: EstructuraJSON): Promise<void> {
    // Titulo
    this.pdfDoc.setTitle(estructura.general.nombre);
    this.pdfDoc.setAuthor('DiPS - GESSI');
    this.pdfDoc.setCreator('ProgramaYa');
    this.pdfDoc.setCreationDate(new Date());
  }

  // ———————————————————————————————————————————————————————
  // 🔍 Helper
  // ———————————————————————————————————————————————————————

  // Validar si el campo `archivo` contiene un PDF válido
  private _esPdfValido(data: any): boolean {
    if (!data) return false;

    // Aceptamos: Uint8Array, ArrayBuffer, o Array<number> (JSON-safe)
    if (data instanceof Uint8Array) return true;
    if (data instanceof ArrayBuffer) return true;
    if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'number') {
      // Verificación ligera: PDF empieza con %PDF-
      if (data.length >= 5) {
        const header = String.fromCharCode(...data.slice(0, 5));
        return header === '%PDF-';
      }
    }
    return false;
  }

  // Convertir a ArrayBuffer (pdf-lib lo requiere)
  private _toArrayBuffer(data: any): ArrayBuffer {
    if (data instanceof ArrayBuffer) return data;
    if (data instanceof Uint8Array) return data.buffer;
    if (Array.isArray(data)) return new Uint8Array(data).buffer;
    throw new Error('Formato de archivo no soportado. Se espera Uint8Array, ArrayBuffer o number[].');
  }

  // pdf-generator.service.ts → dentro de la clase PdfGeneratorService
  public async getPreviewBlob(estructura: EstructuraJSON, modoDepuracion: boolean): Promise<Blob> {
    const pdfBytes = await this.generar(estructura, modoDepuracion); // genera el Uint8Array
    return new Blob([pdfBytes], { type: 'application/pdf' });
  }
}
// ———————————————————————————————————————————————————————
// 🖼️ Renderizado (placeholders — reemplázalos con tu lógica real)
// ———————————————————————————————————————————————————————
// ———————————————————————————————————————————————————————
// 🔄 Helper
// ———————————————————————————————————————————————————————
// ———————————————————————————————————————————————————————
// 🎨 Helper:
// ———————————————————————————————————————————————————————