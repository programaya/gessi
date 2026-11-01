import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CtaCteClienteComponent } from '../cliente/ctacte-cliente.component';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { CtaCteService, CtaCteResumen } from '@dbIx/ctacte.service';

@Component({
  selector: 'app-ctacte-dashboard', standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, CtaCteClienteComponent, MatCardModule, MatButtonModule, MatTableModule, MatIconModule],
  templateUrl: './ctacte-dashboard.component.html', styleUrl: './ctacte-dashboard.component.scss'
})

export class CtaCteDashboardComponent implements OnInit {
  private svc = inject(CtaCteService);
  readonly resumenes = signal<CtaCteResumen[]>([]);
  readonly cargando = signal(false);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly filtro = signal<'todos' | 'deudores' | 'sinDeuda'>('todos');
  readonly clienteSeleccionado = signal<string | null>(null);
  readonly filtrados = computed(() => {
    const q = this.busqueda().trim().toLocaleLowerCase('es');
    return this.resumenes().filter(r => {
      const c = r.cliente as any;
      const texto = [c.nombre, c.empresa, c.nombres, c.apellido, c.cuit, c.tel, c.email]
        .filter(Boolean).join(' ').toLocaleLowerCase('es');
      return (!q || texto.includes(q)) &&
        (this.filtro() === 'todos' || (this.filtro() === 'deudores' ? r.saldo > 0 : r.saldo <= 0));
    }).sort((a, b) => b.saldo - a.saldo || a.cliente.nombre.localeCompare(b.cliente.nombre, 'es'));
  });
  seleccionar(id: string): void { this.clienteSeleccionado.set(id); }
  volver(): void { this.clienteSeleccionado.set(null); void this.recargar(); }
  readonly columnas = ['cliente', 'facturado', 'cobrado', 'saldo', 'vencido', 'acciones'];
  readonly deudores = computed(() => [...this.resumenes()].filter(r => r.saldo > 0).sort((a, b) => b.saldo - a.saldo));
  readonly saldoTotal = computed(() => this.resumenes().reduce((s, r) => s + r.saldo, 0));
  readonly vencidoTotal = computed(() => this.resumenes().reduce((s, r) => s + r.vencido, 0));
  readonly cobradoTotal = computed(() => this.resumenes().reduce((s, r) => s + r.cobrado, 0));
  readonly maxSaldo = computed(() => Math.max(1, ...this.deudores().map(r => r.saldo)));
  ngOnInit(): void { void this.recargar(); }
  async recargar(): Promise<void> {
    this.cargando.set(true); this.error.set('');
    try { this.resumenes.set(await this.svc.resumenes()); }
    catch (e) { this.error.set(e instanceof Error ? e.message : 'No se pudo cargar el dashboard'); }
    finally { this.cargando.set(false); }
  }
  ancho(valor: number): number { return Math.max(0, Math.min(100, valor / this.maxSaldo() * 100)); }
}