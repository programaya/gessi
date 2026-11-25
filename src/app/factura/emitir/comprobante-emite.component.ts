/**
 * Responsabilidad: implementación de comprobante-emite.component dentro de src/app/factura/emitir.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// facturas/emitir/comprobante-emite.component.ts
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FileUploadModule } from '@iplab/ngx-file-upload';
import { NgxEditorModule } from 'ngx-editor';
import { NgIf } from '@angular/common';

// Material - AGREGA MatDialogModule aquí
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';

// Componentes propios
import { ComprobanteFormaComponent } from "./forma/comprobante-forma.component";
import { ComprobanteDetalleComponent } from "./detalle/comprobante-detalle.component";
import { ComprobanteProcesarComponent } from './procesar/comprobante-procesar.component';
import { ComprobanteEstadoService } from '../services/comprobante-estado.service';
import { Subscription } from 'rxjs';

// Constante de mapeo
import { TIPOS_COMPROBANTE, TipoComprobanteKey } from '../services/tipo-comprobante'
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service'
import { getTipoComprobante } from '@serv/arca/afip.interfase';

@Component({
  selector: 'app-comprobante-emite',
  templateUrl: './comprobante-emite.component.html',
  styleUrls: ['./comprobante-emite.component.scss'],
  imports: [
    RouterLink,
    ReactiveFormsModule,
    FormsModule,
    FileUploadModule,
    NgxEditorModule,
    NgIf,

    // Material
    MatCardModule,
    MatMenuModule,
    MatButtonModule,
    MatPaginatorModule,
    MatSortModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,

    // Componentes propios
    ComprobanteFormaComponent,
    ComprobanteDetalleComponent,
    ComprobanteProcesarComponent
  ],
})

export class ComprobanteEmiteComponent implements OnInit, OnDestroy {

  #route = inject(ActivatedRoute);
  #comprobanteEstado = inject(ComprobanteEstadoService);
  #subscriptions = new Subscription();

  comprobante: string = '';
  esNotaPorProductos = false;
  periodoDesde = '';
  periodoHasta = '';

  /** Usa fecha civil local para evitar cambios de día por conversión a UTC. */
  get hoy(): string {
    const fecha = new Date();
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
  }

  /** Explica las restricciones del período previo a una futura emisión. */
  get errorPeriodo(): string {
    if (!this.periodoDesde || !this.periodoHasta) return 'Completá ambas fechas del período asociado.';
    if (this.periodoDesde > this.periodoHasta) return 'La fecha desde no puede ser posterior a la fecha hasta.';
    if (this.periodoHasta > this.hoy) return 'La fecha hasta no puede superar la fecha de emisión.';
    return '';
  }

  /** Mantiene el período en el estado compartido durante la confección. */
  guardarPeriodo(): void {
    this.#comprobanteEstado.setPeriodoAsociado(this.periodoDesde, this.periodoHasta);
  }

  private _tipoAnterior: string | null = null;
  private _yaPregunto: boolean = false; // Evita doble diálogo en cambios rápidos



  constructor(
    private _dialogoService: DipsDialogoService,
    private _alertaService: DipsAlertaService
  ) { }

  /**
   * Lógica de manejo de cambios de tipo de comprobante:
   * ┌─────────────────────────────────────────┐
   * │ Usuario navega a /facturas/emitir/:tipo │
   * └────────────────┬────────────────────────┘
   *                  ▼
   *   ┌─────────────────────────────┐
   *   │ ¿tipoServicio == tipoNuevo? │
   *   └────────┬────────────────────┘
   *            │
   *    ┌───────┴───────┐
   *    ▼               ▼
   * [SON IGUALES]   [SON DIFERENTES]
   *    │               │
   *    ▼               ▼
   * ┌───────────┐   ┌─────────────┐
   * │¿Hay datos?│   │ ¿Hay datos? │
   * └────┬──────┘   └──────┬──────┘
   *      │                 │
   *   ┌──┴──┐           ┌──┴──┐
   *   ▼     ▼           ▼     ▼
   *  [NO]  [SÍ]        [NO]  [SÍ]
   *   │     │           │     │
   *   ▼     ▼           ▼     ▼
   * Caso2 Caso3       Caso1 Caso4
  */

  ngOnInit(): void {
    const routeSub = this.#route.paramMap.subscribe((params) => {

      this.esNotaPorProductos = this.#route.snapshot.data['tipo'] === 'C';
      const tipoNuevo = params.get('tipo') || this.#route.snapshot.data['tipo'] || '';
      const periodo = this.#comprobanteEstado.getComprobanteActual().periodoAsociado;
      this.periodoDesde = periodo?.desde || '';
      this.periodoHasta = periodo?.hasta || '';
      const tipoEnServicio = this.#comprobanteEstado.getTipo() || '';
      const hayDatosPendientes = this.#comprobanteEstado.tieneDatosPendientes();


      // ─────────────────────────────────────────────────────────────
      // CASO 1: Tipo nuevo sin datos pendientes → Proceder normalmente
      // ─────────────────────────────────────────────────────────────
      if (tipoEnServicio !== tipoNuevo && !hayDatosPendientes) {
        this.#comprobanteEstado.setTipo(tipoNuevo);

        this.comprobante = this._getNombreComprobante(tipoNuevo[0]);
        this._tipoAnterior = tipoNuevo;
        this._yaPregunto = false;

        // Ajuste de comprobante
        this._codigoComprobante(tipoNuevo, tipoEnServicio)

        return;
      }

      // ─────────────────────────────────────────────────────────────
      // CASO 2: Mismo tipo pero sin items → Resetear con alerta breve
      // ─────────────────────────────────────────────────────────────
      if (tipoEnServicio === tipoNuevo && !hayDatosPendientes) {
        // Solo alertar si el usuario ya había interactuado antes (no en primera carga)
        if (this._tipoAnterior !== null) {
          this._alertaService.info('Comprobante listo para nuevo ingreso', 'check', 5000);
          this.#comprobanteEstado.resetFactura();
        }
        this.#comprobanteEstado.setTipo(tipoNuevo);
        this.comprobante = this._getNombreComprobante(tipoNuevo[0]);
        this._tipoAnterior = tipoNuevo;
        this._yaPregunto = false;

        // Ajuste de comprobante
        this._codigoComprobante(tipoNuevo, tipoEnServicio)

        return;
      }

      // ─────────────────────────────────────────────────────────────
      // CASO 3: Mismo tipo CON datos → Preguntar mantener o resetear
      // ─────────────────────────────────────────────────────────────

      if (tipoEnServicio === tipoNuevo && hayDatosPendientes && !this._yaPregunto) {
        this._yaPregunto = true;

        this._preguntarMantenerOResetear(
          () => {
            // ✅ Mantener: no hacer nada, ya está cargado
            this._yaPregunto = false;
          },
          () => {
            // ❌ Resetear: limpiar y mantener el mismo tipo
            this.#comprobanteEstado.resetFactura();
            this.#comprobanteEstado.setTipo(tipoNuevo);
            this.comprobante = this._getNombreComprobante(tipoNuevo[0]);
            this._yaPregunto = false;
          }
        );
        return;
      }

      // ─────────────────────────────────────────────────────────────
      // CASO 4: Tipo diferente CON datos → Preguntar cambiar o mantener
      // ─────────────────────────────────────────────────────────────
      if (tipoEnServicio !== tipoNuevo && hayDatosPendientes && !this._yaPregunto) {
        this._yaPregunto = true;

        this._preguntarCambiarTipo(
          tipoEnServicio,
          tipoNuevo,
          () => {
            // ✅ Cambiar: resetear y aplicar nuevo tipo
            this.#comprobanteEstado.resetFactura();
            this.#comprobanteEstado.setTipo(tipoNuevo);
            this.comprobante = this._getNombreComprobante(tipoNuevo[0]);
            this._tipoAnterior = tipoNuevo;
            this._yaPregunto = false;

            // Ajuste de comprobante
            this._codigoComprobante(tipoNuevo, tipoEnServicio)
          },
          () => {
            // ❌ Mantener: no cambiar nada, quedarse en el tipo anterior
            this._yaPregunto = false;
            this.comprobante = this._getNombreComprobante(tipoNuevo[0]);
            // Opcional: redirigir explícitamente si el router lo permite
            // this._router.navigate(['/facturas/emitir', tipoEnServicio]);
          }
        );
        return;
      }

      // ─────────────────────────────────────────────────────────────
      // FALLBACK: Ya se preguntó o no aplica ningún caso → proceder
      // ─────────────────────────────────────────────────────────────
      this.#comprobanteEstado.setTipo(tipoNuevo);
      this.comprobante = this._getNombreComprobante(tipoNuevo[0]);
      this._tipoAnterior = tipoNuevo;
      this._yaPregunto = false;
    });

    this.#subscriptions.add(routeSub);
  }

  ngOnDestroy(): void {
    // ✅ Limpieza de suscripciones para evitar memory leaks
    this.#subscriptions.unsubscribe();
  }

  /**
   * Mapea código de comprobante a nombre legible
   * @param codigo - Código de una letra (F, C, D, O, P)
   * @returns Nombre descriptivo o el mismo código si no está mapeado
   */
  private _getNombreComprobante(codigo: string): string {
    return TIPOS_COMPROBANTE[codigo as TipoComprobanteKey] || codigo;
  }

  // === CASO 3: Mismo tipo con datos → ¿Mantener o Resetear? ===
  private _preguntarMantenerOResetear(
    onMantener: () => void,
    onResetear: () => void
  ): void {

    const resumen = this.#comprobanteEstado.getResumenComprobante();
    const tipoNombre = this._getNombreComprobante(resumen.tipo || '');

    this._dialogoService.confirm(
      `Hay un ${tipoNombre} #${resumen.numero || 'Nuevo'} con ${resumen.items} items para "${resumen.cliente}".\n\n¿Deseás continuar o empezar uno nuevo?`,
      {
        titulo: 'Comprobante en progreso',
        btnAceptar: 'Continuar con este',
        btnCancela: 'Empezar nuevo',
        tipo: 'warning'
      }
    ).subscribe((respuesta: boolean | undefined) => {
      respuesta === true ? onMantener() : onResetear();
    });
  }

  // === CASO 4: Tipo diferente con datos → ¿Cambiar o Mantener? ===
  private _preguntarCambiarTipo(
    tipoActual: string,
    tipoNuevo: string,
    onCambiar: () => void,
    onMantener: () => void
  ): void {

    const resumen = this.#comprobanteEstado.getResumenComprobante();
    const tipoActualNombre = this._getNombreComprobante(tipoActual[0]);
    const tipoNuevoNombre = this._getNombreComprobante(tipoNuevo[0]);

    this._dialogoService.confirm(
      `Hay un comprobante "${tipoActualNombre}" en progreso con ${resumen.items} items.\n\n¿Deseás terminar este primero o anularlo y empezar el nuevo tipo "${tipoNuevoNombre}"?`,
      {
        titulo: 'Cambiar tipo de comprobante',
        btnAceptar: `Anular y empezar ${tipoNuevoNombre}`,
        btnCancela: `Volver a ${tipoActualNombre}`,
        tipo: 'warning'
      }
    ).subscribe((respuesta: boolean | undefined) => {
      respuesta === true ? onCambiar() : onMantener();
    });
  }

  private _codigoComprobante(nuevoTipo: string, enServicio: string) {


    // Si el tipo de comprobante cambio
    if (nuevoTipo !== enServicio) {

      const comprobanteActual = this.#comprobanteEstado.getComprobanteActual();
      const letraActual = this.#comprobanteEstado.cuentaDatos?.fiscal?.iva === 6 ? 'C' : comprobanteActual["docTipo"]?.charAt(1).toUpperCase() || 'B';
      const tipoLetra = nuevoTipo.charAt(0).toUpperCase() + letraActual

      const documento = getTipoComprobante(tipoLetra);

      this.#comprobanteEstado.setTipoDocumento(documento!.letra, documento!.cod)

    }
  }

}
