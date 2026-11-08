/** Pestaña de cartera: búsqueda, filtros, ordenamiento y paginación de saldos persistidos.
 * Seleccionar una fila comunica el cliente al padre mediante el servicio compartido.
 */
import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DOCUMENT } from '@angular/common';
import { MatSortModule, Sort } from '@angular/material/sort';
import { ordenarConsulta } from '../ctacte-cliente.sort';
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
    imports: [MatSortModule, CurrencyPipe, FormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule,
        MatButtonModule, MatIconModule, MatTooltipModule, MatPaginatorModule],
    templateUrl: './ctacte-clientes.component.html', styleUrl: './ctacte-clientes.component.scss'
})
export class CtacteClientesComponent {
    readonly estado = inject(CtacteClienteService);
    private readonly documento = inject(DOCUMENT);
    readonly estados = ESTADOS_CUENTA;
    readonly clasificar = estadoCuenta;
    readonly pagina = signal(0);
    readonly cantidad = signal(10);
    readonly indice = computed(() => Math.min(this.pagina(), Math.max(0, Math.ceil(this.estado.filtrados().length / this.cantidad()) - 1)));
    readonly orden = signal<Sort>({ active: '', direction: '' });
    readonly ordenados = computed(() => ordenarConsulta(this.estado.filtrados(), this.orden(), (c, columna) => {
        switch (columna) {
            case 'nombre': return c.nombre;
            case 'limite': return c.limiteCredito === 0 ? Infinity : c.limiteCredito;
            case 'saldo': return this.estado.saldoValido(c) ? c.saldo : null;
            case 'estado': return this.estado.estadoTexto(c);
            default: return null;
        }
    }));
    readonly filas = computed(() => this.ordenados().slice(this.indice() * this.cantidad(), (this.indice() + 1) * this.cantidad()));
    /** Ordena toda la consulta antes de paginar y vuelve a su primera página. */
    ordenar(orden: Sort): void { this.orden.set(orden); this.pagina.set(0); }
    /** Actualiza la página visible sin descartar filtros ni selección. */
    paginar(evento: PageEvent): void { this.pagina.set(evento.pageIndex); this.cantidad.set(evento.pageSize); }
    /** Exporta solamente la cartera filtrada, sin simular datos faltantes. */
    exportar(): void {
        exportarCsv('cuentas-corrientes.csv', ['Identificador', 'Cliente', 'Limite', 'Saldo', 'Estado'],
            this.ordenados().map(c => [c.id, c.nombre, c.limiteCredito === 0 ? 'Sin límite' : c.limiteCredito,
                this.estado.saldoValido(c) ? c.saldo : 'Sin informar', this.estado.estadoTexto(c)]));
    }
    /** Imprime todos los resultados filtrados en el orden del listado, sin la
     * paginación ni el shell. Los textos se insertan como nodos para evitar HTML
     * procedente de datos de clientes. No escribe ni transmite registros.
     */
    imprimir(): void {
        if (this.estado.cargando() || this.estado.error() || !this.ordenados().length) return;
        const ventana = this.documento.defaultView?.open('', '_blank', 'width=1000,height=750');
        if (!ventana) return;
        ventana.opener = null;
        const doc = ventana.document;
        doc.title = 'Cuentas corrientes de clientes';
        const estilo = doc.createElement('style');
        estilo.textContent = '@page { size: A4 landscape; margin: 15mm; } body { font: 12px Arial, sans-serif; color: #222; } table { width: 100%; border-collapse: collapse; } th, td { padding: 9px; border-bottom: 1px solid #ddd; text-align: left; } thead { display: table-header-group; } tr { break-inside: avoid; }';
        doc.head.append(estilo);
        const titulo = doc.createElement('h1');
        titulo.textContent = 'Cuentas corrientes de clientes';
        const resumen = doc.createElement('p');
        resumen.textContent = `${this.ordenados().length} clientes · Resultados filtrados · ${new Date().toLocaleDateString('es-AR')}`;
        const tabla = doc.createElement('table');
        const cabecera = tabla.createTHead().insertRow();
        for (const texto of ['Cliente', 'Límite de crédito', 'Saldo', 'Estado']) {
            const celda = doc.createElement('th');
            celda.scope = 'col';
            celda.textContent = texto;
            cabecera.append(celda);
        }
        const moneda = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });
        const cuerpo = tabla.createTBody();
        for (const cliente of this.ordenados()) {
            const fila = cuerpo.insertRow();
            for (const texto of [cliente.nombre, cliente.limiteCredito === 0 ? 'Sin límite' : moneda.format(cliente.limiteCredito),
                this.estado.saldoValido(cliente) ? moneda.format(cliente.saldo) : 'Sin informar', this.estado.estadoTexto(cliente)]) {
                fila.insertCell().textContent = texto;
            }
        }
        doc.body.append(titulo, resumen, tabla);
        ventana.focus();
        ventana.print();
    }

}
