import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';

@Component({
    selector: 'app-pasos4-arca-expansion',
    imports: [MatCardModule, MatButtonModule, MatExpansionModule],
    templateUrl: './paso4-arca.component.html',
    styleUrl: './paso4-arca.component.scss'
})
export class Pasos4ArcaComponent {

    // Expansion Panel
    panelOpenState = false;

    constructor(
        public themeService: CustomizerSettingsService
    ) {}
    
}