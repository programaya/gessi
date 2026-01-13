// app/emitir/forma/factura-forma.component.ts
import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';

// Servicios propios
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { ProductoBusquedaService, ProductoBusquedaResultado } from '../../services/producto-busqueda.service';
import { FacturacionService, ItemFactura } from '../../services/facturacion.service';
import { CamposValidacionService } from '../../services/campos-validacion.service';

@Component({
  selector: 'app-factura-forma',
  templateUrl: './factura-forma.component.html',
  styleUrls: ['./factura-forma.component.scss'],
  imports: [
    RouterLink,
    ReactiveFormsModule,
    NgIf,

    // Material
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule
  ],
})
export class FacturaFormaComponent implements OnInit {
  @ViewChild("cmpCodigo", { static: true }) cmpCodigo!: ElementRef;
  @ViewChild("cmpCantidad", { static: true }) cmpCantidad!: ElementRef;
  @ViewChild("cmpUnitario", { static: true }) cmpUnitario!: ElementRef;
  @ViewChild('formDirective') formDirective: any;

  facturaForm: FormGroup;
  total: number = 0;

  flagLectorBarra: boolean = true; // activa y desactiva el scanner
  flagScanner: boolean = true;   // el aparato no esta presente
  edicion: boolean = false;

  constructor(
    private fb: FormBuilder,
    private productoBusquedaService: ProductoBusquedaService,
    private facturacionService: FacturacionService,
    private camposValidacionService: CamposValidacionService,
    private alertService: DipsAlertaService
  ) {
    this.facturaForm = this.fb.group({
      codigo: ['', Validators.required],
      cantidad: [0, [Validators.required, Validators.min(0)]],
      unitario: [0, [Validators.required, Validators.min(0.01)]]
    });
  }

  ngOnInit(): void {
    // Suscribirse al total para actualizarlo
    this.facturacionService.itemsService.getTotal().subscribe(total => {
      this.total = total;
    });
  }

  onKeyPressNumber(event: KeyboardEvent): boolean {
    return this.camposValidacionService.onKeyPressNumber(event);
  }

  onKeyPressDecimal(event: KeyboardEvent): boolean {
    return this.camposValidacionService.onKeyPressDecimal(event);
  }

  onEnter(campo: string, event: any) {
    event.preventDefault();

    switch (campo) {
      case 'codigo':
        if (this.flagLectorBarra) {
          // Modo lector de barras: buscar y agregar automáticamente
          this.procesarCodigoLectorBarra();
        } else {
          // Modo normal: buscar producto y preparar para edición
          this.procesarCodigoNormal();
        }
        break;

      case 'cantidad':
        this.cmpUnitario.nativeElement.focus();
        break;

      case 'unitario':
        this.agregarItem();
        break;
    }
  }

  onCodigoBlur(event: any) {
    if (!this.flagLectorBarra) {
      const codigo = this.facturaForm.get('codigo')?.value;
      if (codigo && codigo.trim()) {
        this.procesarCodigoNormal();
      }
    }
  }

  private procesarCodigoLectorBarra(): void {
    const codigo = this.facturaForm.get('codigo')?.value;
    if (codigo && codigo.trim()) {
      this.productoBusquedaService.buscarProducto(codigo).subscribe({
        next: (resultado: ProductoBusquedaResultado) => {
          if (resultado.producto) {
            // Para productos de balanza, usar la cantidad calculada
            const cantidad = resultado.tipoBusqueda === 'balanza' ? resultado.cantidad || 1 : 1;
            this.agregarProductoAutomatico(resultado.producto, cantidad);
          } else {
            // No se encontró el producto, mostrar alerta y limpiar campo
            this.alertService.danger('Producto no encontrado', undefined, 3000);
            this.limpiarCampoCodigo();
          }
        },
        error: (error) => {
          console.error('Error buscando producto:', error);
          this.alertService.danger('Producto no encontrado', undefined, 3000);
          this.limpiarCampoCodigo();
        }
      });
    }
  }

  private procesarCodigoNormal(): void {
    const codigo = this.facturaForm.get('codigo')?.value;
    if (codigo && codigo.trim()) {
      this.productoBusquedaService.buscarProducto(codigo).subscribe({
        next: (resultado: ProductoBusquedaResultado) => {
          if (resultado.producto) {
            this.completarProductoNormal(resultado.producto);
          } else {
            // No se encontró el producto, dejar como descripción
            this.facturaForm.patchValue({
              codigo: codigo,
              unitario: 0
            });
            // Mover foco a cantidad
            setTimeout(() => {
              this.cmpCantidad.nativeElement.focus();
            }, 100);
          }
        },
        error: (error) => {
          console.error('Error buscando producto:', error);
          // Dejar como descripción
          this.facturaForm.patchValue({
            codigo: codigo,
            unitario: 0
          });
          // Mover foco a cantidad
          setTimeout(() => {
            this.cmpCantidad.nativeElement.focus();
          }, 100);
        }
      });
    }
  }

  private agregarProductoAutomatico(producto: any, cantidad: number = 1): void {
    const nuevoItem = this.facturacionService.crearItemDesdeProducto(producto, cantidad);

    // Agregar al servicio
    this.facturacionService.agregarItem(nuevoItem, cantidad, producto.precioPublico);

    // Limpiar formulario
    this.resetearFormulario();

    // Mantener foco en el campo de código
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  private completarProductoNormal(producto: any): void {
    this.facturaForm.patchValue({
      codigo: producto.nombre, // Mostrar el nombre en lugar del código
      unitario: producto.precioPublico, // Usar el precio público
      cantidad: 1 // Cantidad predeterminada
    });

    // Mover foco a cantidad
    setTimeout(() => {
      this.cmpCantidad.nativeElement.focus();
    }, 100);
  }

  private resetearFormulario(): void {
    this.formDirective.resetForm();
    this.facturaForm.reset({
      codigo: '',
      cantidad: 0, // Inicializar con 1 para el siguiente producto
      unitario: 0
    });
  }

  private limpiarCampoCodigo(): void {
    this.facturaForm.patchValue({
      codigo: ''
    });
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  toggleBarra(event: any) {
    event.preventDefault();
    this.flagLectorBarra = !this.flagLectorBarra;
    this.cmpCodigo.nativeElement.focus();
  }

  cierraEditar() {
    this.edicion = false;
  }

  borraItem() {
    // Implementar lógica de borrado
    this.cierraEditar();
  }

  agregarItem(): void {
    if (this.facturaForm.invalid) return;

    const formValue = this.facturaForm.value;

    // Validar que los valores sean números válidos y no cero
    const cantidad = Number(formValue.cantidad);
    const unitario = Number(formValue.unitario);

    if (!this.facturacionService.validarItem(cantidad, unitario)) {
      console.error('Valores inválidos: cantidad y precio deben ser mayores a cero');
      this.alertService.info('Cantidad y precio deben ser mayores a cero', undefined, 3000);
      return;
    }

    // Crear un nuevo item
    const nuevoItem = this.facturacionService.crearItemDesdeDescripcion(
      formValue.codigo,
      cantidad,
      unitario
    );

    // Agregar al servicio
    this.facturacionService.agregarItem(nuevoItem, cantidad, unitario);

    // Resetear formulario
    this.resetearFormulario();

    // Inicializar cantidad con 1 para el siguiente producto
    this.facturaForm.patchValue({ cantidad: 1 });

    // Mantener foco en el campo de código
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  calcularTotal(): void {
    // Ya se actualiza automáticamente a través del servicio
  }
}