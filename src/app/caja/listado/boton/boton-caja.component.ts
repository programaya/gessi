import { NgIf } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';

@Component({
    selector: 'app-boton-caja',
    imports: [MatCardModule, NgIf],
    templateUrl: './boton-caja.component.html',
    styleUrl: './boton-caja.component.scss'
})
export class BotonCajaComponent {
    cajaIdActual = input<string | null>(null);
    private router = inject(Router);

    estaCerrada(): boolean {
        return this.cajaIdActual() === 'todoCerrado' || this.cajaIdActual() === null;
    }

    toggleCaja() {
        if (this.estaCerrada()) {
            this.router.navigate(['caja/arqueo']);
        } else {
            this.router.navigate(['caja/arqueo', this.cajaIdActual()]);
        }
    }
}
