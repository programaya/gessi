// src/app/pdf-viewer/pdf-viewer-loader.component.ts
import { Component, Input, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { NgComponentOutlet } from '@angular/common';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [NgIf, NgComponentOutlet],
  template: `
    @if (isBrowser && actualComponent) {
      <ng-container
        *ngComponentOutlet="actualComponent; inputs: { pdfData: pdfData, fileName: fileName }"
      />
    }
  `,
  styles: []
})
export class PdfViewerLoaderComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  protected isBrowser = typeof window !== 'undefined'; // alternativa ligera a isPlatformBrowser

  @Input() pdfData: string | Uint8Array | Blob = '';
  @Input() fileName: string = 'documento.pdf';

  protected actualComponent: any = null;

  

  constructor() {
    console.log("isBrowser", this.isBrowser)
  console.log("pdfData", this.pdfData)
  console.log("fileName", this.fileName)
}



  async ngOnInit() {
    if (this.isBrowser) {
      // ✅ Carga diferida SOLO en el cliente
      const { PdfViewerComponent } = await import('./pdf-viewer.component');
      this.actualComponent = PdfViewerComponent;
    }
  }
}