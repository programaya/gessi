import { Component, ElementRef, inject, OnInit, ViewChild, OnDestroy } from '@angular/core';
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

// RXJS
import { Subscription } from 'rxjs';

// Servicios propios
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { ProductoBusquedaService, ProductoBusquedaResultado } from '../../services/producto-busqueda.service';
import { FacturacionService } from '../../services/facturacion.service';
import { ItemFactura, FactItemsService } from '../../services/items.service';
import { CamposValidacionService } from '../../services/campos-validacion.service';

// Importar MatDialog y el componente del modal
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ProductosBusquedaModalComponent } from '../modal/productos/producto-modal.component';

// Servicios y modelos para Arca
import { ArcaService } from '@fe/services/arca.service';
import { ArcaCredentials } from '@cf/factura/arca/modelos';
import { CuitService } from '@fe/cuit/cuit.service';

// Modal
import { ClienteModalComponent } from '../modal/cliente/cliente-modal.component';

// Importamos el nuevo componente
import { CuitBusquedaComponent } from './cliente/busca-cuit.component';

// Datos
import { ClienteFactura } from '@dbTabla/factura.model';
import { FacturaEstadoService } from '../../services/factura-estado.service';

// ===========================================================================
// NUEVO: Helper de items (refactorización)
// ===========================================================================
import { FacturaItemsHelper } from './helpers/factura-items.helper';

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
    MatTooltipModule,
    MatDialogModule,

    // Componentes
    CuitBusquedaComponent,
    ClienteModalComponent
  ],
})
export class FacturaFormaComponent implements OnInit, OnDestroy {
  @ViewChild('cmpCodigo', { static: true }) cmpCodigo!: ElementRef;
  @ViewChild('cmpCantidad', { static: true }) cmpCantidad!: ElementRef;
  @ViewChild('cmpUnitario', { static: true }) cmpUnitario!: ElementRef;
  @ViewChild('formDirective') formDirective: any;

  facturaForm: FormGroup;
  total: number = 0;

  flagLectorBarra: boolean = true;
  flagScanner: boolean = true;

  // Variable para evitar el doble disparo
  private buscandoProducto: boolean = false;
  private productoActual: any = null;

  private subscription: Subscription | null = null;

  facturaActual: any;
  clienteFactura: any;

  // ===========================================================================
  // NUEVO: Inyección del helper de items
  // ===========================================================================
  constructor(
    private fb: FormBuilder,
    private productoBusquedaService: ProductoBusquedaService,
    private facturacionService: FacturacionService,
    private itemsService: FactItemsService,
    private camposValidacionService: CamposValidacionService,
    private alertService: DipsAlertaService,
    private dialogoService: DipsDialogoService,
    private _dialog: MatDialog,
    private _arcaService: ArcaService,
    private _cuitService: CuitService,
    private _facturaEstadoService: FacturaEstadoService,
    private itemsHelper: FacturaItemsHelper
  ) {
    this.facturaForm = this.fb.group({
      codigo: ['', Validators.required],
      cantidad: [0, [Validators.required, Validators.min(0)]],
      unitario: [0, [Validators.required, Validators.min(0.01)]]
    });
  }

  // ===========================================================================
  // GETTERS PARA COMPATIBILIDAD CON TEMPLATE
  // ===========================================================================
  // Estos getters permiten que el template siga funcionando sin cambios
  // mientras el estado real se gestiona en el helper
  // ===========================================================================

  get edicion(): boolean {
    return this.itemsHelper.isEditing();
  }

  get itemEnEdicionIndex(): number | null {
    return this.itemsHelper.getEditingIndex();
  }

  // ===========================================================================
  // CICLO DE VIDA
  // ===========================================================================

  ngOnInit(): void {
    this.facturacionService.itemsService.getTotal().subscribe(total => {
      this.total = total;
    });

    // Suscribirnos al Subject del servicio para recibir la notificación de edición
    this.subscription = this.itemsService.editarItemSubject.subscribe(({ item, index }) => {
      console.log('Notificación de edición recibida en Forma:', item, 'en índice:', index);
      this.cargarItemParaEdicion(item, index);
    });

    // Datos de Factura
    this.subscription.add(
      this._facturaEstadoService.getFacturaObservable().subscribe(factura => {
        this.facturaActual = factura;
        this.clienteFactura = factura.cliente;
      })
    );
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  // ===========================================================================
  // MÉTODOS DE GESTIÓN DE ITEMS (DELEGADOS AL HELPER)
  // ===========================================================================

  /**
   * Carga los datos del item en el formulario y activa el modo edición
   */
  private cargarItemParaEdicion(item: ItemFactura, index: number): void {
    console.log('Cargando item para edición:', item, 'en índice:', index);

    this.itemsHelper.cargarItemParaEdicion(item, index, this.facturaForm);

    // Solo mantenemos la lógica de UI (focus)
    setTimeout(() => {
      if (this.cmpCantidad && this.cmpCantidad.nativeElement) {
        this.cmpCantidad.nativeElement.focus();
        this.cmpCantidad.nativeElement.select();
      }
    }, 100);
  }

  /**
   * Cierra el modo edición y resetea el formulario
   */
  cierraEditar(): void {
    console.log('Cancelando edición');
    this.itemsHelper.cancelarEdicion(this.facturaForm);

    // Solo mantenemos la lógica de UI (focus)
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  /**
   * Confirma y borra el item en edición
   */
  borraItem(): void {
    console.log('Confirmando borrado del item en edición');

    const descripcion = this.facturaForm.get('codigo')?.value || 'item';

    this.itemsHelper.confirmarYBorrarItem(descripcion, () => {
      const index = this.itemsHelper.getEditingIndex();
      if (index !== null) {
        this.itemsHelper.borrarItemDirecto(index);
        this.cierraEditar();
      }
    });
  }

  /**
   * Actualiza el item existente
   */
  actualizarItem(): void {
    console.log('Actualizando item en edición');

    const exito = this.itemsHelper.actualizarItem(this.facturaForm);

    if (exito) {
      this.cierraEditar();

      // Mantener foco en el campo de código para el próximo ingreso
      setTimeout(() => {
        if (this.cmpCodigo && this.cmpCodigo.nativeElement) {
          this.cmpCodigo.nativeElement.focus();
        }
      }, 100);
    }
  }

  /**
   * Agrega un nuevo item (o actualiza si estamos en edición)
   */
  agregarItem(): void {
    // Si estamos en edición, debería llamar a actualizarItem
    if (this.itemsHelper.isEditing()) {
      this.actualizarItem();
      return;
    }

    const exito = this.itemsHelper.agregarItem(this.facturaForm, this.productoActual);

    if (exito) {
      this.productoActual = null;
      this.resetearFormulario();
      this.facturaForm.patchValue({ cantidad: 1 });

      setTimeout(() => {
        if (this.cmpCodigo && this.cmpCodigo.nativeElement) {
          this.cmpCodigo.nativeElement.focus();
        }
      }, 100);
    }
  }

  // ===========================================================================
  // MÉTODOS DE BÚSQUEDA DE PRODUCTOS (SE MANTIENEN EN COMPONENTE)
  // ===========================================================================
  // Estos métodos se mantienen aquí porque manejan UI específica y callbacks
  // ===========================================================================

  abrirBusquedaProductos(): void {
    const dialogRef = this._dialog.open(ProductosBusquedaModalComponent, {
      width: '800px',
      maxHeight: '80vh',
      data: { titulo: 'Seleccionar Producto' }
    });

    dialogRef.afterClosed().subscribe((productoSeleccionado: any) => {
      if (productoSeleccionado) {
        this.completarProductoNormal(productoSeleccionado);
      }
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

    if (this.itemsHelper.isEditing()) {
      switch (campo) {
        case 'codigo':
          this.cmpCantidad.nativeElement.focus();
          break;
        case 'cantidad':
          this.cmpUnitario.nativeElement.focus();
          break;
        case 'unitario':
          this.actualizarItem();
          break;
      }
    } else {
      switch (campo) {
        case 'codigo':
          if (this.flagLectorBarra) {
            this.procesarCodigoLectorBarra();
          } else {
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
  }

  onCodigoBlur(event: any) {
    if (!this.itemsHelper.isEditing()) {
      if (!this.flagLectorBarra && !this.buscandoProducto) {
        const codigo = this.facturaForm.get('codigo')?.value;
        if (codigo && codigo.trim()) {
          // Búsqueda opcional en blur
        }
      }
    }
  }

  private procesarCodigoLectorBarra(): void {
    const codigo = this.facturaForm.get('codigo')?.value;
    if (codigo && codigo.trim()) {
      this.productoBusquedaService.buscarProducto(codigo).subscribe({
        next: (resultado: ProductoBusquedaResultado) => {
          if (resultado.producto) {
            const cantidad = resultado.tipoBusqueda === 'balanza' ? resultado.cantidad || 1 : 1;
            const esBalanza = resultado.tipoBusqueda === 'balanza';
            this.agregarProductoAutomatico(resultado.producto, cantidad, esBalanza);
          } else {
            this.alertService.info('Producto no encontrado', undefined, 3000);
            this.limpiarCampoCodigo();
          }
        },
        error: (error) => {
          console.error('Error buscando producto:', error);
          this.alertService.info('Producto no encontrado', undefined, 3000);
          this.limpiarCampoCodigo();
        }
      });
    }
  }

  private procesarCodigoNormal(): void {
    const codigo = this.facturaForm.get('codigo')?.value;
    if (codigo && codigo.trim() && !this.buscandoProducto) {
      this.buscandoProducto = true;

      this.productoBusquedaService.buscarProducto(codigo).subscribe({
        next: (resultado: ProductoBusquedaResultado) => {
          this.buscandoProducto = false;

          console.log('procesarCodigoNormal', resultado);

          if (resultado.producto) {
            this.completarProductoNormal(resultado.producto);
          } else {
            this.facturaForm.patchValue({
              codigo: codigo,
              unitario: 0
            });
            setTimeout(() => {
              this.cmpCantidad.nativeElement.focus();
            }, 100);
          }
        },
        error: (error) => {
          this.buscandoProducto = false;
          console.error('Error buscando producto:', error);
          this.facturaForm.patchValue({
            codigo: codigo,
            unitario: 0
          });
          setTimeout(() => {
            this.cmpCantidad.nativeElement.focus();
          }, 100);
        }
      });
    }
  }

  private completarProductoNormal(producto: any): void {
    this.productoActual = producto;

    this.facturaForm.patchValue({
      codigo: producto.nombre,
      unitario: producto.precioPublico,
      cantidad: 0
    });

    setTimeout(() => {
      this.cmpCantidad.nativeElement.focus();
    }, 100);
  }

  private agregarProductoAutomatico(producto: any, cantidad: number = 1, esBalanza: boolean = false): void {
    const nuevoItem = this.facturacionService.crearItemDesdeProducto(producto, cantidad, esBalanza);
    this.facturacionService.agregarItem(nuevoItem, cantidad, producto.precioPublico);
    this.resetearFormulario();
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  private resetearFormulario(): void {
    this.formDirective.resetForm();
    this.facturaForm.reset({
      codigo: '',
      cantidad: 0,
      unitario: 0
    });

    this.facturaForm.get('codigo')?.enable();
    this.productoActual = null;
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

  // ===========================================================================
  // MÉTODOS DE CLIENTE (SE MANTIENEN EN COMPONENTE)
  // ===========================================================================

  ingresoCUIT(valor: string): void {
    console.log('Ingreso CUIT/DNI desde componente hijo:', valor);
    const soloDigitos = String(valor).replace(/\D/g, '');
    const len = soloDigitos.length;

    console.log('Ingreso CUIT/DNI (solo dígitos):', soloDigitos);
    let tipoDoc: number;
    if (len === 8 || len === 10) {
      tipoDoc = 96;
    } else if (len === 11 || len === 13) {
      tipoDoc = 80;
    } else {
      this.alertService.info('El DNI o CUIT ingresado no es válido.', undefined, 3000);
      return;
    }

    this.buscarDatosFiscales(tipoDoc, soloDigitos);
  }

  async buscarDatosFiscales(tipoDoc: number, nroDoc: string | number) {
    // Implementación de búsqueda en ARCA/AFIP
    console.log('Buscando datos fiscales:', { tipoDoc, nroDoc });
  }

  abrirModalCliente(): void {
    const dialogRef = this._dialog.open(ClienteModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: {
        clienteActual: this.facturaActual?.cliente,
      }
    });

    dialogRef.afterClosed().subscribe((cliente: any) => {
      console.log('Modal de cliente cerrado. Datos recibidos:', cliente);

      if (cliente) {
        this._facturaEstadoService.setCliente(cliente);
        console.log('Datos del cliente recibidos del modal:', cliente);
      } else {
        console.log('El modal de cliente se cerró sin seleccionar un cliente.');
        this._facturaEstadoService.resetCliente();
      }
    });
  }

  emitirFactura(): void {
    if (this.itemsHelper.getItems().length === 0) {
      this.alertService.info('Debe agregar al menos un item', undefined, 3000);
      return;
    }
    // Lógica de emisión de factura
  }

  calcularTotal(): void {
    // Ya se actualiza automáticamente a través del servicio
  }
}