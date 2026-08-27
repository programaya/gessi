import { Component, ElementRef, HostListener, model, signal, viewChild, afterRender, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { Caja } from '@base/src/app/DBase/Modelos/caja.model';

import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-monto-inicial',
    imports: [MatCardModule, FormsModule, MatIcon, DatePipe],
    templateUrl: './monto-inicial.component.html',
    styleUrl: './monto-inicial.component.scss'
})
export class MontoInicialComponent {
    cajaData = input<Caja | null>(null);

    total = model<number>(0);
    editando = signal<boolean>(false);

    inputMonto = viewChild<HTMLInputElement>('inputMonto');

    constructor(private el: ElementRef) {
        afterRender(() => {
            if (this.editando()) {
                const input = this.inputMonto();
                if (input) {
                    input.focus();
                    input.select();
                }
            }
        });
    }

    activarEdicion(): void {
        this.editando.set(true);
    }

    desactivarEdicion(valorStr: string): void {
        // Si ya no estamos editando, no hacemos nada (evita doble guardado)
        if (!this.editando()) return;

        const limpio = valorStr.replace(/\./g, '').replace(',', '.');
        const numero = parseFloat(limpio) || 0;
        this.total.set(numero);
        this.editando.set(false);
    }

    // 👇 Click en cualquier parte del documento: si es fuera del componente, guardamos
    @HostListener('document:click', ['$event'])
    onClickOutside(event: MouseEvent): void {
        if (this.editando() && !this.el.nativeElement.contains(event.target as Node)) {
            const input = this.inputMonto();
            if (input) {
                this.desactivarEdicion(input.value);
            }
        }
    }

    getEnteros(): string {
        return Math.floor(this.total()).toLocaleString('es-AR');
    }

    getDecimales(): string {
        return (this.total() % 1).toFixed(2).slice(2);
    }
}