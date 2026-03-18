import { Component, OnInit, Output, EventEmitter, Input, ViewChild, ElementRef, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PadronService, DatosFiscales } from '@serv/arca/services/padron/padron.service';
import { takeUntil, take } from 'rxjs/operators';
import { firstValueFrom, Subject } from 'rxjs';
import { CommonModule } from '@angular/common';

// Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Servicios
import { CuitService } from '@serv/arca/cuit/cuit.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { Cliente } from '@dbTabla/clientes.model';

@Component({
    selector: 'app-cliente-busqueda',
    templateUrl: './cliente-busqueda.component.html',
    styleUrls: ['./cliente-busqueda.component.scss'],
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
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

    // ✅ MODIFICACIÓN: setter/getter para disabled
    private _disabled = false;
    @Input()
    set disabled(value: boolean) {
        this._disabled = value;
        if (value) {
            this.cuitControl.disable({ emitEvent: false });
        } else {
            this.cuitControl.enable({ emitEvent: false });
        }
    }
    get disabled(): boolean {
        return this._disabled;
    }

    @Input() clienteId: string | null = null;
    @Input() cuitInicial: string | null = null;
    @Input() flagFactura: boolean = false;

    @Output() clienteSeleccionado = new EventEmitter<DatosFiscales>();
    @Output() error = new EventEmitter<string>();
    @Output() cuitFormateado = new EventEmitter<string>();
    @Output() clienteDuplicadoId = new EventEmitter<string | null>();

    @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

    cuitControl = new FormControl<string | null>('', this.required ? [Validators.required] : []);
    searching = false;
    searchError: string | undefined = undefined;
    clienteEncontrado: DatosFiscales | undefined = undefined;
    private destroy$ = new Subject<void>();
    private isProcessing = false;

    #dbService = inject(NgxIndexedDBService);
    #alertaService = inject(DipsAlertaService);

    constructor(
        private padronService: PadronService,
        private _cuitService: CuitService,
    ) { }

    ngOnInit(): void {
        // Sincronizar valor inicial desde el padre
        if (this.cuitInicial) {
            this.cuitControl.setValue(this.cuitInicial, { emitEvent: false });
        }

        // ✅ Aplicar estado disabled inicial si corresponde
        if (this._disabled) {
            this.cuitControl.disable({ emitEvent: false });
        }
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private performSearch(value: string | null): void {
        if (!value || value.trim().length < 7) {
            this.clienteEncontrado = undefined;
            this.searchError = undefined;
            this.searching = false;
            return;
        }

        this.searching = true;
        this.searchError = undefined;

        const valorLimpio = value.replace(/[-.]/g, '');

        if (valorLimpio.length === 11 && /^\d{11}$/.test(valorLimpio)) {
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
        } else {
            this.clienteSeleccionado.emit(undefined);
            this.clienteDuplicadoId.emit(null);
        }
    }

    clearSearch(): void {
        this.cuitControl.setValue('');
        this.clienteEncontrado = undefined;
        this.searchError = undefined;
        this.emitSelection();

        setTimeout(() => {
            this.searchInput?.nativeElement.focus();
        }, 50);
    }

    onBlur(): void {
        if (!this.isProcessing && this.cuitControl.value && this.cuitControl.value.trim().length >= 7) {
            this.onEnter();
        }
    }

    onKeyPress(event: KeyboardEvent): void {
        const charCode = event.key;
        if (!/[\d-]/.test(charCode) && charCode !== 'Backspace' && charCode !== 'Delete' && charCode !== 'ArrowLeft' && charCode !== 'ArrowRight') {
            event.preventDefault();
        }
    }

    async onEnter(): Promise<void> {
        if (this.isProcessing) {
            return;
        }

        const cuit = this.cuitControl.value;
        if (!cuit || cuit.trim().length < 7) {
            return;
        }

        this.isProcessing = true;

        try {
            const cuitArmado = await this._cuitFormat(cuit);

            if (!cuitArmado) {
                return;
            }

            this.cuitFormateado.emit(cuitArmado);
            const idDuplicado = await this._verificarCuitDuplicado(cuitArmado);
            this.clienteDuplicadoId.emit(idDuplicado);

        } catch (error) {
            console.error('Error en onEnter:', error);
        } finally {
            this.isProcessing = false;
        }
    }

    private async _cuitFormat(cuit: string): Promise<string | null> {
        try {
            const cuitPromise = firstValueFrom(
                this._cuitService.getCuitArmado().pipe(take(1))
            );

            await this._cuitService.armaCUIT(cuit);
            const cuitArmado = await cuitPromise;

            if (cuitArmado) {
                this.cuitControl.setValue(cuitArmado, { emitEvent: false });
                return cuitArmado;
            }

            return null;
        } catch (error) {
            console.error('Error al procesar CUIT:', error);
            return null;
        }
    }

    private async _verificarCuitDuplicado(cuit: string): Promise<string | null> {
        if (!cuit) {
            return null;
        }

        try {
            const idActual = this.clienteId ?? undefined;
            const resultado = await this._verificarCampoDuplicadoConId('clientes', 'cuitIndex', cuit, idActual);

            if (resultado && !this.flagFactura) {
                this.#alertaService.warning('CUIT ya existe.', '', 3000, true);
            }

            return resultado;
        } catch (error) {
            console.error('Error verificando duplicado:', error);
            return null;
        }
    }

    private async _verificarCampoDuplicadoConId(
        storeName: string,
        indexName: string,
        valor: string,
        idActual?: string
    ): Promise<string | null> {
        if (!valor) {
            return null;
        }

        return new Promise<string | null>((resolve, reject) => {
            this.#dbService.getAllByIndex(storeName, indexName, IDBKeyRange.only(valor))
                .subscribe({
                    next: (resultados: unknown[]) => {
                        const clientes: Cliente[] = resultados.filter((item): item is Cliente => {
                            return typeof item === 'object' && item !== null && 'id' in item && 'cuit' in item;
                        }) as Cliente[];

                        if (clientes && clientes.length > 0) {
                            if (idActual) {
                                const otroCliente = clientes.find(item => item.id !== idActual);
                                resolve(otroCliente ? otroCliente.id : null);
                            } else {
                                resolve(clientes[0].id);
                            }
                        } else {
                            resolve(null);
                        }
                    },
                    error: (error) => {
                        console.error('Error verificando duplicado:', error);
                        reject(error);
                    }
                });
        });
    }
}