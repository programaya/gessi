import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-info-certificado',
    imports: [MatCardModule],
    templateUrl: './info-certificado.component.html',
    styleUrl: './info-certificado.component.scss'
})
export class InfoCertificadoComponent {

    constructor(
        public themeService: CustomizerSettingsService
    ) {}

 

}