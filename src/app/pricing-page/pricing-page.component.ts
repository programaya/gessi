import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink } from '@angular/router';
import { PlanesService } from './planes.service';
import { Observable } from 'rxjs';
import { CustomizerSettingsService } from '@tema/customizer-settings.service'

import { Plan } from './planes.service';

@Component({
    selector: 'app-pricing-page',
    imports: [
        RouterLink, 
        MatCardModule, 
        MatButtonModule, 
        MatMenuModule],
    templateUrl: './pricing-page.component.html',
    styleUrl: './pricing-page.component.scss'
})
export class PricingPageComponent implements OnInit {

    items$!: Observable<Plan[]>;

    constructor(
        public themeService: CustomizerSettingsService,
        private _planesService: PlanesService
    ) {}

    ngOnInit(): void {
        this.items$ = this._planesService.getPlan();
    }

    trackById(index: number, item: Plan): string {
        return item.id || '';
    }

}