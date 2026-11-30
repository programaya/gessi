/** Coordina el asistente CSV y la confirmación de importación de productos. */
import { ChangeDetectorRef, Component, EventEmitter, Input, Output, TemplateRef, ViewChild } from '@angular/core';
import { CsvService } from '../csv.service';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatStepper, MatStepperModule } from '@angular/material/stepper';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ValidacionProductosComponent } from '../productos/validacion/validacion-productos.component';
import { ImportacionProductosService, ModalidadImportacion, ResultadoProducto } from '../productos/importacion-productos.service';

type TipoImportacion = 'productos' | 'clientes';

@Component({
    selector: 'app-asistente-csv',
    imports: [FormsModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatSelectModule, MatStepperModule, MatDialogModule, ValidacionProductosComponent],
    templateUrl: './asistente-csv.component.html',
    styleUrl: './asistente-csv.component.scss'
})
export class AsistenteCsvComponent {
    @Input({ required: true }) tipoImportacion!: TipoImportacion;
    @Input({ required: true }) campos: { valor: string; nombre: string }[] = [];
    @Input() requeridos: string[] = [];
    @Output() regresar = new EventEmitter<void>();

    @ViewChild('stepper') stepper!: MatStepper;
    @ViewChild('avisoProceso') avisoProceso!: TemplateRef<unknown>;
    @ViewChild('avisoSkuDuplicado') avisoSkuDuplicado!: TemplateRef<unknown>;
    constructor(private csvService: CsvService, private dialog: MatDialog, private cdr: ChangeDetectorRef, private importacion: ImportacionProductosService) {}
    confirmacionLista = false;
    modalidadImportacion: ModalidadImportacion = 'todos';
    resultados: ResultadoProducto[] = [];
    totalFilas = 0;
    procesando = false;
    procesado = false;
    errorProceso = '';
    vistaResultadoHabilitada = false;

    /** Confirma la modalidad antes de modificar el catálogo. */
    abrirAvisoProceso(modalidad: ModalidadImportacion): void {
        if (!this.confirmacionLista || this.procesando || this.procesado || !this.archivo) return;
        this.modalidadImportacion = modalidad;
        this.dialog.open(this.avisoProceso, { width: '560px', maxWidth: '95vw', autoFocus: 'dialog' });
    }

    /** Procesa una sola vez; el servicio garantiza que el lote local se confirme completo. */
    async procesarImportacion(): Promise<void> {
        if (!this.archivo || this.procesando || this.procesado) return;
        this.dialog.closeAll();
        this.procesando = true;
        this.errorProceso = '';
        try {
            const filas = await this.csvService.leerFilas(this.archivo, this.separador);
            this.totalFilas = Math.max(0, filas.length - 1);
            this.resultados = await this.importacion.importar(this.archivo, this.separador, this.columnas, this.filasExcluidas, this.modalidadImportacion);
            this.procesado = true;
            this.vistaResultadoHabilitada = true;
            this.cdr.detectChanges();
            this.stepper.next();
        } catch (error) {
            this.errorProceso = error instanceof Error ? error.message : 'No se pudo procesar la importación.';
        } finally { this.procesando = false; }
    }

    /** Muestra el valor guardado de una columna asignada, incluso si es cero. */
    valorResultado(producto: ResultadoProducto['anterior'], campo: string): string {
        if (!producto) return '—';
        const valor = producto[campo];
        return valor == null || valor === '' ? '—' : String(valor);
    }
    /** Resume únicamente las escrituras confirmadas y las filas que quedaron fuera. */
    get nuevosImportados(): number { return this.resultados.filter(resultado => !resultado.anterior).length; }
    get existentesImportados(): number { return this.resultados.length - this.nuevosImportados; }
    get noImportados(): number { return this.totalFilas - this.resultados.length; }
    filasExcluidas = new Set<number>();
    validacionLista = false;

    /** Una nueva correspondencia invalida las exclusiones de la revisión anterior. */
    cambiarPaso(evento: StepperSelectionEvent): void {
        if (evento.selectedIndex === 3) this.confirmacionLista = false;
        if (evento.selectedIndex === 2) {
            if (evento.previouslySelectedIndex < 2) this.filasExcluidas = new Set<number>();
            this.validacionLista = false;
        }
    }

    archivo: File | null = null;
    errorArchivo = '';
    arrastrando = false;
    separador = ';';
    columnas: { nombre: string; campo: string }[] = [];
    leyendo = false;
    private revisionArchivo = 0;
    private revisionSku = 0;
    verificandoSku = false;
    skuValido = false;
    errorSku = '';

    /** Verifica el archivo completo al avanzar; los SKU vacíos se revisan en la validación posterior. */
    async avanzarColumnas(): Promise<void> {
        if (!this.correspondenciaCompleta || this.verificandoSku) return;
        if (this.tipoImportacion !== 'productos') {
            this.stepper.next();
            return;
        }
        const indice = this.columnas.findIndex(columna => columna.campo === 'sku');
        if (indice < 0 || !this.archivo) return;
        const revision = ++this.revisionSku;
        this.verificandoSku = true;
        this.errorSku = '';
        try {
            const filas = await this.csvService.leerFilas(this.archivo, this.separador);
            if (revision !== this.revisionSku) return;
            const vistos = new Set<string>();
            const duplicado = filas.slice(1).some(fila => {
                const sku = (fila.valores[indice] ?? '').trim();
                if (!sku) return false;
                if (vistos.has(sku)) return true;
                vistos.add(sku);
                return false;
            });
            if (duplicado) {
                this.archivo = null;
                this.columnas = [];
                this.filasExcluidas = new Set<number>();
                this.validacionLista = false;
                this.confirmacionLista = false;
                this.vistaResultadoHabilitada = false;
                this.stepper.reset();
                this.dialog.open(this.avisoSkuDuplicado, { width: '560px', maxWidth: '95vw', autoFocus: 'dialog' });
            } else {
                this.skuValido = true;
                this.cdr.detectChanges();
                this.stepper.next();
            }
        } catch {
            if (revision === this.revisionSku) this.errorSku = 'No se pudo leer el CSV completo. Revisá su contenido y volvé a cargarlo.';
        } finally {
            if (revision === this.revisionSku) this.verificandoSku = false;
        }
    }

    /** Descarta resultados de lecturas anteriores cuando cambia el archivo o separador. */
    reiniciarVerificacionSku(): void {
        this.revisionSku++;
        this.skuValido = false;
        this.verificandoSku = false;
        this.errorSku = '';
    }
    /** Comprueba la asignación de un campo sin interpretar todavía los valores de las filas. */
    campoAsignado(campo: string): boolean {
        return this.columnas.some(columna => columna.campo === campo);
    }

    /** Solo señala un encabezado reconocido mientras su campo requerido no esté asignado. */
    campoRequeridoFaltante(columna: { nombre: string; campo: string }): string {
        const encabezado = columna.nombre.trim().toLocaleLowerCase('es');
        return this.requeridos.find(campo => campo.toLocaleLowerCase('es') === encabezado && !this.campoAsignado(campo)) ?? '';
    }

    /** Sin reglas configuradas no se habilita el avance hasta definirlas. */
    get correspondenciaCompleta(): boolean {
        return this.requeridos.length > 0 && this.requeridos.every(campo => this.campoAsignado(campo));
    }

    /** Interpreta la primera fila UTF-8; no procesa ni guarda los registros del archivo. */
    async leerColumnas(): Promise<void> {
        if (!this.archivo) return;
        const revision = ++this.revisionArchivo;
        this.reiniciarVerificacionSku();
        this.leyendo = true;
        this.columnas = [];
        this.errorArchivo = '';
        try {
            const campos = await this.csvService.leerEncabezados(this.archivo, this.separador);
            if (revision !== this.revisionArchivo) return;
            this.columnas = campos.map(nombre => ({ nombre, campo: '' }));
        } catch {
            if (revision === this.revisionArchivo) this.errorArchivo = 'No se pudo leer el encabezado. Revise el archivo UTF-8 y el separador.';
        } finally {
            if (revision === this.revisionArchivo) this.leyendo = false;
        }
    }

    /** Evita asignar dos columnas al mismo campo sin decidir cómo combinarlas. */
    campoOcupado(valor: string, indice: number): boolean {
        return this.columnas.some((columna, i) => i !== indice && columna.campo === valor);
    }

    /** Invalida lecturas pendientes y vuelve a los paneles de importación. */
    volver(): void {
        this.revisionArchivo++;
        this.regresar.emit();
    }

    /** Recibe un archivo elegido en el selector nativo, permitiendo volver a elegir el mismo. */
    seleccionarArchivo(evento: Event): void {
        const input = evento.target as HTMLInputElement;
        if (input.files?.length) this.validarArchivo(input.files);
        input.value = '';
    }

    /** Permite soltar el archivo sin que el navegador lo abra fuera de la aplicación. */
    alArrastrar(evento: DragEvent): void {
        evento.preventDefault();
        this.arrastrando = true;
    }

    /** Recibe los archivos soltados y evita la navegación predeterminada del navegador. */
    alSoltar(evento: DragEvent): void {
        evento.preventDefault();
        this.arrastrando = false;
        if (evento.dataTransfer?.files.length) this.validarArchivo(evento.dataTransfer.files);
    }

    /** Solo acepta un CSV por extensión; su contenido se validará en etapas posteriores. */
    private validarArchivo(archivos: FileList): void {
        this.revisionArchivo++;
        this.reiniciarVerificacionSku();
        this.columnas = [];
        this.leyendo = false;
        this.archivo = null;
        this.procesado = false;
        this.vistaResultadoHabilitada = false;
        this.resultados = [];
        if (archivos.length !== 1 || !archivos[0].name.toLowerCase().endsWith('.csv')) {
            this.errorArchivo = 'Seleccione un único archivo con extensión .csv.';
            return;
        }
        this.errorArchivo = '';
        this.archivo = archivos[0];
    }
}
