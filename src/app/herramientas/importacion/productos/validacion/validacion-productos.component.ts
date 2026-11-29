/** Compara los SKU del CSV con el catálogo local y presenta el resultado sin modificar datos. */
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Producto } from '@dbTabla/producto.model';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { firstValueFrom } from 'rxjs';
import { ProductoService } from '@dbIx/producto.service';
import { CsvService } from '../../csv.service';

type EstadoFila = 'nuevo' | 'existente' | 'revisar';
type Filtro = 'todos' | 'nuevo' | 'existente' | 'paraImportar';
interface FilaProducto {
    linea: number;
    sku: string;
    nombre: string;
    precio: string;
    estado: EstadoFila;
    skuExistente: boolean;
    observacion: string;
    valores?: string[];
    producto?: Producto;
}

@Component({
    selector: 'app-validacion-productos',
    imports: [MatIconModule, MatPaginatorModule, MatSortModule, MatDialogModule, MatButtonModule],
    templateUrl: './validacion-productos.component.html',
    styleUrl: './validacion-productos.component.scss'
})
export class ValidacionProductosComponent implements OnInit, OnDestroy {
    @Input({ required: true }) archivo!: File;
    @Input({ required: true }) separador!: string;
    @Input({ required: true }) columnas!: { nombre: string; campo: string }[];
    @Input() confirmacion = false;
    @Input() filasSeleccionadas = new Set<number>();
    @Output() analisisListo = new EventEmitter<boolean>();
    @Output() importar = new EventEmitter<'todos' | 'nuevos' | 'existentes'>();
    @Input() importacionDeshabilitada = false;
    @ViewChild('revision') revision!: TemplateRef<unknown>;
    filaRevision: FilaProducto | null = null;
    readonly secciones = [
        { nombre: 'General', campos: ['tipo', 'sku', 'nombre', 'ean', 'descripcion', 'categoria', 'subcategoria', 'etiquetas'] },
        { nombre: 'Precios', campos: ['precioPublico', 'margenPublico', 'descuentoMaximo', 'precioxMayor', 'margenxMayor', 'minimoxMayor', 'costoProducto', 'costoAdicional', 'costoTotal', 'costoPromedio'] },
        { nombre: 'Inventario', campos: ['stock', 'stkMinimo', 'stkMaximo', 'unidCompra', 'unidVenta', 'factor', 'ubicacion', 'peso', 'volumen'] },
        { nombre: 'Impuestos', campos: ['iva', 'ingBr', 'impIntI', 'impIntP', 'PersIva', 'PersIB', 'PersGan', 'ImpNac', 'ImpMun', 'ImpPrv'] }
    ];
    readonly nombres: Record<string, string> = {
        tipo: 'Tipo', sku: 'SKU', nombre: 'Nombre', ean: 'Código de barras', descripcion: 'Descripción', categoria: 'Categoría', subcategoria: 'Subcategoría', etiquetas: 'Etiquetas',
        precioPublico: 'Precio público', margenPublico: 'Margen público', descuentoMaximo: 'Descuento máximo', precioxMayor: 'Precio mayorista', margenxMayor: 'Margen mayorista', minimoxMayor: 'Mínimo mayorista', costoProducto: 'Costo de producto', costoAdicional: 'Costo adicional', costoTotal: 'Costo total', costoPromedio: 'Costo promedio',
        stock: 'Existencia', stkMinimo: 'Stock mínimo', stkMaximo: 'Stock máximo', unidCompra: 'Unidad de compra', unidVenta: 'Unidad de venta', factor: 'Factor', ubicacion: 'Ubicación', peso: 'Peso', volumen: 'Volumen',
        iva: 'IVA (código)', ingBr: 'Ingresos brutos', impIntI: 'Impuesto interno (importe)', impIntP: 'Impuesto interno (%)', PersIva: 'Percepción IVA', PersIB: 'Percepción ingresos brutos', PersGan: 'Percepción ganancias', ImpNac: 'Impuesto nacional', ImpMun: 'Impuesto municipal', ImpPrv: 'Impuesto provincial'
    };
    filas: FilaProducto[] = [];
    filtro: Filtro = 'todos';
    filasFiltradas: FilaProducto[] = [];
    pagina = 0;
    tamanioPagina = 10;
    private orden: Sort = { active: 'linea', direction: 'asc' };
    private comparador = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
    cargando = true;
    error = '';
    private destruido = false;

    constructor(private csv: CsvService, private productos: ProductoService, private dialog: MatDialog) {}

    /** Muestra la fila sin modificarla ni actualizar el catálogo. */
    revisarFila(fila: FilaProducto): void {
        this.filaRevision = fila;
        this.dialog.open(this.revision, { width: '900px', maxWidth: '95vw', maxHeight: '90vh', autoFocus: 'dialog' });
    }

    /** Conserva el texto original del CSV y distingue campos no asignados de valores vacíos. */
    valorCsv(campo: string): string {
        const indice = this.columnas.findIndex(columna => columna.campo === campo);
        return indice < 0 ? 'No asignado' : this.filaRevision?.valores?.[indice] ?? 'Sin dato';
    }

    /** Presenta el valor persistido sin aplicar reglas de importación aún pendientes. */
    valorActual(campo: string): string {
        const producto = this.filaRevision?.producto;
        if (!producto) return campo === 'tipo' && this.filaRevision?.estado === 'nuevo' ? 'Producto (predeterminado)' : '—';
        const valor = (producto as unknown as Record<string, unknown>)[campo];
        return valor == null || valor === '' ? '—' : Array.isArray(valor) ? valor.join(', ') || '—' : String(valor);
    }

    /** La vista se crea al entrar al paso, por lo que siempre usa la asignación vigente. */
    ngOnInit(): void { void this.analizar(); }

    /** Ignora resultados de consultas que terminen después de abandonar el paso. */
    ngOnDestroy(): void { this.destruido = true; }

    /** Devuelve únicamente la página actual de los resultados ya filtrados y ordenados. */
    get filasVisibles(): FilaProducto[] {
        const inicio = this.pagina * this.tamanioPagina;
        return this.filasFiltradas.slice(inicio, inicio + this.tamanioPagina);
    }

    /** Cambiar de filtro vuelve a la primera página para no ocultar resultados. */
    seleccionarFiltro(filtro: Filtro): void {
        this.filtro = filtro;
        this.pagina = 0;
        this.actualizarFilas();
    }

    /** Aplica el orden a todas las filas filtradas antes de paginarlas. */
    cambiarOrden(orden: Sort): void {
        this.orden = orden;
        this.pagina = 0;
        this.actualizarFilas();
    }

    /** Mantiene el índice y tamaño elegidos en el paginador de Material. */
    cambiarPagina(evento: PageEvent): void {
        this.pagina = evento.pageIndex;
        this.tamanioPagina = evento.pageSize;
    }

    /** Los precios se comparan como texto natural hasta definir el formato numérico del CSV. */
    private actualizarFilas(): void {
        const resultados = this.filtro === 'todos' ? [...this.filas] : this.filtro === 'paraImportar'
            ? this.filas.filter(fila => !this.filasSeleccionadas.has(fila.linea))
            : this.filas.filter(fila => this.filtro === 'existente' ? fila.skuExistente : fila.estado === 'nuevo');
        const { active, direction } = this.orden;
        const columnas: (keyof FilaProducto)[] = ['linea', 'sku', 'nombre', 'precio', 'estado', 'observacion'];
        if (direction && columnas.includes(active as keyof FilaProducto)) {
            const columna = active as keyof FilaProducto;
            const multiplicador = direction === 'asc' ? 1 : -1;
            resultados.sort((a, b) => multiplicador * (columna === 'linea'
                ? a.linea - b.linea
                : this.comparador.compare(String(a[columna]), String(b[columna]))));
        }
        this.filasFiltradas = resultados;
    }

    /** Un SKU existente también se cuenta si la fila tiene datos para revisar. */
    contar(estado: 'nuevo' | 'existente'): number {
        return this.filas.filter(fila => estado === 'existente' ? fila.skuExistente : fila.estado === 'nuevo').length;
    }

    /** Una fila marcada queda fuera de la selección para importar; no escribe datos. */
    seleccionarFila(linea: number, seleccionada: boolean): void {
        if (seleccionada) this.filasSeleccionadas.add(linea);
        else this.filasSeleccionadas.delete(linea);
        if (this.filtro === 'paraImportar') {
            this.actualizarFilas();
            this.pagina = Math.min(this.pagina, Math.max(0, Math.ceil(this.filasFiltradas.length / this.tamanioPagina) - 1));
        }
    }

    /** Lee las filas y compara por igualdad exacta con SKU de IndexedDB; no valida ni guarda productos. */
    private async analizar(): Promise<void> {
        try {
            const [registros, productos] = await Promise.all([
                this.csv.leerFilas(this.archivo, this.separador),
                firstValueFrom(this.productos.getAllProductos())
            ]);
            if (this.destruido) return;
            if (!registros.length) throw new Error('Archivo vacío');
            const indiceSku = this.columnas.findIndex(columna => columna.campo === 'sku');
            const indiceNombre = this.columnas.findIndex(columna => columna.campo === 'nombre');
            const indicePrecio = this.columnas.findIndex(columna => columna.campo === 'precioPublico');
            if (indiceSku < 0) throw new Error('SKU sin asignar');
            const productosPorSku = new Map(productos.map(producto => [producto.sku, producto]));
            this.filas = registros.slice(1).map(registro => {
                const sku = (registro.valores[indiceSku] ?? '').trim();
                const irregular = registro.valores.length !== this.columnas.length;
                const skuExistente = !!sku && productosPorSku.has(sku);
                const estado: EstadoFila = !sku || irregular ? 'revisar' : skuExistente ? 'existente' : 'nuevo';
                return {
                    linea: registro.linea, sku, skuExistente, valores: registro.valores, producto: productosPorSku.get(sku),
                    nombre: indiceNombre < 0 ? '' : registro.valores[indiceNombre] ?? '',
                    precio: indicePrecio < 0 ? '' : registro.valores[indicePrecio] ?? '',
                    estado,
                    observacion: irregular ? 'Cantidad de columnas incorrecta' : !sku ? 'Falta el SKU' : ''
                };
            });
            if (this.confirmacion) this.filas = this.filas.filter(fila => !this.filasSeleccionadas.has(fila.linea));
            this.actualizarFilas();
            this.analisisListo.emit(true);
        } catch (error) {
            if (this.destruido) return;
            console.error('[GESSI][STOCK] No se pudo analizar el archivo o consultar productos.', error);
            this.analisisListo.emit(false);
            this.error = 'No se pudo analizar el CSV o consultar los productos. Revisá el archivo y volvé a intentarlo.';
        } finally {
            if (!this.destruido) this.cargando = false;
        }
    }
}
