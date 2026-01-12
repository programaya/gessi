// app/emitir/forma/factura-forma.component.ts
import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { NgIf, NgFor } from '@angular/common';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';

// Servicios propios
import { Producto } from '@dbTabla/producto.model'
import { FactItemsService } from '../../services/items.service';
import { ProductoService } from '@dbIx/producto.service'
import { TipoService } from '@base/src/app/stock/share/tipo/tipo-stock.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';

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
    MatTableModule,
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

  #tipoProductoService = inject(TipoService)

  constructor(
    private fb: FormBuilder,
    private itemsService: FactItemsService,
    private productoService: ProductoService,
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
    this.itemsService.getTotal().subscribe(total => {
      this.total = total;
    });
  }

  /**
   * onKeyPressNumber
   * @param event 
   * Permite solo números enteros en el campo
   */
  onKeyPressNumber(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    const charStr = String.fromCharCode(charCode);

    // Permitir: backspace, delete, tab, escape, enter, y números
    if ([8, 46, 9, 27, 13].includes(charCode)) {
      return true;
    }

    // Permitir solo números
    if (!charStr.match(/^[0-9]+$/)) {
      event.preventDefault();
      return false;
    }

    return true;
  }

  /**
   * onKeyPressDecimal
   * @param event 
   * Permite solo números decimales en el campo
   */
  onKeyPressDecimal(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    const charStr = String.fromCharCode(charCode);

    // Permitir: backspace, delete, tab, escape, enter, números y punto decimal
    if ([8, 46, 9, 27, 13].includes(charCode)) {
      return true;
    }

    // Permitir solo números y un punto decimal
    if (!charStr.match(/^[0-9.]+$/)) {
      event.preventDefault();
      return false;
    }

    // Prevenir múltiples puntos decimales
    const target = event.target as HTMLInputElement;
    if (charStr === '.' && target.value.includes('.')) {
      event.preventDefault();
      return false;
    }

    return true;
  }

  /**
   * onEnter
   * @param campo 
   * @param event 
   * Acciones a realizar cuando se pulsa enter
   */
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

  /**
   * onCodigoBlur
   * @param event 
   * Buscar producto cuando pierde el foco (solo en modo normal)
   */
  onCodigoBlur(event: any) {
    if (!this.flagLectorBarra) {
      const codigo = this.facturaForm.get('codigo')?.value;
      if (codigo && codigo.trim()) {
        this.procesarCodigoNormal();
      }
    }
  }

  /**
   * procesarCodigoLectorBarra
   * Procesa el código en modo lector de barras
   */
  procesarCodigoLectorBarra(): void {
    const codigo = this.facturaForm.get('codigo')?.value;
    if (codigo && codigo.trim()) {
      // Buscar producto por SKU
      this.productoService.getProductoBySku(codigo).subscribe({
        next: (producto) => {
          if (producto) {
            this.agregarProductoAutomatico(producto);
          } else {
            // Si no encuentra por SKU, buscar por EAN
            this.productoService.getProductoByEan(codigo).subscribe({
              next: (productoEan) => {
                if (productoEan) {
                  this.agregarProductoAutomatico(productoEan);
                } else {
                  this._codigoBalanza(codigo);
                  // No se encontró el producto, mostrar alerta y limpiar campo
                  this.alertService.danger('Producto no encontrado', undefined, 3000);
                  this.limpiarCampoCodigo();
                }
              },
              error: (error) => {
                console.error('Error buscando producto por EAN:', error);
                this.alertService.danger('Producto no encontrado', undefined, 3000);
                this.limpiarCampoCodigo();
              }
            });
          }
        },
        error: (error) => {
          console.error('Error buscando producto por SKU:', error);
          // Si no encuentra por SKU, buscar por EAN
          this.productoService.getProductoByEan(codigo).subscribe({
            next: (productoEan) => {
              if (productoEan) {
                this.agregarProductoAutomatico(productoEan);
              } else {
                // No se encontró el producto, mostrar alerta y limpiar campo
                this.alertService.danger('Producto no encontrado', undefined, 3000);
                this.limpiarCampoCodigo();
              }
            },
            error: (error) => {
              console.error('Error buscando producto por EAN:', error);
              this.alertService.danger('Producto no encontrado', undefined, 3000);
              this.limpiarCampoCodigo();
            }
          });
        }
      });
    }
  }

  /**
   * procesarCodigoNormal
   * Procesa el código en modo normal
   */
  procesarCodigoNormal(): void {
    const codigo = this.facturaForm.get('codigo')?.value;
    if (codigo && codigo.trim()) {
      // Buscar producto por SKU
      this.productoService.getProductoBySku(codigo).subscribe({
        next: (producto) => {
          if (producto) {
            this.completarProductoNormal(producto);
          } else {
            // Si no encuentra por SKU, buscar por EAN
            this.productoService.getProductoByEan(codigo).subscribe({
              next: (productoEan) => {
                if (productoEan) {
                  this.completarProductoNormal(productoEan);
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
                console.error('Error buscando producto por EAN:', error);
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
        },
        error: (error) => {
          console.error('Error buscando producto por SKU:', error);
          // Si no encuentra por SKU, buscar por EAN
          this.productoService.getProductoByEan(codigo).subscribe({
            next: (productoEan) => {
              if (productoEan) {
                this.completarProductoNormal(productoEan);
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
              console.error('Error buscando producto por EAN:', error);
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
      });
    }
  }

  /**
   * agregarProductoAutomatico
   * @param producto 
   * Agrega un producto automáticamente en modo lector de barras
   */
  private agregarProductoAutomatico(producto: Producto) {
    const nuevoItem = {
      id: producto.id,
      codSKU: producto.sku,
      barra: producto.ean || '',
      descripcion: producto.nombre,
      cantidad: 1, // Cantidad predeterminada
      unitario: producto.precioPublico,
      iva: producto.iva || 0,
      descuento: 0,
      impInt: producto.impIntI || 0,
      total: producto.precioPublico,
      unidad: producto.unidVenta || 'u',
      neto: producto.precioPublico,
      servicio: producto.tipo === 'servicio'
    };

    // Agregar al servicio
    this.itemsService.agregaItem(nuevoItem, 1, producto.precioPublico);

    // Limpiar formulario
    this.formDirective.resetForm();
    this.facturaForm.reset({
      codigo: '',
      cantidad: 0, // Inicializar con 1 para el siguiente producto
      unitario: 0
    });

    // Mantener foco en el campo de código
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  /**
   * completarProductoNormal
   * @param producto 
   * Completa los campos del formulario con los datos del producto encontrado en modo normal
   */
  private completarProductoNormal(producto: Producto) {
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

  /**
   * limpiarCampoCodigo
   * Limpia el campo de código
   */
  private limpiarCampoCodigo() {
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

    if (isNaN(cantidad) || isNaN(unitario) || cantidad <= 0 || unitario <= 0) {
      console.error('Valores inválidos: cantidad y precio deben ser mayores a cero');
      this.alertService.info('Cantidad y precio deben ser mayores a cero', undefined, 3000);
      return;
    }

    // Crear un nuevo item
    const nuevoItem = {
      id: '',
      codSKU: formValue.codigo, // Podría ser el SKU real o la descripción
      barra: '', // Aquí podrías poner el EAN si lo tienes
      descripcion: formValue.codigo, // En un caso real, buscaría la descripción por el código
      cantidad: cantidad,
      unitario: unitario,
      iva: 0, // Aquí puedes usar el valor del producto si lo tienes
      descuento: 0,
      impInt: 0,
      total: cantidad * unitario,
      unidad: 'u',
      neto: cantidad * unitario,
      servicio: false
    };

    // Agregar al servicio
    this.itemsService.agregaItem(nuevoItem, cantidad, unitario);

    // Resetear formulario
    this.formDirective.resetForm();
    this.facturaForm.reset({
      codigo: '',
      cantidad: 1, // Inicializar con 1 para el siguiente producto
      unitario: 0
    });

    // Mantener foco en el campo de código
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  calcularTotal(): void {
    // Ya se actualiza automáticamente a través del servicio
  }

  /**
   * Esta función valida y procesa un código de balanza
   * verifica que sea un EAN-13 que empieza con "2",
   * extrae el código interno y el peso,
   * busca el producto por el código interno,
   * y agrega el ítem con la cantidad basada en el peso.
   * @param codigo El código de balanza a procesar
   */
  private _codigoBalanza(codigo: string): void {

    // Validar que sea un EAN-13 numérico y empieza con "2"
    if (!/^\d{13}$/.test(codigo) || !codigo.startsWith('2')) {
      return; // No es un código de balanza válido
    }

    // Extraer los 5 dígitos del código interno del producto (dígitos 3-7 → índices 2-6)
    const codigoInterno = codigo.substring(2, 7); // 5 dígitos

    // Extraer los 5 dígitos del peso (dígitos 8-12 → índices 7-11)
    const pesoStr = codigo.substring(7, 12); // 5 dígitos: PPGGG

    // Asegurar que ambas partes sean numéricas (aunque ya lo son por la regex inicial)
    if (!/^\d{5}$/.test(codigoInterno) || !/^\d{5}$/.test(pesoStr)) {
      this.alertService.info('Código de balanza con formato inválido', undefined, 3000);
      this.limpiarCampoCodigo();
      return;
    }

    // Convertir PPGGG a kilogramos: PP + GGG/1000
    const kgPart = parseInt(pesoStr.substring(0, 2), 10); // PP
    const grPart = parseInt(pesoStr.substring(2, 5), 10); // GGG
    const cantidadKg = kgPart + grPart / 1000;

    if (cantidadKg <= 0) {
      this.alertService.info('Peso inválido en código de balanza', undefined, 3000);
      this.limpiarCampoCodigo();
      return;
    }

    // Buscar producto por el código interno (ej: campo `eanBalanza`)
    this.productoService.getProductoByEan(codigoInterno).subscribe({
      next: (producto) => {
        if (producto) {
          console.log('Producto encontrado:', producto.datos);

          // El producto existe analizamos sus datos
          if (producto.datos) {
            const eanBalanza = this.#tipoProductoService.tieneDatoPorNombre(producto.datos, 'eanBalanza');
            const balanzaUnid = this.#tipoProductoService.tieneDatoPorNombre(producto.datos, 'balanzaUnid');

            // Codigo no emitido por balanza
            if (!eanBalanza) {
              this.alertService.info('Código no es emitido por balanza', undefined, 3000);
              console.warn('El producto no tiene eanBalanza definido en datos adicionales.');
              this.limpiarCampoCodigo();
              return;
            }
          } else {
            this.alertService.info('El producto no posee datos adicionales', undefined, 3000);
            console.warn('El producto no tiene datos adicionales definidos.');
            this.limpiarCampoCodigo();
            return;
          }

          const unitario = producto.precioPublico;
          const totalItem = cantidadKg * unitario;

          const nuevoItem = {
            id: producto.id,
            codSKU: producto.sku || '',
            barra: codigo, // Guardar el EAN completo de balanza
            descripcion: producto.nombre,
            cantidad: cantidadKg,
            unitario: unitario,
            iva: producto.iva || 0,
            descuento: 0,
            impInt: producto.impIntI || 0,
            total: totalItem,
            unidad: producto.unidVenta || 'kg',
            neto: totalItem,
            servicio: producto.tipo === 'servicio'
          };

          this.itemsService.agregaItem(nuevoItem, cantidadKg, unitario);

          // Resetear formulario
          this.formDirective?.resetForm();
          this.facturaForm.reset({ codigo: '', cantidad: 0, unitario: 0 });
          setTimeout(() => this.cmpCodigo.nativeElement.focus(), 100);
        } else {
          this.alertService.info(`Producto no encontrado (cód. balanza: ${codigoInterno})`, undefined, 3000);
          this.limpiarCampoCodigo();
        }
      },
      error: (error) => {
        console.error('Error al buscar producto por código de balanza:', error);
        this.alertService.danger('Error al buscar producto', undefined, 3000);
        this.limpiarCampoCodigo();
      }
    });
  }
}