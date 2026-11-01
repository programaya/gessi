import { AfterViewInit, Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatRippleModule } from '@angular/material/core';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';
import { Cliente } from '@dbTabla/clientes.model';
import { ClienteService } from '@dbIx/clientes.service';
import { CtaCteService } from '@dbIx/ctacte.service';
import { firstValueFrom } from 'rxjs';

type FiltroEstado = 'todos' | 'habilitados' | 'conSaldo';
interface ClienteFila extends Cliente { saldoCtacte?: number; }

@Component({
  selector: 'app-ctacte',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, MatCardModule, MatButtonModule, MatIconModule,
    MatTooltipModule, MatTableModule, MatSortModule, MatPaginatorModule, MatRippleModule],
  templateUrl: './ctacte.component.html',
  styleUrl: './ctacte.component.scss'
})
export class CtacteComponent implements OnInit, AfterViewInit {
  private readonly debug = true; // Cambiar a false para desactivar los mensajes de diagnóstico.
  private log(mensaje: string, datos?: unknown): void {
    if (this.debug) console.log(`[Ctacte] ${mensaje}`, datos ?? '');
  }

  readonly themeService = inject(CustomizerSettingsService);
  private readonly clienteService = inject(ClienteService);
  private readonly ctacteService = inject(CtaCteService);

  readonly cargando = signal(true);
  readonly error = signal('');
  readonly clienteSeleccionado = signal<ClienteFila | null>(null);
  readonly columnas = ['nombre', 'cuit', 'email', 'saldoCtacte'];
  readonly dataSource = new MatTableDataSource<ClienteFila>([]);
  readonly saldoTotal = signal(0);
  readonly conDeuda = signal(0);
  readonly filtroEstado = signal<FiltroEstado>('todos');
  readonly saldosDisponibles = signal(false);
  private clientesOriginales: ClienteFila[] = [];
  private busqueda = '';

  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor() {
    this.dataSource.filterPredicate = (c, filtro) =>
      `${c.nombre ?? ''} ${c.cuit ?? ''} ${c.email ?? ''}`.toLocaleLowerCase('es-AR').includes(filtro);
    this.dataSource.sortingDataAccessor = (c, columna) =>
      columna === 'saldoCtacte' ? (c.saldoCtacte ?? Number.NEGATIVE_INFINITY) :
      String(c[columna as keyof ClienteFila] ?? '').toLocaleLowerCase('es-AR');
  }

  ngOnInit(): void {
    this.log('ngOnInit: iniciando carga de clientes');
    void this.cargarClientes();
  }

  ngAfterViewInit(): void {
    this.dataSource.sort = this.sort;
    this.dataSource.paginator = this.paginator;
    this.log('ngAfterViewInit: ordenamiento y paginación configurados', {
      sort: !!this.sort, paginator: !!this.paginator
    });
  }

  async cargarClientes(): Promise<void> {
    const inicio = performance.now();
    this.cargando.set(true);
    this.error.set('');
    this.saldosDisponibles.set(false);
    this.log('Consultando clientes en IndexedDB');
    try {
      const clientes = await firstValueFrom(this.clienteService.getAllClientes());
      this.log('Clientes recuperados', { cantidad: clientes.length });
      // Mostrar clientes aunque falle el cálculo de saldos.
      this.clientesOriginales = clientes.map(c => ({ ...c, saldoCtacte: undefined }));
      this.aplicarFiltros();
      try {
        this.log('Consultando resúmenes de cuenta corriente');
        const resumenes = await this.ctacteService.resumenes();
        const saldos = new Map(resumenes.map(r => [r.cliente.id, r.saldo]));
        this.clientesOriginales = clientes.map(c => ({ ...c, saldoCtacte: saldos.get(c.id) }));
        this.saldoTotal.set(resumenes.reduce((total, r) => total + r.saldo, 0));
        this.conDeuda.set(resumenes.filter(r => r.saldo > 0).length);
        this.saldosDisponibles.set(true);
        this.log('Resúmenes calculados', { cantidad: resumenes.length });
        this.aplicarFiltros();
      } catch (error) {
        console.error('[Ctacte] Error consultando saldos (clientes conservados):', error);
        this.error.set('No se pudieron calcular los saldos de cuenta corriente.');
      }
    } catch (error) {
      console.error('[Ctacte] Error cargando clientes:', error);
      this.error.set('No fue posible cargar el listado de clientes.');
      this.clientesOriginales = [];
      this.aplicarFiltros();
    } finally {
      this.cargando.set(false);
      this.log('Carga finalizada', { duracionMs: Math.round(performance.now() - inicio), filas: this.dataSource.data.length });
    }
  }

  private aplicarFiltros(): void {
    const modo = this.filtroEstado();
    this.dataSource.data = this.clientesOriginales.filter(cliente => {
      if (modo === 'habilitados') return this.ctacteService.habilitado(cliente);
      if (modo === 'conSaldo') return this.saldosDisponibles() && (cliente.saldoCtacte ?? 0) > 0;
      return true;
    });
    this.dataSource.filter = this.busqueda;
    this.paginator?.firstPage();
    const seleccionado = this.clienteSeleccionado();
    this.clienteSeleccionado.set(this.dataSource.data.find(c => c.id === seleccionado?.id) ?? null);
    this.log('Filtros aplicados', { modo, busqueda: this.busqueda, filas: this.dataSource.filteredData.length });
  }

  cambiarFiltroEstado(event: Event): void {
    const valor = (event.target as HTMLSelectElement).value as FiltroEstado;
    if (valor !== 'todos' && valor !== 'habilitados' && valor !== 'conSaldo') return;
    this.filtroEstado.set(valor);
    this.aplicarFiltros();
  }

  cambiarBusqueda(event: Event): void {
    this.busqueda = (event.target as HTMLInputElement).value.trim().toLocaleLowerCase('es-AR');
    this.aplicarFiltros();
  }

  seleccionar(cliente: ClienteFila): void {
    this.clienteSeleccionado.set(cliente);
    this.log('Cliente seleccionado', { id: cliente.id, saldo: cliente.saldoCtacte ?? null });
  }
}
