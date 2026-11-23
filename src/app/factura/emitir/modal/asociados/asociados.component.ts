/** Selección local de comprobantes fiscales asociados a una nota. */
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSortModule, Sort } from '@angular/material/sort';
import { firstValueFrom } from 'rxjs';
import { Factura, ComprobanteAsociado } from '@dbTabla/factura.model';
import { FacturaService } from '@dbIx/factura.service';

/** Datos del destinatario y letra fiscal de la nota en preparación. */
export interface AsociadosDatos { clienteId: string; letra: string; seleccion: ComprobanteAsociado[]; }

@Component({
  selector: 'app-asociados',
  imports: [CommonModule, FormsModule, MatButtonModule, MatCheckboxModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSortModule],
  templateUrl: './asociados.component.html',
  styleUrl: './asociados.component.scss'
})
export class AsociadosComponent implements OnInit {
  comprobantes: Factura[] = [];
  seleccionados = new Set<string>();
  cargando = true;
  error = '';
  busqueda = '';
  orden: Sort = { active: 'fecha', direction: 'desc' };

  constructor(@Inject(MAT_DIALOG_DATA) public datos: AsociadosDatos,
    private dialog: MatDialogRef<AsociadosComponent, ComprobanteAsociado[]>,
    private facturas: FacturaService) {}

  /** Solo ofrece documentos autorizados del mismo cliente y letra fiscal. */
  async ngOnInit(): Promise<void> {
    try {
      const codigos: Record<string, number[]> = { A: [1, 2, 3], B: [6, 7, 8], C: [11, 12, 13], M: [51, 52, 53] };
      const permitidos = codigos[this.datos.letra] || [];
      const todos = await firstValueFrom(this.facturas.getAllFacturas());
      this.comprobantes = todos.filter(c => !!c.id && !!c.cae && String(c.estado).toLowerCase() !== 'anulada' &&
        Number.isInteger(c.numero) && c.numero > 0 && Number.isInteger(c.puntoVenta) && c.puntoVenta > 0 &&
        permitidos.includes(c.docCod) && (c.cliente?.id || '') === (this.datos.clienteId || ''));
      const anteriores = new Set(this.datos.seleccion.map(c => c.facturaId));
      this.comprobantes.forEach(c => { if (anteriores.has(c.id)) this.seleccionados.add(c.id); });
    } catch {
      this.error = 'No se pudieron cargar los comprobantes asociados.';
    } finally { this.cargando = false; }
  }

  /** Filtra por número y ordena una copia sin alterar la selección ni los datos cargados. */
  get comprobantesVisibles(): Factura[] {
    const texto = this.busqueda.trim();
    const resultado = this.comprobantes.filter(c => String(c.numero).includes(texto));
    if (!this.orden.direction) return resultado;
    const valor = (c: Factura): string | number => {
      switch (this.orden.active) {
        case 'tipo': return c.docTipo || '';
        case 'numero': return c.numero;
        case 'puntoVenta': return c.puntoVenta;
        case 'fecha': return new Date(c.fecha).getTime() || 0;
        case 'total': return c.totales?.total ?? 0;
        default: return '';
      }
    };
    return resultado.sort((a, b) => {
      const primero = valor(a), segundo = valor(b);
      const comparacion = typeof primero === 'number' && typeof segundo === 'number'
        ? primero - segundo : String(primero).localeCompare(String(segundo), 'es');
      return this.orden.direction === 'asc' ? comparacion : -comparacion;
    });
  }

  /** Actualiza el orden indicado por el encabezado de la tabla. */
  ordenar(orden: Sort): void { this.orden = orden; }

  /** Mantiene la selección múltiple hasta que se confirme o cancele el diálogo. */
  cambiar(id: string, marcado: boolean): void {
    if (marcado) this.seleccionados.add(id); else this.seleccionados.delete(id);
  }

  /** Devuelve referencias fiscales únicamente cuando existe alguna selección. */
  confirmar(): void {
    if (!this.seleccionados.size) return;
    this.dialog.close(this.comprobantes.filter(c => this.seleccionados.has(c.id)).map(c => ({
      facturaId: c.id, docCod: c.docCod, puntoVenta: c.puntoVenta, numero: c.numero
    })));
  }
}
