import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PadronService, DatosFiscales } from '../../services/padron/padron.service';
import { FacturacionService, FacturaElectronica, RespuestaFactura } from '../../services/facturacion/facturacion.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TIPOS_COMPROBANTE, TIPOS_CONCEPTO, MONEDAS } from '../../services/facturacion/facturacion.service';

@Component({
  selector: 'app-factura-emision',
  templateUrl: './factura-emision.component.html',
  styleUrls: ['./factura-emision.component.scss']
})
export class FacturaEmisionComponent implements OnInit {
  facturaForm!: FormGroup;
  clienteSeleccionado: DatosFiscales | null = null;
  emitiendo = false;
  respuestaFactura: RespuestaFactura | null = null;
  error: string | null = null;

  tiposComprobante = [
    { value: TIPOS_COMPROBANTE.FACTURA_A, label: 'Factura A' },
    { value: TIPOS_COMPROBANTE.FACTURA_B, label: 'Factura B' },
    { value: TIPOS_COMPROBANTE.FACTURA_C, label: 'Factura C' }
  ];

  tiposConcepto = [
    { value: TIPOS_CONCEPTO.PRODUCTOS, label: 'Productos' },
    { value: TIPOS_CONCEPTO.SERVICIOS, label: 'Servicios' },
    { value: TIPOS_CONCEPTO.PRODUCTOS_Y_SERVICIOS, label: 'Productos y Servicios' }
  ];

  constructor(
    private fb: FormBuilder,
    private padronService: PadronService,
    private facturacionService: FacturacionService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.facturaForm = this.fb.group({
      tipoComprobante: [TIPOS_COMPROBANTE.FACTURA_B, Validators.required],
      puntoVenta: [1, [Validators.required, Validators.min(1)]],
      concepto: [TIPOS_CONCEPTO.PRODUCTOS, Validators.required],
      cbteFecha: [this.getFechaActual(), Validators.required],
      impTotal: [0, [Validators.required, Validators.min(0.01)]],
      impNeto: [0, [Validators.required, Validators.min(0)]],
      impIVA: [0, [Validators.required, Validators.min(0)]],
      moneda: [MONEDAS.PESO_ARGENTINO]
    });
  }

  onClienteSeleccionado(cliente: DatosFiscales): void {
    this.clienteSeleccionado = cliente;
    this.error = null;
  }

  onClienteError(errorMsg: string): void {
    this.error = errorMsg;
    this.clienteSeleccionado = null;
  }

  emitirFactura(): void {
    if (this.facturaForm.invalid || !this.clienteSeleccionado) {
      this.snackBar.open('Complete todos los campos correctamente', 'Cerrar', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.emitiendo = true;
    this.error = null;
    this.respuestaFactura = null;

    const formValue = this.facturaForm.value;

    // Crear factura
    const factura: FacturaElectronica = {
      tipoComprobante: formValue.tipoComprobante,
      puntoVenta: formValue.puntoVenta,
      concepto: formValue.concepto,
      tipoDocumento: this.getTipoDocumentoCliente(),
      nroDocumento: this.clienteSeleccionado!.numeroDocumento,
      cbteDesde: 0,
      cbteHasta: 0,
      cbteFecha: this.formatearFechaAFIP(formValue.cbteFecha),
      impTotal: formValue.impTotal,
      impTotConc: 0,
      impNeto: formValue.impNeto,
      impOpEx: 0,
      impTrib: 0,
      impIVA: formValue.impIVA,
      monId: formValue.moneda,
      monCotiz: 1.0,
      iva: [{
        id: 5, // IVA 21%
        baseImp: formValue.impNeto,
        importe: formValue.impIVA
      }]
    };

    // Emitir
    this.facturacionService.emitirFactura(factura).subscribe({
      next: (respuesta) => {
        this.respuestaFactura = respuesta;
        this.emitiendo = false;
        
        if (respuesta.success) {
          this.snackBar.open('✅ Factura emitida con éxito!', 'Cerrar', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });
          
          // Reset form
          this.facturaForm.reset();
          this.initForm();
          this.clienteSeleccionado = null;
        }
      },
      error: (err) => {
        this.error = err.message || 'Error al emitir factura';
        this.emitiendo = false;
        this.snackBar.open(`❌ ${this.error}`, 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  private getTipoDocumentoCliente(): number {
    if (!this.clienteSeleccionado) return 96; // DNI por defecto
    
    if (this.clienteSeleccionado.tipoClave === 'CUIT' || 
        this.clienteSeleccionado.tipoClave === 'CUIL') {
      return 80; // CUIT
    }
    return 96; // DNI
  }

  private getFechaActual(): string {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${año}-${mes}-${dia}`;
  }

  private formatearFechaAFIP(fecha: string): string {
    // Convierte YYYY-MM-DD a AAAAMMDD
    return fecha.replace(/-/g, '');
  }

  getObservaciones(): string[] {
    return this.facturacionService.getObservacionesFormateadas(this.respuestaFactura!);
  }

  formatearCAE(cae: string): string {
    return this.facturacionService.formatearCAE(cae);
  }
}