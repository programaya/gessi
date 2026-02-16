// app/emitir/forma/factura-forma.component.ts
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
import { Subscription } from 'rxjs'; // Importamos Subscription

// Servicios propios
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service'
import { ProductoBusquedaService, ProductoBusquedaResultado } from '../../services/producto-busqueda.service';
import { FacturacionService } from '../../services/facturacion.service';
import { ItemFactura, FactItemsService } from '../../services/items.service' // Importamos ItemFactura y FactItemsService
import { CamposValidacionService } from '../../services/campos-validacion.service';

// Importar MatDialog y el componente del modal
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ProductosBusquedaModalComponent } from '../modal/productos/producto-modal.component'

// Servicios y modelos para Arca
import { ArcaService } from '@fe/services/arca.service'
// import {
//     SolicitudConsultaPadronA13,
//     DatosFiscales
//   } from '@cf/factura/models/factura.model' 
import { ArcaCredentials } from '@cf/factura/arca/modelos'
import { CuitService } from '@fe/cuit/cuit.service';

// Modal
import { ClienteModalComponent } from '../modal/cliente/cliente-modal.component';

// Importamos el nuevo componente
import { CuitBusquedaComponent } from './cliente/busca-cuit.component'

// Datos
import { ClienteFactura } from '@dbTabla/factura.model'
import { FacturaEstadoService } from '../../services/factura-estado.service';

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

    // Añadimos el nuevo componente a los imports
    CuitBusquedaComponent,
    ClienteModalComponent
  ],
})
export class FacturaFormaComponent implements OnInit, OnDestroy {
  @ViewChild("cmpCodigo", { static: true }) cmpCodigo!: ElementRef;
  @ViewChild("cmpCantidad", { static: true }) cmpCantidad!: ElementRef;
  @ViewChild("cmpUnitario", { static: true }) cmpUnitario!: ElementRef;
  @ViewChild('formDirective') formDirective: any;

  facturaForm: FormGroup;
  total: number = 0;

  flagLectorBarra: boolean = true;
  flagScanner: boolean = true;
  edicion: boolean = false; // Flag para indicar si estamos en modo edición
  itemEnEdicionIndex: number | null = null; // Almacenamos el índice del item que se está editando

  // Variable para evitar el doble disparo
  private buscandoProducto: boolean = false;
  private productoActual: any = null;

  private subscription: Subscription | null = null; // Cambiamos el tipo aquí

  facturaActural: any
  clienteFactura: any;
  // Datos del cliente en la factura
  //  clienteFactura: any = null;

  constructor(
    private fb: FormBuilder,
    private productoBusquedaService: ProductoBusquedaService,
    private facturacionService: FacturacionService,
    private itemsService: FactItemsService, // Inyectamos el servicio de items
    private camposValidacionService: CamposValidacionService,
    private alertService: DipsAlertaService,
    private dialogoService: DipsDialogoService,
    private _dialog: MatDialog,
    private _arcaService: ArcaService,
    private _cuitService: CuitService,
    private _facturaEstadoService: FacturaEstadoService
  ) {

    this.facturaForm = this.fb.group({
      codigo: ['', Validators.required],
      cantidad: [0, [Validators.required, Validators.min(0)]], // Inialertcializamos con 0
      unitario: [0, [Validators.required, Validators.min(0.01)]]
    });
  }

  ngOnInit(): void {
    this.facturacionService.itemsService.getTotal().subscribe(total => {
      this.total = total;
    });

    // Suscribirnos al Subject del servicio para recibir la notificación de edición
    this.subscription = this.itemsService.editarItemSubject.subscribe(({ item, index }) => { // Usamos el Subject del servicio inyectado
      console.log('Notificación de edición recibida en Forma:', item, 'en índice:', index); // Log para verificar
      this.cargarItemParaEdicion(item, index);
    });

    // Datos de Factura
    this.subscription.add(
      this._facturaEstadoService.getFacturaObservable().subscribe(factura => {
        this.facturaActural = factura;
        this.clienteFactura = factura.cliente;

      })
    );

  }

  ngOnDestroy(): void {
    // Limpiar la suscripción
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  // Función para cargar los datos del item en el formulario y activar el modo edición
  private cargarItemParaEdicion(item: ItemFactura, index: number): void {
    console.log('Cargando item para edición:', item, 'en índice:', index);
    this.itemEnEdicionIndex = index;
    this.edicion = true; // Activamos el modo edición

    // Deshabilitar el campo 'codigo' en modo edición
    this.facturaForm.get('codigo')?.disable();

    // Rellenar el formulario con los datos del item
    this.facturaForm.patchValue({
      codigo: item.descripcion, // Mostramos la descripción en el campo de código/descripción
      cantidad: item.cantidad,
      unitario: item.unitario
    });

    // Limpiamos el producto actual, ya que estamos editando un item existente
    this.productoActual = null;

    // Enfocamos el campo de cantidad como solicitaste
    setTimeout(() => {
      if (this.cmpCantidad && this.cmpCantidad.nativeElement) {
        this.cmpCantidad.nativeElement.focus();
        this.cmpCantidad.nativeElement.select(); // Selecciona el texto para facilitar la edición
      }
    }, 100); // Pequeño delay para asegurar que el DOM esté listo
  }


  abrirBusquedaProductos(): void {
    const dialogRef = this._dialog.open(ProductosBusquedaModalComponent, {
      width: '800px',
      maxHeight: '80vh',
      data: { titulo: 'Seleccionar Producto' }
    });

    dialogRef.afterClosed().subscribe((productoSeleccionado: any) => {
      if (productoSeleccionado) {
        // Producto seleccionado desde el modal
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

    // Si estamos en modo edición, el comportamiento puede cambiar ligeramente
    // o simplemente proceder con la actualización
    if (this.edicion) {
      switch (campo) {
        case 'codigo': // Aunque se puede editar, Enter podría ir al siguiente
          this.cmpCantidad.nativeElement.focus();
          break;
        case 'cantidad':
          this.cmpUnitario.nativeElement.focus();
          break;
        case 'unitario':
          this.actualizarItem(); // Cambiamos la función que llama
          break;
      }
    } else {
      // Comportamiento normal cuando no está en edición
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
    // ... tu código actual ...
    // Tal vez deshabilitar esta lógica si estamos en edición y el código es editable libremente
    // o permitir búsqueda si se reconoce como código SKU/EAN
    if (this.edicion) {
      // En modo edición, tal vez no busquemos automáticamente si el código cambió manualmente
      // o podríamos habilitar una búsqueda si se reconoce como código válido
      // Por ahora, dejamos que el usuario edite manualmente la descripción si lo desea
      // Si quieres que aún busque si es un código reconocible, puedes adaptar la lógica aquí
    } else {
      // Comportamiento normal
      if (!this.flagLectorBarra && !this.buscandoProducto) {
        const codigo = this.facturaForm.get('codigo')?.value;
        if (codigo && codigo.trim()) {
          // this.procesarCodigoNormal(); // comentado como en tu código original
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
            // Para productos de balanza, usar la cantidad calculada
            const cantidad = resultado.tipoBusqueda === 'balanza' ? resultado.cantidad || 1 : 1;
            const esBalanza = resultado.tipoBusqueda === 'balanza';
            this.agregarProductoAutomatico(resultado.producto, cantidad, esBalanza);
          } else {
            // No se encontró el producto, mostrar alerta y limpiar campo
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
          this.buscandoProducto = false;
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

  private completarProductoNormal(producto: any): void {
    this.productoActual = producto; // Guardamos el producto para usarlo después

    this.facturaForm.patchValue({
      codigo: producto.nombre, // Mostrar el nombre en lugar del código
      unitario: producto.precioPublico, // Usar el precio público
      cantidad: 0 // Cambiado a 0 para que el usuario ingrese la cantidad
    });

    // Mover foco a cantidad
    setTimeout(() => {
      this.cmpCantidad.nativeElement.focus();
    }, 100);
  }

  private agregarProductoAutomatico(producto: any, cantidad: number = 1, esBalanza: boolean = false): void {
    const nuevoItem = this.facturacionService.crearItemDesdeProducto(producto, cantidad, esBalanza);

    // Agregar al servicio
    this.facturacionService.agregarItem(nuevoItem, cantidad, producto.precioPublico);

    // Limpiar formulario
    this.resetearFormulario();

    // Mantener foco en el campo de código
    setTimeout(() => {
      this.cmpCodigo.nativeElement.focus();
    }, 100);
  }

  private resetearFormulario(): void {
    this.formDirective.resetForm();
    this.facturaForm.reset({
      codigo: '',
      cantidad: 0, // Inicializar con 1 para el siguiente producto
      unitario: 0
    });

    this.facturaForm.get('codigo')?.enable(); // Habilitar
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

  cierraEditar() {
    console.log('Cancelando edición');
    this.edicion = false;
    this.itemEnEdicionIndex = null;

    this.facturaForm.get('codigo')?.enable(); // Habilitar el campo de código al salir de edición
    this.resetearFormulario(); // Reiniciamos el formulario al salir de edición
  }

  borraItem() {
    console.log('Confirmando borrado del item en edición');
    // Confirmar con el usuario antes de borrar
    if (this.itemEnEdicionIndex !== null) {
      // Usamos el servicio de diálogo personalizado
      this.dialogoService.confirm(
        `¿Está seguro de que desea eliminar el item "${this.facturaForm.get('codigo')?.value}"?`,
        { titulo: 'Confirmar Eliminación' } // Opcional: personalizar el título
      ).subscribe(result => { // La función confirm devuelve un Observable<boolean>
        if (result) { // result es true si se hizo clic en 'Sí', false si 'No' o cerró el diálogo
          console.log('Usuario confirmó la eliminación.');
          this.itemsService.borraItem(this.itemEnEdicionIndex!); // Usamos el operador ! porque verificamos != null arriba
          this.cierraEditar();
        } else {
          console.log('Usuario canceló la eliminación.');
        }
      });
    }
  }

  // Nueva función para actualizar el item existente
  actualizarItem(): void {
    console.log('Actualizando item en edición');
    if (this.facturaForm.invalid || this.itemEnEdicionIndex === null) {
      console.error('Formulario inválido o no se está editando ningún item');
      this.alertService.info('Formulario inválido o estado de edición incorrecto', undefined, 3000);
      return;
    }

    const formValue = this.facturaForm.value;
    const cantidad = Number(formValue.cantidad);
    const unitario = Number(formValue.unitario);

    if (!this.facturacionService.validarItem(cantidad, unitario)) {
      console.error('Valores inválidos para actualizar: cantidad y precio deben ser mayores a cero');
      this.alertService.info('Cantidad y precio deben ser mayores a cero', undefined, 3000);
      return;
    }

    // Obtenemos el item original del servicio para preservar propiedades como id, codSKU, etc.
    const itemsOriginales = this.itemsService.getItemsArray();
    if (this.itemEnEdicionIndex >= itemsOriginales.length) {
      console.error('Índice de item en edición fuera de rango');
      return;
    }

    const itemOriginal = itemsOriginales[this.itemEnEdicionIndex];

    // Creamos el nuevo item con los datos actualizados
    // Mantenemos el id, codSKU, barra, unidad, iva, impInt, etc. del original
    // Actualizamos descripción, cantidad, unitario, neto, total
    const nuevoNeto = this.facturacionService['calcularNeto'](unitario, itemOriginal.iva); // Accedemos al método privado
    const nuevoTotal = cantidad * unitario;

    const itemActualizado: ItemFactura = {
      ...itemOriginal, // Copiamos todas las propiedades originales
      descripcion: formValue.codigo, // Actualizamos la descripción
      cantidad: cantidad,
      unitario: unitario,
      neto: nuevoNeto,
      total: nuevoTotal
      // No actualizamos codSKU ni barra si se está editando la descripción manualmente
      // Si se busca un nuevo producto, eso sería otra lógica más compleja, fuera del scope actual
    };

    // Actualizar en el servicio usando el ID
    this.itemsService.actualizarItem(itemOriginal.id, itemActualizado, cantidad, unitario);

    // Salir del modo edición
    this.cierraEditar();

    // Mantener foco en el campo de código para el próximo ingreso
    setTimeout(() => {
      if (this.cmpCodigo && this.cmpCodigo.nativeElement) {
        this.cmpCodigo.nativeElement.focus();
      }
    }, 100);

  }

  // Modificar la función agregarItem para que solo funcione si no estamos en edición
  agregarItem(): void {
    if (this.edicion) {
      // Si estamos en edición, debería llamar a actualizarItem
      this.actualizarItem();
      return;
    }

    // El resto de la lógica original de agregarItem
    if (this.facturaForm.invalid) return;

    const formValue = this.facturaForm.value;
    const cantidad = Number(formValue.cantidad);
    const unitario = Number(formValue.unitario);

    if (!this.facturacionService.validarItem(cantidad, unitario)) {
      console.error('Valores inválidos: cantidad y precio deben ser mayores a cero');
      this.alertService.info('Cantidad y precio deben ser mayores a cero', undefined, 3000);
      return;
    }

    let nuevoItem: ItemFactura;

    if (this.productoActual) {
      nuevoItem = this.facturacionService.crearItemDesdeProducto(this.productoActual, cantidad, false);
    } else {
      nuevoItem = this.facturacionService.crearItemDesdeDescripcion(
        formValue.codigo,
        cantidad,
        unitario
      );
    }

    this.facturacionService.agregarItem(nuevoItem, cantidad, unitario);
    this.productoActual = null;
    this.resetearFormulario();
    this.facturaForm.patchValue({ cantidad: 1 }); // Inicializar cantidad con 1 para el siguiente

    setTimeout(() => {
      if (this.cmpCodigo && this.cmpCodigo.nativeElement) {
        this.cmpCodigo.nativeElement.focus();
      }
    }, 100);
  }

  calcularTotal(): void {
    // Ya se actualiza automáticamente a través del servicio
  }

  // Método actualizado para recibir el valor del componente hijo
  ingresoCUIT(valor: string): void {
    console.log('Ingreso CUIT/DNI desde componente hijo:', valor);
    // Aquí puedes validar el valor recibido si es necesario
    const soloDigitos = String(valor).replace(/\D/g, '');
    const len = soloDigitos.length;

    console.log('Ingreso CUIT/DNI (solo dígitos):', soloDigitos);
    let tipoDoc: number;
    if (len === 8 || len === 10) { // Ajustado para DNI de 7-8 dígitos (puede variar según tu lógica)
      tipoDoc = 96; // Tipo de documento para DNI
    } else if (len === 11 || len === 13) { // CUIT típicamente es 11 dígitos (XX-XXXXXXXX-X) o 13 sin guiones
      tipoDoc = 80; // Tipo de documento para CUIT
    } else {
      this.alertService.info('El DNI o CUIT ingresado no es válido.', undefined, 3000);
      return;
    }

    this.buscarDatosFiscales(tipoDoc, soloDigitos);
  }


  async buscarDatosFiscales(tipoDoc: number, nroDoc: string | number) {
    //    const solicitud: SolicitudConsultaPadronA13 = { tipoDocumento: tipoDoc, nroDocumento: nroDoc };
    // Usar credenciales relevantes (las mismas que para WSFE, necesarias para WSAA)
    // const credenciales: ArcaCredentials = {
    //     /* Tus credenciales de AFIP (certUrl, keyUrl, cuit, puntoVenta, pathCuenta) */
    // };

    // this._arcaService.obtenerDatosFiscales(credenciales, solicitud).subscribe({
    //     next: (respuesta) => {
    //         if (respuesta.success && respuesta.datosFiscales) {
    //             console.log('Datos fiscales obtenidos:', respuesta.datosFiscales);
    //             // Procesa los datos recibidos (p.ej., rellena un formulario)
    //         } else {
    //             console.error('Error en la respuesta:', respuesta.error, respuesta.details);
    //         }
    //     },
    //     error: (error) => {
    //         console.error('Error al llamar a la función:', error);
    //     }
    //});
  }

  /**
   * Abre el modal para cargar/editar datos del cliente
   */
  abrirModalCliente(): void {
    const dialogRef = this._dialog.open(ClienteModalComponent, {
      width: '800px',
      maxWidth: '95vw',
      data: {
        clienteActual: this.facturaActural.cliente,
      }
    });

    dialogRef.afterClosed().subscribe((cliente: any) => {

      console.log('Modal de cliente cerrado. Datos recibidos:', cliente);

      if (cliente) {
        // Guardar los datos del cliente en la factura
        this._facturaEstadoService.setCliente(cliente);

        console.log('Datos del cliente recibidos del modal:', cliente);

        // Actualizar el servicio de facturación con los datos del cliente
        //        this.actualizarDatosClienteEnFactura(cliente);

      } else {
        console.log('El modal de cliente se cerró sin seleccionar un cliente.');
        //      this.clienteFactura = null; // O mantener el cliente anterior, según tu lógica de negocio
        this._facturaEstadoService.resetCliente();
      }
    });
  }

  /**
   * Actualiza los datos del cliente en la factura
   * @param cliente Los datos del cliente a actualizar
   */
  private actualizarDatosClienteEnFactura(cliente: any): void {
    // Actualizar los datos del cliente en la factura
    //  this.facturacionService.setCliente(cliente);
  }

  emitirFactura(): void {
    // Aquí puedes agregar validaciones antes de emitir la factura
    // if (!this.clienteFactura) {
    //   this.alertService.info('Debe seleccionar un cliente antes de emitir la factura.', undefined, 3000);
    //   return;
    // }
  }
}