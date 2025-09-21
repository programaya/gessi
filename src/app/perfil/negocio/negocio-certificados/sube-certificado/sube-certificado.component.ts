import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-sube-certificado',
    imports: [MatCardModule],
    templateUrl: './sube-certificado.component.html',
    styleUrl: './sube-certificado.component.scss'
})
export class SubeCertificadoComponent {

    constructor(
        public themeService: CustomizerSettingsService
    ) {}



}