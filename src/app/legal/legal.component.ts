// legal.component.ts
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CustomizerSettingsService } from '../perfil/customizer-settings/customizer-settings.service';
import { isPlatformBrowser, NgIf } from '@angular/common';
import { PdfViewerComponent } from '@serv/pdf-viewer/pdf-viewer.component';

@Component({
  selector: 'app-legal-page',
  imports: [
    RouterLink,
    RouterOutlet,
    MatCardModule,
    MatMenuModule,
    MatButtonModule,
    RouterLinkActive,
    PdfViewerComponent,
    NgIf
  ],
//  providers: [CustomizerSettingsService],
  templateUrl: './legal.component.html',
  styleUrl: './legal.component.scss'
})
export class LegalComponent {
  pdfUrl = 'pdf/documento.pdf'; // URL del PDF

  constructor(
    public themeService: CustomizerSettingsService
  ) {}

}