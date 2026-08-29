import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom, Subscription } from 'rxjs';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { Caja, Cajas } from '@dbTabla/caja.model';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DialogoConfirmarCierreComponent } from './dialogo';
import { DialogoConfirmarAperturaComponent } from './dialogo-abrir';

@Component({
  selector: 'app-gestor-caja-independiente',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatDialogModule],
  templateUrl: './gestor.component.html',
  styleUrls: ['./gestor.component.scss']
})
export class GestorCajaIndependienteComponent implements OnInit, OnDestroy {
  // Estado interno del componente
  cajaActual = signal<Caja | null>(null);
  puntoVenta = signal<number>(0);
  cargando = signal<boolean>(true);

  #dbService = inject(NgxIndexedDBService);
  #usuarioService = inject(DipsUsuarioService);
  #dialog = inject(MatDialog);
  private cuentaSub?: Subscription;

  ngOnInit() {
    // Suscribirse al punto de venta actual
    this.cuentaSub = this.#usuarioService.cuenta$.subscribe(async (cuenta) => {
      if (cuenta) {
        this.puntoVenta.set(this.#usuarioService.getPuntoVentaActual);
        await this.cargarUltimaCaja();
      }
    });
  }

  ngOnDestroy() {
    this.cuentaSub?.unsubscribe();
  }

  /**
   * Carga la última caja abierta del punto de venta actual
   */
  private async cargarUltimaCaja() {
    try {
      this.cargando.set(true);
      const resultado = await firstValueFrom(
        this.#dbService.getByIndex('caja', 'puntoVentaIndex', this.puntoVenta())
      );

      let cajas: Caja[] = [];
      if (Array.isArray(resultado)) {
        cajas = resultado;
      } else if (resultado) {
        cajas = [resultado as Caja];
      }

      // Buscar la caja abierta más reciente
      const cajaAbierta = cajas.find(c => !c.cerrada);
      if (cajaAbierta) {
        this.cajaActual.set(cajaAbierta);
        console.log('[GestorCaja] Caja abierta encontrada:', cajaAbierta.id);
      } else {
        this.cajaActual.set(null);
        console.log('[GestorCaja] No hay cajas abiertas');
      }
    } catch (error) {
      console.error('[GestorCaja] Error al cargar caja:', error);
    } finally {
      this.cargando.set(false);
    }
  }

  /**
   * Abre modal de confirmación antes de abrir caja
   */
  async abrirCaja() {
    const dialogRef = this.#dialog.open(DialogoConfirmarAperturaComponent, {
      width: '450px',
      data: { puntoVenta: this.puntoVenta() }
    });

    dialogRef.afterClosed().subscribe(async (resultado) => {
      if (resultado?.confirmado) {
        await this.ejecutarApertura(resultado.montoInicial);
      }
    });
  }

  /**
   * Ejecuta la apertura de la caja
   */
  private async ejecutarApertura(montoInicial: number) {
    try {
      const nuevaCaja = new Cajas();
      nuevaCaja.cerrada = false;
      nuevaCaja.puntoVenta = this.puntoVenta();
      nuevaCaja.fechaApertura = new Date();
      nuevaCaja.montoInicial = montoInicial;

      // Inicializar totales
      nuevaCaja.totales = {
        efectivo: 0,
        debito: 0,
        credito: 0,
        billetera: 0,
        transferencia: 0,
        cheque: 0,
        ctacte: 0,
        movimientos: 0
      };

      const { id, ...cajaSinId } = nuevaCaja as any;
      const idGenerado = await firstValueFrom(this.#dbService.add('caja', cajaSinId));
      nuevaCaja.id = idGenerado;

      this.cajaActual.set(nuevaCaja);
      console.log('[GestorCaja] Nueva caja abierta con ID:', idGenerado, 'Monto inicial:', montoInicial);
    } catch (error) {
      console.error('[GestorCaja] Error al abrir la caja:', error);
    }
  }

  /**
   * Abre modal de confirmación antes de cerrar
   */
  confirmarCierre() {
    const caja = this.cajaActual();
    if (!caja) return;

    const dialogRef = this.#dialog.open(DialogoConfirmarCierreComponent, {
      width: '450px',
      data: { caja }
    });

    dialogRef.afterClosed().subscribe(async (confirmado) => {
      if (confirmado) {
        await this.ejecutarCierre(caja);
      }
    });
  }

  /**
   * Ejecuta el cierre de la caja
   */
  private async ejecutarCierre(caja: Caja) {
    try {
      const cajaCerrada: Caja = {
        ...caja,
        cerrada: true,
        fechaCierre: new Date()
      };

      await firstValueFrom(this.#dbService.update('caja', cajaCerrada));
      this.cajaActual.set(cajaCerrada);
      console.log('[GestorCaja] Caja cerrada exitosamente');
    } catch (error) {
      console.error('[GestorCaja] Error al cerrar la caja:', error);
    }
  }
}