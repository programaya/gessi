/**
 * Responsabilidad: implementación de pricing-page.component dentro de src/app/pricing-page.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink } from '@angular/router';
import { PlanesService } from './planes.service';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common'
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service'

import { Plan } from './planes.service';

@Component({
    selector: 'app-pricing-page',
    imports: [
        RouterLink, 
        MatCardModule, 
        MatButtonModule, 
        MatMenuModule,
        CommonModule
    ],
    templateUrl: './pricing-page.component.html',
    styleUrl: './pricing-page.component.scss'
})
export class PricingPageComponent implements OnInit {

    planes: Plan[] = [];


    constructor(
        public themeService: CustomizerSettingsService,
        private _planesService: PlanesService
    ) {}

    ngOnInit(): void {
        this.loadPlanes();
    }

    loadPlanes() {
        this.planes = [];
        this._planesService.getPlanes().subscribe({
          next: (data: Plan[]) => {
            this.planes = data;
             // Para debugging
            // Ordenar por el campo 'orden'
            this.planes.sort((a, b) => a.orden! - b.orden!);
          },
          error: (error) => {
          }
        });
    }

}