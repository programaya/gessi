import { Component, OnInit, Output, EventEmitter, Input, ViewChild, ElementRef } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PadronService, DatosFiscales, TIPOS_DOCUMENTO } from '@serv/arca/services/padron/padron.service'
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ArcaError } from '@cf/core/errors/arca-error'
import { CommonModule } from '@angular/common';

// Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-cliente-busqueda',
    templateUrl: './cliente-busqueda.component.html',
    styleUrls: ['./cliente-busqueda.component.scss'],

    standalone: true,  // ← Agregado
    imports: [         // ← Nuevo array de imports
        CommonModule,
        ReactiveFormsModule,

        // Material
        MatFormFieldModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatButtonModule
    ],
})
export class ClienteBusquedaComponent implements OnInit {
    @Input() label: string = 'CUIT / DNI del Cliente';
    @Input() placeholder: string = 'Ingrese CUIT o DNI...';
    @Input() required: boolean = false;
    @Input() disabled: boolean = false;

    @Output() clienteSeleccionado = new EventEmitter<DatosFiscales>();
    @Output() error = new EventEmitter<string>();

    @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

    searchControl = new FormControl<string | null>('', this.required ? [Validators.required] : []);
    searching = false;
    searchError: string | undefined = undefined;
    clienteEncontrado: DatosFiscales | undefined = undefined;
    showSuggestions = false;
    private destroy$ = new Subject<void>();

    constructor(private padronService: PadronService) { }

    ngOnInit(): void {
        this.setupSearch();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private setupSearch(): void {
        this.searchControl.valueChanges
            .pipe(
                takeUntil(this.destroy$),
                debounceTime(500),
                distinctUntilChanged()
            )
            .subscribe(value => {
                this.performSearch(value);
            });
    }

    private performSearch(value: string | null): void {
        // Verificar si el valor es null o vacío
        if (!value || value.trim().length < 7) {
            this.clienteEncontrado = undefined;
            this.searchError = undefined;
            this.searching = false;
            return;
        }

        this.searching = true;
        this.searchError = undefined;

        // Determinar si es CUIT o DNI
        const valorLimpio = value.replace(/[-.]/g, '');

        if (valorLimpio.length === 11 && /^\d{11}$/.test(valorLimpio)) {
            // Es CUIT
            this.padronService.consultarPorCUIT(valorLimpio).pipe(
                takeUntil(this.destroy$)
            ).subscribe({
                next: (cliente) => {
                    this.handleClienteEncontrado(cliente);
                },
                error: (error) => {
                    this.handleSearchError(error);
                }
            });
        } else if (valorLimpio.length >= 7 && valorLimpio.length <= 8 && /^\d+$/.test(valorLimpio)) {
            // Es DNI
            this.padronService.consultarPorDNI(valorLimpio).pipe(
                takeUntil(this.destroy$)
            ).subscribe({
                next: (cliente) => {
                    this.handleClienteEncontrado(cliente);
                },
                error: (error) => {
                    this.handleSearchError(error);
                }
            });
        } else {
            this.searchError = 'Ingrese un CUIT (11 dígitos) o DNI (7-8 dígitos) válido';
            this.searching = false;
        }
    }

    private handleClienteEncontrado(cliente: DatosFiscales): void {
        this.clienteEncontrado = cliente;
        this.searching = false;
        this.emitSelection();
    }

    private handleSearchError(error: unknown): void {
        if (error instanceof Error) {
            this.searchError = error.message || 'Error al buscar cliente en AFIP';
        } else if (typeof error === 'string') {
            this.searchError = error;
        } else {
            this.searchError = 'Error al buscar cliente en AFIP';
        }
        this.searching = false;
        if (this.searchError) {
            this.error.emit(this.searchError);
        }
    }

    emitSelection(): void {
        if (this.clienteEncontrado) {
            this.clienteSeleccionado.emit(this.clienteEncontrado);
        }
    }

    clearSearch(): void {
        this.searchControl.setValue('');
        this.clienteEncontrado = undefined;
        this.searchError = undefined;
        this.emitSelection();

        // Enfocar el input después de limpiar
        setTimeout(() => {
            this.searchInput?.nativeElement.focus();
        }, 50);
    }

    onFocus(): void {
        this.showSuggestions = true;
    }

    onBlur(): void {
        // Pequeño delay para permitir clics en botones
        setTimeout(() => {
            this.showSuggestions = false;
        }, 200);
    }

    onKeyPress(event: KeyboardEvent): void {
        // Permitir solo números y guiones
        const charCode = event.key;
        if (!/[\d-]/.test(charCode) && charCode !== 'Backspace' && charCode !== 'Delete' && charCode !== 'ArrowLeft' && charCode !== 'ArrowRight') {
            event.preventDefault();
        }
    }

    getTipoDocumento(): string {
        if (!this.clienteEncontrado) return '';
        return this.padronService.getDescripcionTipoDocumento(
            this.clienteEncontrado.tipoClave === 'CUIT' || this.clienteEncontrado.tipoClave === 'CUIL'
                ? TIPOS_DOCUMENTO.CUIT
                : TIPOS_DOCUMENTO.DNI
        );
    }

    getNombreCompleto(): string {
        if (!this.clienteEncontrado) return '';
        return this.padronService.getNombreCompleto(this.clienteEncontrado);
    }

    getEstado(): string {
        if (!this.clienteEncontrado) return '';
        const estado = this.clienteEncontrado.estadoClave || 'DESCONOCIDO';
        return estado.charAt(0).toUpperCase() + estado.slice(1).toLowerCase();
    }

    getCondicionIVA(): string {
        return this.clienteEncontrado?.condicionIVA || 'No especificada';
    }

    getDomicilio(): string {
        const dom = this.clienteEncontrado?.domicilioFiscal;
        if (!dom) return 'Sin domicilio';
        const partes: string[] = [];
        if (dom.direccion) partes.push(dom.direccion);
        if (dom.localidad) partes.push(dom.localidad);
        if (dom.provincia) partes.push(dom.provincia);
        return partes.join(', ');
    }

    esActivo(): boolean {
        if (!this.clienteEncontrado) return false;
        return this.padronService.estaActivo(this.clienteEncontrado);
    }

    esPersonaFisica(): boolean {
        if (!this.clienteEncontrado) return false;
        return this.padronService.esPersonaFisica(this.clienteEncontrado);
    }

    // Métodos para formateo
    formatearCUIT(cuit: string): string {
        return this.padronService.formatearCUIT(cuit);
    }

    formatearDNI(dni: string): string {
        return this.padronService.formatearDNI(dni);
    }
}