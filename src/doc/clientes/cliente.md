import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { PadronService, DatosFiscales, TIPOS_DOCUMENTO } from '../../services/padron/padron.service';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'app-cliente-busqueda',
  templateUrl: './cliente-busqueda.component.html',
  styleUrls: ['./cliente-busqueda.component.scss']
})
export class ClienteBusquedaComponent implements OnInit {
  @Input() label: string = 'Buscar Cliente';
  @Input() placeholder: string = 'Ingrese CUIT o DNI...';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  
  @Output() clienteSeleccionado = new EventEmitter<DatosFiscales>();
  @Output() error = new EventEmitter<string>();

  searchControl = new FormControl('', this.required ? [Validators.required] : []);
  searching = false;
  searchError: string | null = null;
  clienteEncontrado: DatosFiscales | null = null;
  showSuggestions = false;

  constructor(private padronService: PadronService) {}

  ngOnInit(): void {
    this.setupSearch();
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged(),
        switchMap(value => this.searchCliente(value))
      )
      .subscribe();
  }

  private searchCliente(value: string): Observable<void> {
    if (!value || value.length < 7) {
      this.clienteEncontrado = null;
      this.searchError = null;
      this.searching = false;
      return of();
    }

    this.searching = true;
    this.searchError = null;

    // Determinar si es CUIT o DNI
    const valorLimpio = value.replace(/[-.]/g, '');

    if (valorLimpio.length === 11 && /^\d{11}$/.test(valorLimpio)) {
      // Es CUIT
      return this.padronService.consultarPorCUIT(valorLimpio).pipe(
        switchMap(cliente => {
          this.clienteEncontrado = cliente;
          this.searching = false;
          this.emitSelection();
          return of();
        }),
        catchError(error => {
          this.searchError = error.message || 'Error al buscar cliente';
          this.searching = false;
          this.error.emit(this.searchError);
          return of();
        })
      );
    } else if (valorLimpio.length >= 7 && valorLimpio.length <= 8 && /^\d+$/.test(valorLimpio)) {
      // Es DNI
      return this.padronService.consultarPorDNI(valorLimpio).pipe(
        switchMap(cliente => {
          this.clienteEncontrado = cliente;
          this.searching = false;
          this.emitSelection();
          return of();
        }),
        catchError(error => {
          this.searchError = error.message || 'Error al buscar cliente';
          this.searching = false;
          this.error.emit(this.searchError);
          return of();
        })
      );
    } else {
      this.searchError = 'Ingrese un CUIT (11 dígitos) o DNI (7-8 dígitos) válido';
      this.searching = false;
      return of();
    }
  }

  emitSelection(): void {
    if (this.clienteEncontrado) {
      this.clienteSeleccionado.emit(this.clienteEncontrado);
    }
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.clienteEncontrado = null;
    this.searchError = null;
    this.emitSelection();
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
    return this.padronService.getNombreCompleto(this.clienteEncontrado!);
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
    return `${dom.direccion || ''}, ${dom.localidad || ''}, ${dom.provincia || ''}`.replace(/^, |, $/g, '');
  }
}