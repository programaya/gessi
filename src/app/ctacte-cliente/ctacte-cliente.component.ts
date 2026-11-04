/** Padre de gestión de Cta. Cte. Coordina carga y navegación de las tres etapas;
 * las pestañas comparten una única instancia de estado, siguiendo el patrón Stock.
 */
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CtacteClienteService } from './ctacte-cliente.service';
import { CtacteClientesComponent } from './clientes/ctacte-clientes.component';
import { CtacteMovimientosComponent } from './movimientos/ctacte-movimientos.component';
import { CtacteAnalisisComponent } from './analisis/ctacte-analisis.component';

@Component({
    selector: 'app-ctacte-cliente', standalone: true,
    imports: [RouterLink, MatTabsModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule,
        CtacteClientesComponent, CtacteMovimientosComponent, CtacteAnalisisComponent],
    providers: [CtacteClienteService],
    templateUrl: './ctacte-cliente.component.html', styleUrl: './ctacte-cliente.component.scss'
})
export class CtacteClienteComponent implements OnInit {
    readonly estado = inject(CtacteClienteService);
    /** El padre inicia la lectura; los hijos solo consultan el estado compartido. */
    ngOnInit(): void { void this.estado.cargar(); }
}
