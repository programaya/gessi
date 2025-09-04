import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CustomizerSettingsService } from '../customizer-settings/customizer-settings.service';

import { AvatarFotoComponent } from '@serv/avatar-foto/avatar-foto.component';


@Component({
    selector: 'app-perfil-page',
    imports: [
        RouterLink, 
        RouterOutlet, 
        MatCardModule, 
        MatMenuModule, 
        MatButtonModule, 
        RouterLinkActive,
        AvatarFotoComponent
    ],
    templateUrl: './perfil.component.html',
    styleUrl: './perfil.component.scss'
})
export class PerfilComponent {

    constructor(
        public themeService: CustomizerSettingsService
    ) {}

}