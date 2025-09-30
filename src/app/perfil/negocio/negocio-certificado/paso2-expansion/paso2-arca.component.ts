import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-pasos2-arca-expansion',
    imports: [MatCardModule, MatButtonModule, MatExpansionModule],
    templateUrl: './paso2-arca.component.html',
    styleUrl: './paso2-arca.component.scss'
})
export class Pasos2ArcaComponent {

    // Expansion Panel
    panelOpenState = false;

    constructor(
        public themeService: CustomizerSettingsService
    ) {}
    
}