// src/app/pdf-viewer/pdf-viewer-actual.component.ts
import { Component, Input, OnDestroy, signal } from '@angular/core';
import { PdfViewerModule } from 'ng2-pdf-viewer';

@Component({
  selector: 'app-pdf-viewer-actual',
  standalone: true,
  imports: [PdfViewerModule],
  template: `
    <pdf-viewer
      [src]="safePdfSrc"
      [page]="page()"
      (after-load-complete)="afterLoadComplete($event)"
      style="width: 100%; height: 600px; display: block;"
    ></pdf-viewer>

    <div class="controls">
      <p>Pag.: {{ page() }} de {{ totalPages() }}</p>
      <button (click)="printPDF()">Print PDF</button>
    </div>
  `,
  styles: [`
    .controls {
      margin-top: 10px;
    }
  `]
})
export class PdfViewerComponent implements OnDestroy {
  @Input() pdfData: string | Uint8Array | Blob = '';
  @Input() fileName: string = 'documento.pdf';

  protected page = signal(1);
  protected totalPages = signal(0);
  protected safePdfSrc: string | Uint8Array | undefined = undefined;
  private objectUrl: string | null = null;

  constructor() {
    console.log("archivo datos nombre", this.pdfData)
    console.log("archivo datos", this.processPdfData(this.pdfData))
    this.safePdfSrc = this.processPdfData(this.pdfData);
  }

  ngOnDestroy(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }
  }

  private processPdfData(data: string | Uint8Array | Blob): string | Uint8Array {
    if (typeof data === 'string') {
      return data;
    } else if (data instanceof Blob) {
      this.objectUrl = URL.createObjectURL(data);
      return this.objectUrl;
    } else if (data instanceof Uint8Array) {
      const blob = new Blob([data], { type: 'application/pdf' });
      this.objectUrl = URL.createObjectURL(blob);
      return this.objectUrl;
    }
    return '';
  }

  protected afterLoadComplete(pdf: any): void {
    this.totalPages.set(pdf.numPages);
  }

  protected printPDF(): void {
    if (!this.objectUrl && typeof this.pdfData !== 'string') {
      console.warn('PDF source not available for printing');
      return;
    }

    const printSrc = typeof this.pdfData === 'string' ? this.pdfData : this.objectUrl!;
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.top = '-9999px';
    iframe.style.left = '-9999px';
    iframe.src = printSrc;
    document.body.appendChild(iframe);

    iframe.onload = () => {
      iframe.contentWindow?.print();
      setTimeout(() => document.body.removeChild(iframe), 2000);
    };
  }
}