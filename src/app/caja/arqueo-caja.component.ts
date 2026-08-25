// caja/arqueo-caja.components.ts
import { Component, computed, signal } from '@angular/core'; import { CommonModule } from '@angular/common'; import { FormsModule } from '@angular/forms'; import { MatCardModule } from '@angular/material/card'; import { MatTableModule } from '@angular/material/table'; import { MatFormFieldModule } from '@angular/material/form-field'; import { MatInputModule } from '@angular/material/input'; import { MatButtonModule } from '@angular/material/button'; import { MatIconModule } from '@angular/material/icon'; import { MatDividerModule } from '@angular/material/divider';
interface Denominacion {
    valor: number;
    tipo: 'billete' | 'moneda';
    label: string;
    cantidad: number;
}

@Component({
    selector: 'app-arqueo-caja',
    standalone: true,
    imports: [
        CommonModule, FormsModule, MatCardModule, MatTableModule,
        MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatDividerModule
    ],
    templateUrl: './arqueo-caja.component.html',
    styleUrls: ['./arqueo-caja.component.scss']
}) export class ArqueoCajaComponent {
    // Datos fijos de teoría (ejemplo de caja inicial y ventas teóricas)
    saldoInicial = signal<number>(500.00);
    ventasEfectivoSistema = signal<number>(1250.00);

    // Saldo teórico esperado en caja
    saldoTeorico = computed(() => this.saldoInicial() + this.ventasEfectivoSistema());

    // Denominaciones físicas modeladas con Signals
    denominaciones = signal<Denominacion[]>([
        { valor: 1000, tipo: 'billete', label: '$1,000', cantidad: 0 },
        { valor: 500, tipo: 'billete', label: '$500', cantidad: 0 },
        { valor: 200, tipo: 'billete', label: '$200', cantidad: 0 },
        { valor: 100, tipo: 'billete', label: '$100', cantidad: 0 },
        { valor: 50, tipo: 'billete', label: '$50', cantidad: 0 },
        { valor: 20, tipo: 'moneda', label: '$20', cantidad: 0 },
        { valor: 10, tipo: 'moneda', label: '$10', cantidad: 0 },
        { valor: 5, tipo: 'moneda', label: '$5', cantidad: 0 },
        { valor: 2, tipo: 'moneda', label: '$2', cantidad: 0 },
        { valor: 1, tipo: 'moneda', label: '$1', cantidad: 0 },
    ]);

    displayedColumns: string[] = ['denominacion', 'valorUnitario', 'cantidad', 'subtotal'];

    // Cálculo en vivo del efectivo contado
    totalContado = computed(() =>
        this.denominaciones().reduce((acc, curr) => acc + (curr.valor * curr.cantidad), 0)
    );

    // Diferencia (Sobrante o Faltante)
    diferencia = computed(() => this.totalContado() - this.saldoTeorico());

    actualizarCantidad(index: number, cantidad: number) {
        this.denominaciones.update(items => {
            const copy = [...items];
            copy[index].cantidad = cantidad < 0 ? 0 : cantidad;
            return copy;
        });
    }

    finalizarArqueo() {
        alert(`Arqueo finalizado. Total contado: $${this.totalContado()} | Diferencia: $${this.diferencia()}`);
    }
}