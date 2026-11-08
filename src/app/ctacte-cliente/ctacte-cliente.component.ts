/** Padre de gestión de Cta. Cte. Coordina carga y navegación de las cuatro pestañas;
 * las pestañas comparten una única instancia de estado, siguiendo el patrón Stock.
 */
import { Component, OnInit, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CtacteClienteService } from './ctacte-cliente.service';
import { CtacteClientesComponent } from './clientes/ctacte-clientes.component';
import { CtacteMovimientosComponent } from './movimientos/ctacte-movimientos.component';
import { CtacteAnalisisComponent } from './analisis/ctacte-analisis.component';
import { CtacteDashboardComponent } from './dashboard/ctacte-dashboard.component';

@Component({
    selector: 'app-ctacte-cliente', standalone: true,
    imports: [MatTooltipModule, RouterLink, MatTabsModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule,
        CtacteClientesComponent, CtacteMovimientosComponent, CtacteAnalisisComponent, CtacteDashboardComponent],
    providers: [CtacteClienteService],
    templateUrl: './ctacte-cliente.component.html', styleUrl: './ctacte-cliente.component.scss'
})
export class CtacteClienteComponent implements OnInit {
    readonly estado = inject(CtacteClienteService);
    /** Delega exportación e impresión al listado para respetar sus filtros y orden. */
    readonly listado = viewChild(CtacteClientesComponent);
    /** Abre Dashboard (0), seguido de Clientes (1), Movimientos (2) y Análisis (3).
     * La lectura se realiza una sola vez al ingresar; los hijos comparten el snapshot.
     */
    ngOnInit(): void { this.estado.tab.set(0); void this.estado.cargar(); }
}
