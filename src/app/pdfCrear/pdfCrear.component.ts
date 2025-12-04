// pdfCrear.component.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../perfil/customizer-settings/customizer-settings.service';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTabsModule } from '@angular/material/tabs';

// Componentes
import { ArbolEstructuraComponent } from './estructura/arbol-estructura.component'; // Importa el nuevo componente

@Component({
    selector: 'app-chat',
    standalone: true,
    imports: [
        RouterLink,
        CommonModule,

        // Material
        MatCardModule,
        MatMenuModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatTabsModule,
        MatIconModule,

        // Componentes
        ArbolEstructuraComponent
    ],
    templateUrl: './pdfCrear.component.html',
    styleUrls: ['./pdfCrear.component.scss']
})
export class PDFCrearComponent {

    constructor(
        public themeService: CustomizerSettingsService
    ) { }
}