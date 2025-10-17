// pdf-viewer.component.ts
import { Component, Input, OnInit, AfterViewInit, ViewChild, ElementRef, PLATFORM_ID, Inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
//import * as printJS from 'print-js';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  template: `
    <div class="pdf-container">
      <canvas #pdfCanvas id="pdf-canvas"></canvas>
      <div class="controls">
        <button (click)="printPdf()">Imprimir</button>
      </div>
      @if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
      }
    </div>
  `,
  styles: [`
    .pdf-container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    canvas {
      max-width: 100%;
      border: 1px solid #ccc;
      background: white;
    }
    .controls {
      margin-top: 10px;
    }
    .error {
      color: red;
    }
  `]
})
export class PdfViewerComponent implements OnInit, AfterViewInit {
  @Input() pdfUrl!: string;
  @ViewChild('pdfCanvas', { static: false }) canvasEl!: ElementRef<HTMLCanvasElement>;
  errorMessage: string | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  async ngOnInit() {}

  async ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        // ✅ Versión correcta del worker
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs`;
        await this.loadAndRenderPdf();
      } catch (error) {
        console.error('Error al cargar PDF.js:', error);
        this.errorMessage = 'Error al inicializar el visor de PDF.';
      }
    }
  }

  async loadAndRenderPdf() {
    try {
      const pdfjsLib = await import('pdfjs-dist');

      console.log('Cargando PDF desde:', this.pdfUrl);

      const loadingTask = pdfjsLib.getDocument(this.pdfUrl);
      const pdf = await loadingTask.promise;

      console.log('PDF cargado. Número de páginas:', pdf.numPages);

      const page = await pdf.getPage(1);
      const scale = 1.5;
      const viewport = page.getViewport({ scale });

      const canvas = this.canvasEl.nativeElement;
      const context = canvas.getContext('2d')!;
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      console.log('Canvas dimensiones:', canvas.width, 'x', canvas.height);

      const renderContext = { canvasContext: context, viewport: viewport };
      await page.render(renderContext).promise;

      console.log('PDF renderizado correctamente.');
    } catch (error) {
      console.error('Error al renderizar el PDF:', error);
      this.errorMessage = 'No se pudo cargar el PDF. Revisa la consola.';
    }
  }

  printPdf() {
    // if (isPlatformBrowser(this.platformId)) {
    //   const canvas = this.canvasEl.nativeElement;
    //   const imgData = canvas.toDataURL('image/png');

    //   printJS({
    //     printable: imgData,
    //     type: 'image',
    //     imageStyle: 'width:100%;height:auto;',
    //     showModal: true,
    //     modalMessage: 'Generando vista de impresión...'
    //   });
    // }
  }
}