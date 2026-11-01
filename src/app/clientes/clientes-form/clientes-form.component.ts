/** GESSI-DEV-001: padre del formulario de Clientes. Coordina carga, validación,
 * guardado único y navegación. Los hijos no escriben en IndexedDB.
 */
import { Component, OnInit, inject, isDevMode } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { Clientes } from '@dbTabla/clientes.model';
import { ClienteService } from '@dbIx/clientes.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { ClientesFormService } from './clientes.form.service';
import { ClientesFormGralComponent } from './form-gral/clientes-form-gral.component';
import { ClientesFormCtacteComponent } from './form-ctacte/clientes-form-ctacte.component';

@Component({
    selector: 'app-clientes-form', standalone: true,
    imports: [CommonModule, RouterLink, MatButtonModule, MatTabsModule, MatCardModule,
        ClientesFormGralComponent, ClientesFormCtacteComponent],
    providers: [ClientesFormService],
    templateUrl: './clientes-form.component.html', styleUrl: './clientes-form.component.scss'
})
export class ClientesFormComponent implements OnInit {
    readonly formService = inject(ClientesFormService);
    private readonly route = inject(ActivatedRoute);
    private readonly db = inject(ClienteService);
    private readonly location = inject(Location);
    private readonly alerta = inject(DipsAlertaService);
    tituloVentana = '';
    cargando = true;
    guardando = false;
    private nuevo = true;

    /** Espera la carga antes de crear hijos; no crea registros al fallar una lectura. */
    async ngOnInit(): Promise<void> {
        try {
            const id = this.route.snapshot.paramMap.get('id');
            this.nuevo = id === 'nuevo';
            const cliente = this.nuevo ? new Clientes() : await this.db.abrirClienteParaEdicion(id!);
            if (!cliente) throw new Error('Cliente no encontrado.');
            this.formService.cargar(cliente);
            this.tituloVentana = this.nuevo ? 'Ingresando Cliente' : 'Editando Cliente';
            if (isDevMode()) console.debug('[GESSI][CLIENTES] Formulario cargado');
        } catch {
            console.error('[GESSI][CLIENTES] No se pudo cargar el formulario');
            this.alerta.info('No se pudo cargar el cliente.', '', 5000, true);
        } finally { this.cargando = false; }
    }

    /** Guarda una sola vez y navega únicamente tras confirmar la transacción local. */
    async onSave(): Promise<void> {
        if (this.guardando || this.cargando) return;
        if (!this.formService.puedeGuardar) {
            this.formService.marcarErrores();
            return;
        }
        this.guardando = true;
        try {
            await this.db.guardarFormulario(this.formService.cliente, this.nuevo,
                vigente => this.formService.prepararGuardado(vigente));
            if (isDevMode()) console.debug('[GESSI][CLIENTES] Guardado local confirmado');
            this.location.back();
        } catch (error) {
            console.warn('[GESSI][CLIENTES] Guardado rechazado o fallido');
            this.alerta.info(error instanceof Error ? error.message : 'No se pudo guardar el cliente.', '', 5000, true);
        } finally { this.guardando = false; }
    }
}
