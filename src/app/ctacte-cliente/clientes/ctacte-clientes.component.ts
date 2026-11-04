/** Pestaña de cartera: búsqueda, filtros y paginación de saldos persistidos.
 * Seleccionar una fila comunica el cliente al padre mediante el servicio compartido.
 */
import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { CtacteClienteService, ESTADOS_CUENTA, estadoCuenta } from '../ctacte-cliente.service';
import { exportarCsv } from '../ctacte-cliente.export';

@Component({
    selector: 'app-ctacte-clientes', standalone: true,
    imports: [CurrencyPipe, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
        MatButtonModule, MatIconModule, MatTooltipModule, MatPaginatorModule],
    templateUrl: './ctacte-clientes.component.html', styleUrl: './ctacte-clientes.component.scss'
})
export class CtacteClientesComponent {
    readonly estado = inject(CtacteClienteService);
    readonly estados = ESTADOS_CUENTA;
    readonly clasificar = estadoCuenta;
    readonly pagina = signal(0);
    readonly cantidad = signal(10);
    readonly indice = computed(() => Math.min(this.pagina(), Math.max(0, Math.ceil(this.estado.filtrados().length / this.cantidad()) - 1)));
    readonly filas = computed(() => this.estado.filtrados().slice(this.indice() * this.cantidad(), (this.indice() + 1) * this.cantidad()));
    /** Actualiza la página visible sin descartar filtros ni selección. */
    paginar(evento: PageEvent): void { this.pagina.set(evento.pageIndex); this.cantidad.set(evento.pageSize); }
    /** Exporta solamente la cartera filtrada, sin simular datos faltantes. */
    exportar(): void {
        exportarCsv('cuentas-corrientes.csv', ['Identificador', 'Cliente', 'Limite', 'Saldo', 'Estado'],
            this.estado.filtrados().map(c => [c.id, c.nombre, c.limiteCredito === 0 ? 'Sin límite' : c.limiteCredito,
                this.estado.saldoValido(c) ? c.saldo : 'Sin informar', this.estado.estadoTexto(c)]));
    }
}
