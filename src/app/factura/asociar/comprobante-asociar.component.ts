/** Buscador local de facturas para preparar una futura nota de crédito total. */
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { catchError, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { Factura } from '@dbTabla/factura.model';
import { FacturaService } from '@dbIx/factura.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';

@Component({
  selector: 'app-comprobante-asociar',
  imports: [CommonModule, FormsModule, RouterLink, MatButtonModule, MatCardModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSortModule],
  templateUrl: './comprobante-asociar.component.html',
  styleUrl: './comprobante-asociar.component.scss'
})
export class ComprobanteAsociarComponent implements OnInit {
  comprobantes: Factura[] = [];
  seleccionados = new Map<string, Factura>();
  busqueda = '';
  modalidad: 'comprobante' | 'cliente' = 'comprobante';
  puntoVenta: number | null = null;
  orden: Sort = { active: '', direction: '' };
  cargando = true;
  error = '';
  private referenciasAcreditadas = new Set<string>();

  private destroyRef = inject(DestroyRef);
  constructor(private facturas: FacturaService, private usuario: DipsUsuarioService) {}

  /** Obtiene el punto de venta actual antes de consultar y descarta selecciones si cambia. */
  ngOnInit(): void {
    this.usuario.puntoVenta$.pipe(
      distinctUntilChanged(),
      switchMap((punto: unknown) => {
        this.seleccionados.clear();
        this.referenciasAcreditadas.clear();
        this.comprobantes = [];
        this.error = '';
        this.puntoVenta = typeof punto === 'number' && Number.isInteger(punto) && punto > 0 ? punto : null;
        if (this.puntoVenta === null) {
          this.cargando = false;
          this.error = 'No se pudo determinar el punto de venta actual.';
          return of([] as Factura[]);
        }
        this.cargando = true;
        const puntoActual = this.puntoVenta;
        // La tabla no tiene índice por punto de venta: se restringe el resultado en memoria.
        return this.facturas.getAllFacturas().pipe(
          map(comprobantes => {
            // Ante cualquier crédito asociado ya autorizado se exige revisión: puede ser parcial.
            for (const nota of comprobantes) {
              if (![3, 8, 13, 53].includes(nota.docCod) || (!nota.cae && nota.estado !== 'emitida')) continue;
              for (const referencia of nota.comprobantesAsociados || []) {
                if (referencia.facturaId) this.referenciasAcreditadas.add(`id:${referencia.facturaId}`);
                this.referenciasAcreditadas.add(`fiscal:${referencia.docCod}:${referencia.puntoVenta}:${referencia.numero}`);
              }
            }
            return comprobantes.filter(c => c.puntoVenta === puntoActual && [1, 6, 11, 51].includes(c.docCod));
          }),
          catchError(() => {
            this.error = 'No se pudieron cargar los comprobantes. Salí de la pantalla y volvé a intentar.';
            return of([] as Factura[]);
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(comprobantes => {
      this.comprobantes = comprobantes;
      this.cargando = false;
    });
  }

  /** Al cambiar de modalidad se descarta la selección para no mezclar reglas. */
  cambiarModalidad(): void {
    this.seleccionados.clear();
    this.busqueda = '';
  }

  /** Presenta las clases comerciales sin confundirlas con la letra fiscal. */
  nombreTipo(c: Factura): string {
    const codigo = c.docCod;
    if ([1, 6, 11, 51].includes(codigo)) return 'Factura';
    if ([2, 7, 12, 52].includes(codigo)) return 'Nota de débito';
    if ([3, 8, 13, 53].includes(codigo)) return 'Nota de crédito';
    return c.docTipo ? `Otro (${c.docTipo})` : 'Sin informar';
  }

  /** Filtra sin usar índices adicionales, incluyendo registros históricos incompletos. */
  get filtrados(): Factura[] {
    const texto = this.busqueda.trim().toLocaleLowerCase('es');
    const datos = this.comprobantes.filter(c => {
      const contenido = (this.modalidad === 'cliente'
        ? [c.cliente?.nombre, c.cliente?.nombres, c.cliente?.apellido, c.cliente?.empresa, c.cliente?.cuit]
        : [c.numero]).join(' ').toLocaleLowerCase('es');
      return !texto || contenido.includes(texto);
    });
    if (!this.orden.direction) return datos;
    const valor = (c: Factura): string | number => {
      switch (this.orden.active) {
        case 'tipo': return this.nombreTipo(c);
        case 'letra': return this.letraFiscal(c.docCod);
        case 'numero': return c.numero;
        case 'fecha': return new Date(c.fecha).getTime() || 0;
        case 'cliente': return c.cliente?.nombre || c.cliente?.empresa || '';
        case 'importe': return c.totales?.total ?? 0;
        default: return '';
      }
    };
    return datos.sort((a, b) => {
      const x = valor(a), y = valor(b);
      const comparacion = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es');
      return this.orden.direction === 'asc' ? comparacion : -comparacion;
    });
  }

  /** Clasifica los códigos fiscales conocidos sin depender del texto docTipo histórico. */
  letraFiscal(codigo: number): string {
    if ([1, 2, 3].includes(codigo)) return 'A';
    if ([6, 7, 8].includes(codigo)) return 'B';
    if ([11, 12, 13].includes(codigo)) return 'C';
    if ([51, 52, 53].includes(codigo)) return 'M';
    return '';
  }

  get clienteSeleccionado(): string | undefined {
    return this.seleccionados.values().next().value?.cliente?.id;
  }

  /** Excluye datos incompletos y referencias ya acreditadas que requieren conciliación. */
  motivoNoDisponible(c: Factura): string {
    if (!c.id || !c.cae || !Number.isInteger(c.numero) || c.numero <= 0 ||
        !Array.isArray(c.items) || !c.items.length || !Number.isFinite(c.totales?.total) || c.totales.total <= 0) {
      return 'Faltan datos fiscales, artículos o importe para revisar la factura.';
    }
    if (String(c.estado).toLowerCase() === 'anulada') return 'La factura figura como anulada.';
    if (this.referenciasAcreditadas.has(`id:${c.id}`) ||
        this.referenciasAcreditadas.has(`fiscal:${c.docCod}:${c.puntoVenta}:${c.numero}`)) {
      return 'Existe una nota de crédito asociada; requiere conciliación antes de continuar.';
    }
    return '';
  }

  /** Suma importes originales en centavos para no alterar los valores de las facturas. */
  get totalSeleccionado(): number {
    return Array.from(this.seleccionados.values()).reduce((total, factura) => total + Math.round(factura.totales.total * 100), 0) / 100;
  }

  /** Un comprobante individual no requiere cliente registrado; la selección múltiple exige cliente y letra comunes. */
  puedeSeleccionar(c: Factura): boolean {
    if (this.seleccionados.has(c.id)) return true;
    if (this.motivoNoDisponible(c)) return false;
    if (this.modalidad === 'comprobante') return true;
    if (!c.cliente?.id) return false;
    const letra = this.letraFiscal(c.docCod);
    const primero = this.seleccionados.values().next().value;
    return !!letra && (!primero || (c.cliente.id === primero.cliente?.id && letra === this.letraFiscal(primero.docCod)));
  }

  cambiarSeleccion(c: Factura, seleccionado: boolean): void {
    if (!seleccionado) this.seleccionados.delete(c.id);
    else if (this.puedeSeleccionar(c)) {
      if (this.modalidad === 'comprobante') this.seleccionados.clear();
      this.seleccionados.set(c.id, c);
    }
  }
}
