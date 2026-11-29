/** Contenedor de las secciones administrativas de Herramientas. */
import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { ImportacionComponent } from './importacion/importacion.component';

@Component({
    selector: 'app-herramientas',
    imports: [MatCardModule, RouterLink, ImportacionComponent],
    templateUrl: './herramientas.component.html',
    styleUrl: './herramientas.component.scss'
})
export class HerramientasComponent {}
