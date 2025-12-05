import { inject, Injectable } from '@angular/core';
import {
    PDFPage,
    rgb,
    StandardFonts,
    Color,
    PDFFont,
    TextAlignment,
    PDFDocument
} from 'pdf-lib';
import { mm2pt, pt2mm, NAMED_COLORS } from './utils/page-size';
//import { Campo, EstructuraJSON } from './models/json-estructura.model';
import { EstructuraJSON } from './models/json-estructura.model';
import { ElementosPDFService } from './pdf-elementos';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';
import { DomSanitizer } from '@angular/platform-browser';
//import { PdfGeneratorService } from './pdf-editor.service';


@Injectable({
    providedIn: 'root',
})
export class TablaPDFService {

    #elementos = inject(ElementosPDFService);
    //    #pdfGenerador = inject(PdfGeneratorService);

    //    registro: Campo[] = [];

    constructor(

        public themeService: CustomizerSettingsService,
        private sanitizer: DomSanitizer,

    ) { }

    async armadoTabla(estructura: EstructuraJSON, page: PDFPage, pdfDoc: PDFDocument): Promise<void> {

        // Si no hay tabla retorna
        if (this.isEmptyObject(estructura.tabla)) { return }

        const tabla = estructura.tabla;
        const columnas = tabla.columnas;

        await this._dibujaTabla(estructura, page)

        await this._armaRegistro(estructura)

        await this._dibujaColumnas(estructura, page)


    }

    private async _dibujaTabla(estructura: EstructuraJSON, page: PDFPage): Promise<void> {

        const tabla = estructura.tabla;

        // Dibuja Encabezado
        await this.#elementos.renderizarRectangulo(page, {
            x: tabla.x,
            y: tabla.y,
            ancho: tabla.ancho,
            alto: tabla.alturaCabecera,
            colorRelleno: tabla.headerColor,
            opacity: 0.5
        })

        // Dibuja cuerpo tabla
        if (tabla.colorRelleno) {
            await this.#elementos.renderizarRectangulo(page, {
                x: tabla.x,
                y: tabla.y + tabla.alto - tabla.alturaCabecera,
                ancho: tabla.ancho,
                alto: tabla.alto - tabla.alturaCabecera,
                bordeGrosor: tabla.bordeGrosor || 0,
                bordeColor: tabla.bordeColor,
                colorRelleno: tabla.colorRelleno || "",
                opacity: 0.5
            })
        }

        // Dibuja borde derecho
        await this.#elementos.renderizarLinea(page, {
            x1: tabla.x,
            y1: tabla.y,
            x2: tabla.x,
            y2: tabla.y + tabla.alto - tabla.alturaCabecera,
            grosor: 0.5,
            color: tabla.headerColor,
        })

        // Dibuja borde izquierdo
        await this.#elementos.renderizarLinea(page, {
            x1: tabla.x + tabla.ancho,
            y1: tabla.y,
            x2: tabla.x + tabla.ancho,
            y2: tabla.y + tabla.alto - tabla.alturaCabecera,
            grosor: 0.5,
            color: tabla.headerColor,
        })

        // Dibuja borde Inferior
        await this.#elementos.renderizarLinea(page, {
            x1: tabla.x,
            y1: tabla.y + tabla.alto - tabla.alturaCabecera,
            x2: tabla.x + tabla.ancho,
            y2: tabla.y + tabla.alto - tabla.alturaCabecera,
            grosor: 5,
            color: tabla.headerColor,
            opacity: 0.5
        })
    }

    private async _armaRegistro(estructura: EstructuraJSON): Promise<void> {

        const tabla = estructura.tabla;
        const columnas = tabla.columnas;

        // 1. Ordenar primero (mejor semántica: ordenar → luego calcular posiciones)
        // this.registro = [...columnas]
        // .map(col => ({
        //     orden: col.orden,
        //     xInicio: col.x,           // provisorio
        //     xFin: col.x + col.ancho,  // provisorio
        //     ancho: col.ancho,
        //     titulo: col.titulo,
        //     fuente: col.fuente,
        //     tamanoFuente: col.tamanoFuente,
        //     color: col.color,
        //     fondoColumna: col.fondoColumna,                                                                                 
        //     elemento: [...col.elemento],
        // }))
        // .sort((a, b) => (a.orden ?? Infinity) - (b.orden ?? Infinity));

        // // 2. Recalcular posiciones secuenciales (ahora SÍ definitivo)
        // let xActual = tabla.x;
        // for (const campo of this.registro) {
        //     campo.xInicio = xActual;
        //     xActual += campo.ancho;
        //     campo.xFin = xActual;
        // }

    }

    private async _dibujaColumnas(estructura: EstructuraJSON, page: PDFPage): Promise<void> {

        const tabla = estructura.tabla;
        const columnas = tabla.columnas;

        // for (const campo of this.registro) {
        //     // 1. Medir texto para alineación centrada
        //     const font = await page.doc.embedFont(campo.fuente || StandardFonts.Helvetica);
        //     const textWidth = font.widthOfTextAtSize(campo.titulo, campo.tamanoFuente || 10);
        //     const textHeight = font.heightAtSize(campo.tamanoFuente || 10);

        //     const availableWidth = campo.xFin - campo.xInicio;
        //     const centeredX = campo.xInicio + (availableWidth - textWidth) / 2;

        //     // 2. Escribir Titulo
        //     this.#elementos.renderizarTexto(page, {
        //         contenido: campo.titulo,
        //         fuente: campo.fuente,
        //         tamano: campo.tamanoFuente,
        //         color: campo.color,
        //         x: centeredX,
        //         y: tabla.y
        //     })

        //     // 3. linea separacion
        //     await this.#elementos.renderizarLinea(page,{
        //         x1: campo.xFin,
        //         y1: tabla.y, 
        //         x2: campo.xFin,
        //         y2: tabla.y + tabla.alto - tabla.alturaCabecera,   
        //         grosor: 0.5,
        //         color: tabla.headerColor,
        //     })



        // }

    }




    // drawTable(
    //         pages: any[], // ← ¡Array de páginas! (para paginación)
    //         data: Record<string, any>[],
    //         columns: TableColumn[],
    //         options: TableOptions,
    //         toPdfColor: (color: any) => Color // ← Inyecta tu función (reutilizable)
    //     ): { finalY: number; currentPageIndex: number } {

    //     const {
    //         x: startX,
    //         y: startY,
    //         rowHeight = 20,
    //         headerHeight = rowHeight * 1.3,
    //         fontSize = 10,
    //         font = pages[0].getFont?.() || StandardFonts.Helvetica,
    //         boldFont = pages[0].getFont?.() || StandardFonts.HelveticaBold,
    //         headerColor = toPdfColor('#e0e0e0'),
    //         headerTextColor = toPdfColor('black'),
    //         borderColor = toPdfColor('#ccc'),
    //         cellPadding = 4,
    //         maxRowsPerPage = 25, // ajusta según tamaño de página (A4 ≈ 30–35 filas con rowHeight=20)
    //     } = options;

    //     // --- Funciones auxiliares ---
    // Función auxiliar: divide texto en líneas que quepan en un ancho dado
    //     const splitTextToLines = (text: string, width: number, page: any): string[] => {
    //         if (!text) return [''];
    //         const words = text.toString().split(' ');
    //         const lines: string[] = [];
    //         let currentLine = '';

    //         for (const word of words) {
    //         const testLine = currentLine ? `${currentLine} ${word}` : word;
    //         const lineWidth = page.getTextWidth(testLine, { size: fontSize, font });
    //         if (lineWidth <= width - 2 * cellPadding) {
    //             currentLine = testLine;
    //         } else {
    //             if (currentLine) lines.push(currentLine);
    //             currentLine = word;
    //         }
    //         }
    //         if (currentLine) lines.push(currentLine);
    //         return lines;
    //     };

    //     // Función auxiliar: dibuja una celda (soporta multilínea)
    //     const drawCell = (
    //             page: any,
    //             text: string,
    //             x: number,
    //             y: number,
    //             width: number,
    //             height: number,
    //         {
    //         fontSize: fs = fontSize,
    //         font: fnt = font,
    //         color = toPdfColor('black'),
    //         //alignment = 'left' as TextAlignment,
    //         fillColor,
    //         isHeader = false
    //         }: {
    //         fontSize?: number;
    //         font?: PDFFont;
    //         color?: Color;
    //         alignment?: TextAlignment;
    //         fillColor?: Color;
    //         isHeader?: boolean;
    //         }
    //     ) => {
    //         // Dibuja fondo
    //         if (fillColor) {
    //         page.drawRectangle({ x, y, width, height, color: fillColor });
    //         }

    //         // Dibuja borde
    //         page.drawRectangle({
    //         x,
    //         y,
    //         width,
    //         height,
    //         borderWidth: 0.5,
    //         color: borderColor,
    //         });

    //         // Soporte multilínea
    //         const lines = columns.find(c => c.multiline)?.multiline && text.includes('\n')
    //         ? text.split('\n')
    //         : splitTextToLines(text, width, page);

    //         const lineHeight = fs * 1.2;
    //         const totalTextHeight = lines.length * lineHeight;
    //         const startYText = y + (height - totalTextHeight) / 2 + fs * 0.9;

    //         lines.forEach((line, i) => {
    //         let textX = x + cellPadding;
    //         const lineWidth = page.getTextWidth(line, { size: fs, font: fnt });
    //         // if (alignment === 'center') {
    //         //     textX = x + (width - lineWidth) / 2;
    //         // } else if (alignment === 'right') {
    //         //     textX = x + width - cellPadding - lineWidth;
    //         // }

    //         page.drawText(line, {
    //             x: textX,
    //             y: startYText - i * lineHeight,
    //             size: fs,
    //             font: fnt,
    //             color,
    //         });
    //         });
    //     };

    //     // --- INICIO DEL DIBUJADO ---
    //     let currentPageIndex = 0;
    //     let currentY = startY;
    //     let page = pages[currentPageIndex];

    //     // Altura mínima para encabezado + 1 fila (para evitar cortes feos)
    //     const minHeightForOneRow = headerHeight + rowHeight;

    //     // --- 1. Dibujar encabezado (solo si cabe al menos 1 fila después)
    //     if (currentY - minHeightForOneRow < 50) { // margen inferior de seguridad
    //         currentPageIndex++;
    //         page = pages[currentPageIndex];
    //         currentY = page.getHeight() - 50; // nuevo margen superior
    //     }

    //     // Dibujar encabezado
    //     let currentX = startX;
    //     for (const col of columns) {
    //         drawCell(
    //         page,
    //         col.label,
    //         currentX,
    //         currentY - headerHeight,
    //         col.width,
    //         headerHeight,
    //         {
    //             font: boldFont,
    //             color: headerTextColor,
    //             alignment: col.alignment,
    //             fillColor: headerColor,
    //             isHeader: true,
    //         }
    //         );
    //         currentX += col.width;
    //     }
    //     currentY -= headerHeight;

    //     // --- 2. Dibujar filas (con paginación y estilo condicional) ---
    //     for (let rowIndex = 0; rowIndex < data.length; rowIndex++) {
    //         const row = data[rowIndex];

    //         // ¿Cabe la fila actual? (deja espacio para al menos 1 fila)
    //         if (currentY - rowHeight < 50) {
    //         // ¿Límite de filas por hoja alcanzado?
    //         const rowsOnThisPage = rowIndex % maxRowsPerPage;
    //         if (rowsOnThisPage === 0 && rowIndex > 0) {
    //             // Forzar nueva página por límite
    //         } else if (currentY - rowHeight < 50) {
    //             // Forzar nueva página por espacio
    //         } else {
    //             // Cabe → seguir
    //             break;
    //         }

    //         // → Nueva página
    //         currentPageIndex++;
    //         if (!pages[currentPageIndex]) {
    // //                pages[currentPageIndex] = doc.addPage([page.getWidth(), page.getHeight()]);
    //         }
    //         page = pages[currentPageIndex];
    //         currentY = page.getHeight() - 50; // margen superior

    //         // Dibujar encabezado repetido en nueva página (buena práctica)
    //         currentX = startX;
    //         for (const col of columns) {
    //             drawCell(
    //             page,
    //             col.label,
    //             currentX,
    //             currentY - headerHeight,
    //             col.width,
    //             headerHeight,
    //             {
    //                 font: boldFont,
    //                 color: headerTextColor,
    //                 alignment: col.alignment,
    //                 fillColor: headerColor,
    //                 isHeader: true,
    //             }
    //             );
    //             currentX += col.width;
    //         }
    //         currentY -= headerHeight;
    //         }

    //         // --- Dibujar celdas de la fila ---
    //         currentX = startX;
    //         for (const col of columns) {
    //         let value = row[col.key];
    //         let text = value != null ? String(value) : '';
    //         if (col.formatter) text = col.formatter(value, row, rowIndex);

    //         // Estilo condicional
    //         const baseStyle = { textColor: toPdfColor('black'), fillColor: undefined as Color | undefined };
    //         const conditionalStyle = col.style ? col.style(value, row, rowIndex, col) : {};
    //         const style = { ...baseStyle, ...conditionalStyle };

    //         drawCell(
    //             page,
    //             text,
    //             currentX,
    //             currentY - rowHeight,
    //             col.width,
    //             rowHeight,
    //             {
    //             font: style.bold ? boldFont : font,
    //             color: style.textColor,
    //             alignment: col.alignment,
    //             fillColor: style.fillColor,
    //             }
    //         );

    //         currentX += col.width;
    //         }

    //         currentY -= rowHeight;
    //     }

    //     return { finalY: currentY, currentPageIndex };
    // }




    private isEmptyObject(obj: any): boolean {
        return obj != null &&
            typeof obj === 'object' &&
            !Array.isArray(obj) &&
            Object.keys(obj).length === 0;
    }
}


