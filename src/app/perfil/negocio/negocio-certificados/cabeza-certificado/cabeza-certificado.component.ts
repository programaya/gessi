import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-cabeza-certificado',
    imports: [MatCardModule],
    templateUrl: './cabeza-certificado.component.html',
    styleUrl: './cabeza-certificado.component.scss'
})
export class CabezaCertificadoComponent {

    constructor(
        public themeService: CustomizerSettingsService
    ) {}



}