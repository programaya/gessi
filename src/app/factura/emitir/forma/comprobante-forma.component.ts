// facturas/emitir/forma/comprobante-forma.component.ts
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
import { Subscription, takeUntil } from 'rxjs';

// Servicios propios
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { ProductoBusquedaService, ProductoBusquedaResultado } from '../../services/producto-busqueda.service';
import { ComprobanteService } from '../../services/comprobante.service';
import { ItemComprobante, CompItemsService } from '../../services/comprobante-items.service';
import { CamposValidacionService } from '../../services/campos-validacion.service';

// Importar MatDialog y el componente del modal
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ProductosBusquedaModalComponent } from '../modal/productos/producto-modal.component';

// Servicios y modelos para Arca
import { ArcaService } from '@fe/services/arca.service';
//import { ArcaCredentials } from '@cf/factura/arca/modelos';
import { CuitService } from '@fe/cuit/cuit.service';

// Modal
import { ClienteModalComponent } from '../modal/cliente/cliente-modal.component';

// Importamos el nuevo componente
//import { CuitBusquedaComponent } from './cliente/busca-cuit.component';

// Datos
import { ClienteFactura } from '@dbTabla/factura.model';
import { ComprobanteEstadoService } from '../../services/comprobante-estado.service';

// ===========================================================================
// NUEVO: Helper de items (refactorización)
// ===========================================================================
import { ComprobanteItemsHelper } from './helpers/comprobante-items.helper';
import { getTipoComprobante, } from '@serv/arca/afip.interfase';

import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';
import { PagoModalComponent } from '../modal/pago/pago.component';


@Component({
  selector: 'app-comprobante-forma',
  templateUrl: './comprobante-forma.component.html',
  styleUrls: ['./comprobante-forma.component.scss'],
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
    //CuitBusquedaComponent,
    ClienteModalComponent,
    NgxWebTourModule
  ],
})
export class ComprobanteFormaComponent implements OnInit, OnDestroy {
  @ViewChild('cmpCodigo', { static: true }) cmpCodigo!: ElementRef;
  @ViewChild('cmpCantidad', { static: true }) cmpCantidad!: ElementRef;
  @ViewChild('cmpUnitario', { static: true }) cmpUnitario!: ElementRef;
  @ViewChild('formDirective') formDirective: any;

  comprobanteForm: FormGroup;
  total: number = 0;

  flagLectorBarra: boolean = true;
  flagScanner: boolean = true;

  // Variable para evitar el doble disparo
  private buscandoProducto: boolean = false;
  private productoActual: any = null;

  private subscription: Subscription | null = null;

  comprobanteActual: any;
  clienteComprobante: any;

  cuentaDato: any;

  // ===========================================================================
  // NUEVO: Inyección del helper de items
  // ===========================================================================
  constructor(
    private fb: FormBuilder,
    private productoBusquedaService: ProductoBusquedaService,
    private _comprobanteService: ComprobanteService,
    private _itemsService: CompItemsService,
    private _camposValidacionService: CamposValidacionService,
    private _alertService: DipsAlertaService,
    private _dialogoService: DipsDialogoService,
    private _dialog: MatDialog,
    private _arcaService: ArcaService,
    private _cuitService: CuitService,
    private _comprobanteEstadoService: ComprobanteEstadoService,
    private _itemsHelper: ComprobanteItemsHelper,
    private _usuarioService: DipsUsuarioService

  ) {
    this.comprobanteForm = this.fb.group({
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
    return this._itemsHelper.isEditing();
  }

  get itemEnEdicionIndex(): number | null {
    return this._itemsHelper.getEditingIndex();
  }

  // ===========================================================================
  // CICLO DE VIDA
  // ===========================================================================

  ngOnInit(): void {

    this._itemsService.getTotal().subscribe((total: number) => {
      this.total = total;
    }
    );

    this._itemsService.total$.subscribe((total: number) => {
      this.total = total;
    });

    // Suscribirnos al Subject del servicio para recibir la notificación de edición
    this.subscription = this._itemsService.editarItemSubject.subscribe(({ item, index }) => {
      this.cargarItemParaEdicion(item, index);
    });

    // Datos de Comprobante
    this.subscription.add(
      this._comprobanteEstadoService.getComprobanteObservable().subscribe(comprobante => {
        this.comprobanteActual = comprobante;
        this.clienteComprobante = comprobante.cliente;

      })
    );

    // Datos de cuenta
    this._usuarioService.cuenta$
      .subscribe((cuenta) => {
        this.cuentaDato = cuenta
      })
  }

  private _unsubscribeAll(_unsubscribeAll: any): import("rxjs").OperatorFunction<import("../../../DBase/Modelos/cuenta.model").Cuentas, unknown> {
    throw new Error('Method not implemented.');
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
  private cargarItemParaEdicion(item: ItemComprobante, index: number): void {

    this._itemsHelper.cargarItemParaEdicion(item, index, this.comprobanteForm);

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
    this._itemsHelper.cancelarEdicion(this.comprobanteForm);

    // Solo mantenemos la lógica de UI (focus)
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  /**
   * Confirma y borra el item en edición
   */
  borraItem(): void {

    const descripcion = this.comprobanteForm.get('codigo')?.value || 'item';

    this._itemsHelper.confirmarYBorrarItem(descripcion, () => {
      const index = this._itemsHelper.getEditingIndex();
      if (index !== null) {
        this._itemsHelper.borrarItemDirecto(index);
        this.cierraEditar();
      }
    });
  }

  /**
   * Actualiza el item existente
   */
  async actualizarItem(): Promise<void> {

    const exito = await this._itemsHelper.actualizaDatosItem(this.comprobanteForm);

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
  async agregarItem(): Promise<void> {

    // Si estamos en edición, debería llamar a actualizarItem
    if (this._itemsHelper.isEditing()) {
      await this.actualizarItem();
      return;
    }

    const exito = await this._itemsHelper.nuevoItem(this.comprobanteForm, this.productoActual);

    if (exito) {
      this.productoActual = null;
      this.resetearFormulario();
      this.comprobanteForm.patchValue({ cantidad: 1 });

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
    return this._camposValidacionService.onKeyPressNumber(event);
  }

  onKeyPressDecimal(event: KeyboardEvent): boolean {
    return this._camposValidacionService.onKeyPressDecimal(event);
  }

  onEnter(campo: string, event: any) {
    event.preventDefault();

    if (this._itemsHelper.isEditing()) {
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
    if (!this._itemsHelper.isEditing()) {
      if (!this.flagLectorBarra && !this.buscandoProducto) {
        const codigo = this.comprobanteForm.get('codigo')?.value;
        if (codigo && codigo.trim()) {
          // Búsqueda opcional en blur
        }
      }
    }
  }

  /**
   * Procesa el código ingresado por lector de barras para buscar y agregar un producto al comprobante.
   *
   * @description
   * Este método se ejecuta tras la captura de un código (EAN, SKU o código de balanza) y coordina:
   * - La validación inicial del código ingresado
   * - La búsqueda asíncrona del producto mediante {@link ProductoBusquedaService}
   * - La determinación inteligente de cantidad según el origen del código (balanza vs manual)
   * - La adición automática del producto al comprobante mediante
   * - El manejo de errores y retroalimentación visual al usuario
   *
   */
  private procesarCodigoLectorBarra(): void {
    // Obtener el valor del campo 'codigo' del formulario
    const codigo = this.comprobanteForm.get('codigo')?.value;

    // Validar que exista código y no sea solo espacios en blanco
    if (codigo && codigo.trim()) {

      // Ejecutar búsqueda asíncrona del producto por código escaneado
      this.productoBusquedaService.buscarProducto(codigo).subscribe({

        // ✅ Caso exitoso: producto encontrado
        next: (resultado: ProductoBusquedaResultado) => {
          if (resultado.producto) {
            // Determinar cantidad: usar peso de balanza si aplica, sino 1 unidad
            const cantidad = resultado.tipoBusqueda === 'balanza'
              ? resultado.cantidad || 1
              : 1;

            // Flag para identificar si el producto proviene de balanza (pesable)
            const esBalanza = resultado.tipoBusqueda === 'balanza';

            // Agregar producto al comprobante con cantidad y tipo calculados
            this.agregarProductoAutomatico(resultado.producto, cantidad, esBalanza);

          } else {
            // ❌ Producto no encontrado en BD: notificar y limpiar campo
            this._alertService.info('Producto no encontrado', undefined, 3000);
            this.limpiarCampoCodigo();
          }
        },

        // ❌ Caso de error en la búsqueda (red, servidor, etc.)
        error: (error) => {
          // Registrar error técnico para diagnóstico (no visible al usuario)
          console.error('Error buscando producto:', error);

          // Notificar al usuario con mensaje genérico y limpiar campo para reintentar
          this._alertService.info('Producto no encontrado', undefined, 3000);
          this.limpiarCampoCodigo();
        }
      });
    }
    // Si el código está vacío, no se ejecuta ninguna acción (silencio esperado)
  }

  private procesarCodigoNormal(): void {
    const codigo = this.comprobanteForm.get('codigo')?.value;
    if (codigo && codigo.trim() && !this.buscandoProducto) {
      this.buscandoProducto = true;

      this.productoBusquedaService.buscarProducto(codigo).subscribe({
        next: (resultado: ProductoBusquedaResultado) => {
          this.buscandoProducto = false;


          if (resultado.producto) {
            this.completarProductoNormal(resultado.producto);
          } else {
            this.comprobanteForm.patchValue({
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
          this.comprobanteForm.patchValue({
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

    this.comprobanteForm.patchValue({
      codigo: producto.nombre,
      unitario: producto.precioPublico,
      cantidad: 0
    });

    setTimeout(() => {
      this.cmpCantidad.nativeElement.focus();
    }, 100);
  }

  /**
   * Agrega un producto al comprobante de forma automática tras una búsqueda exitosa.
   *
   * @description
   * Este método coordina el flujo completo de incorporación de un producto al comprobante:
   * 1. Transforma los datos del producto en un item válido para el comprobante
   * 2. Agrega el item a la lista mediante el servicio especializado
   * 3. Restablece el formulario para permitir una nueva captura
   * 4. Devuelve el foco al campo de código para continuidad en el escaneo
   *
   */
  private agregarProductoAutomatico(
    producto: any,
    cantidad: number = 1,
    esBalanza: boolean = false
  ): void {

    // 🔄 Paso 1: Transformar los datos del producto en un item válido para el comprobante
    // El servicio se encarga de mapear campos, calcular totales y aplicar reglas de negocio
    const nuevoItem = this._comprobanteService.crearItemDesdeProducto(producto, cantidad, esBalanza);

    // ➕ Paso 2: Agregar el item procesado a la lista del comprobante
    // Este método actualiza el array de items y notifica cambios para re-renderizado
    this._comprobanteService.agregarItem(nuevoItem, cantidad, producto);

    // 🧹 Paso 3: Resetear el formulario de búsqueda para preparar la siguiente captura
    this.resetearFormulario();

    // ⚡ Paso 4: Devolver el foco al campo de código tras breve delay
    // El setTimeout permite que Angular complete el ciclo de detección de cambios
    // antes de manipular el DOM nativo, asegurando que el elemento esté disponible
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  private resetearFormulario(): void {
    this.formDirective.resetForm();
    this.comprobanteForm.reset({
      codigo: '',
      cantidad: 0,
      unitario: 0
    });

    this.comprobanteForm.get('codigo')?.enable();
    this.productoActual = null;
  }

  private limpiarCampoCodigo(): void {
    this.comprobanteForm.patchValue({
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


  abrirModalCliente(): void {
    const dialogRef = this._dialog.open(ClienteModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: {
        clienteActual: this.comprobanteActual?.cliente,
      }
    });

    dialogRef.afterClosed().subscribe((cliente: any) => {

      if (cliente) {

        this._comprobanteEstadoService.setCliente(cliente);

        const letra = this._letraComprobante(cliente);
        const tipoComprobante = getTipoComprobante(this.comprobanteActual.docTipo[0] + letra);

        this._comprobanteEstadoService.setTipoDocumento(tipoComprobante!.letra, tipoComprobante!.cod);

      } else {

        this._comprobanteEstadoService.resetCliente();

        const letra = 'B';  // Por defecto para consumidor final
        const tipoComprobante = getTipoComprobante(this.comprobanteActual.docTipo[0] + letra);

        this._comprobanteEstadoService.setTipoDocumento(tipoComprobante!.letra, tipoComprobante!.cod);

      }
    });
  }

  abrirModalPago(): void {
    console.log('Abriendo modal de pago para monto:', this.comprobanteActual);
    const dialogRef = this._dialog.open(PagoModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: {
        montoTotal: this.comprobanteActual.totales.total
      }
    });

    dialogRef.afterClosed().subscribe((cliente: any) => {

      if (cliente) {

        this._comprobanteEstadoService.setCliente(cliente);

        const letra = this._letraComprobante(cliente);
        const tipoComprobante = getTipoComprobante(this.comprobanteActual.docTipo[0] + letra);

        this._comprobanteEstadoService.setTipoDocumento(tipoComprobante!.letra, tipoComprobante!.cod);

      } else {

        this._comprobanteEstadoService.resetCliente();

        const letra = 'B';  // Por defecto para consumidor final
        const tipoComprobante = getTipoComprobante(this.comprobanteActual.docTipo[0] + letra);

        this._comprobanteEstadoService.setTipoDocumento(tipoComprobante!.letra, tipoComprobante!.cod);

      }
    });
  }

  emitirComprobante(): void {
    if (this._itemsHelper.getItems().length === 0) {
      this._alertService.info('Debe agregar al menos un item', undefined, 3000);
      return;
    }
    // Lógica de emisión de comprobante
  }

  calcularTotal(): void {
    // Ya se actualiza automáticamente a través del servicio
  }

  private _letraComprobante(cliente: any): string {
    const ivaEmisor = this.cuentaDato.fiscal.iva;
    const ivaCliente = cliente.iva;

    if (ivaEmisor === 1 && ivaCliente === 1) {
      return 'A';
    } else {
      return 'B';
    } // todo FALTA M else if (ivaEmisor === 1 && ivaCliente === 3) {

  }


}