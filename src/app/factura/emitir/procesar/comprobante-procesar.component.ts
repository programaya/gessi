/** Coordina emisión fiscal, pagos y procesos posteriores. Valida crédito antes
 * de emitir y guarda factura/deuda atómicamente conservando saldos históricos. */
// src/app/facturas/emitir/facturar/comprobante-boton.component.ts
import { NgClass } from '@angular/common';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';
import { ComprobanteEstadoService } from '../../services/comprobante-estado.service';
import { TIPOS_COMPROBANTE, TIPOS_CONCEPTO } from '@serv/arca/services/factura/factura.service';
import { lastValueFrom, Subscription } from 'rxjs';

import { CompItemsService, ItemComprobante } from '../../services/comprobante-items.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  FacturaElectronica,
  ArcaResponse,
  ArcaCredenciales
} from '@cf/factura/arca/modelos';
import { ArcaService } from '@fe/services/arca.service';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';

// Dialogo
import { DipsDialogo } from '@serv/dialogo/dips-dialogo.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service'
import { ImprimirComprobanteService } from '../../services/imprimir.service';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';
import { InventarioService } from './procesos/inventario.service';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { SyncService } from '@dbSync/sync.service'

import { ResultadoPago, Pagos } from '../modal/pago/pago.model'
import { PagoModalService } from '../modal/pago/pago-modal.service';
import { CajaService } from '@base/src/app/DBase/indexedDB/caja.service';
import { AsientoCajaService } from './procesos/asiento-caja.service';
import { FacturaSaldoService } from '@base/src/app/DBase/indexedDB/factura-saldo.service';
import { FacturaService } from '@base/src/app/DBase/indexedDB/factura.service';


@Component({
  selector: 'app-comprobante-procesar',
  templateUrl: './comprobante-procesar.component.html',
  styleUrls: ['./comprobante-procesar.component.scss'],
  imports: [
    MatIconModule,
    NgClass,
    NgxWebTourModule
  ],
})

export class ComprobanteProcesarComponent implements OnInit, OnDestroy {
  cuentaDatos: any;
  pathCertificado: string = '';
  puntoVenta: number = 1;

  datosComprobante: any;
  comprobanteActual: any;
  items: ItemComprobante[] = [];
  facturaARCA: FacturaElectronica = {} as FacturaElectronica;

  credenciales: ArcaCredenciales = {
    certUrl: '',
    keyUrl: '',
    cuit: 0,
    puntoVenta: 0,
    pathCuenta: ''
  };

  private _atencionDialogoRef: MatDialogRef<DipsDialogo> | undefined
  private subscription: Subscription = new Subscription();
  estaProcesando: boolean = false;
  private tipoProceso: string = '';

  #facturaSaldo = inject(FacturaSaldoService);
  #syncService = inject(SyncService)
  #dbService = inject(NgxIndexedDBService);
  #alertaService = inject(DipsAlertaService);
  #pagoModalService = inject(PagoModalService);
  #cajaService = inject(CajaService);
  #asientoCajaService = inject(AsientoCajaService);

  constructor(
    public themeService: CustomizerSettingsService,
    private _usuarioService: DipsUsuarioService,
    private _comprobanteEstadoService: ComprobanteEstadoService,
    private _itemService: CompItemsService,
    private _matDialog: MatDialog,
    private _arcaService: ArcaService,
    private _alertService: DipsAlertaService,
    private _imprimirService: ImprimirComprobanteService,
    private _inventarioService: InventarioService
  ) { }

  ngOnInit(): void {
    // Escuchar cambios en la factura
    this.subscription.add(
      this._comprobanteEstadoService.getComprobanteObservable().subscribe(comprobante => {
        this.datosComprobante = comprobante;
        this.datosComprobante.idCaja = null
      })
    );

    // Datos de cuenta
    this.subscription.add(
      this._usuarioService.cuenta$.subscribe((cuenta) => {
        this.cuentaDatos = cuenta;
        if (cuenta) {
          this.pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`;
          this.puntoVenta = this._usuarioService.getPuntoVentaActual || 1;
        }
      })
    );

    // Escuchar cambios en los items
    this.subscription.add(
      this._itemService.getItems().subscribe(items => {
        this.items = [...items];
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  /** Recoge pagos y valida crédito antes de invocar la emisión fiscal. */
  async procesar(): Promise<void> {

    // ✅  INGRESO DE PAGO
    const montoTotal = this.datosComprobante.totales.total;

    try {
      // Espera a que el usuario interactúe con el modal
      const resultado: ResultadoPago = await this.#pagoModalService.abrirModal(montoTotal, this.datosComprobante.cliente?.id);

      if (!resultado.cancelado && resultado.pagos.length > 0) {

        let pagos: Pagos[] = [];

        resultado.pagos.forEach(pago => {
          const nuevoPago: Pagos = {
            tipo: pago.tipo,
            descripcion: pago.descripcion,
            monto: pago.monto
          };

          pagos.push(nuevoPago);

        });

        if ((this._comprobanteEstadoService.getTipo() || 'F') === 'F') {
          await this.#facturaSaldo.validar(this.datosComprobante.cliente?.id, pagos);
        }
        this._comprobanteEstadoService.setPagos(pagos); // asienta pagos

      } else {
        // Volver a la pantalla anterior o manejar cancelación
        return;
      }
    } catch (error) {
      console.warn('[GESSI][CTACTE] Pago rechazado antes de emitir');
      this._alertService.danger(error instanceof Error ? error.message : 'No se pudo validar el pago', 'error', 6000);
      return;
      // Manejar el error según corresponda
    }

    // Lógica para procesar el comprobante
    // Prevenir múltiples emisiones
    if (this.estaProcesando) return;
    this.estaProcesando = true;

    // ✅ Procesar el comprobante adecuado según el tipo
    this.tipoProceso = this._comprobanteEstadoService.getTipo() || 'F';

    if (this.tipoProceso === 'F' || this.tipoProceso === 'C' || this.tipoProceso === 'D') {
      this.credenciales = await this.credencialesArca();
      await this.emiteFactura();

    } else {
      await this.emiteNoFiscal();
    }

    this.estaProcesando = false;

  }

  async emiteFactura(): Promise<void> {

    this._alertService.loading('Emitiendo comprobante...', 'file');

    try {
      // Validaciones iniciales
      this._comprobanteEstadoService.setPuntoVenta(this.puntoVenta);   // Punto de Venta
      this.comprobanteActual = this._comprobanteEstadoService.getComprobanteActual(); // Datos actuales de la factura


      this._validarFactura();

      // 1. Determinar concepto (productos/servicios)
      const concepto = this._determinarTipoConcepto(this.items);

      // 2. Calcular totales y agrupar IVA
      const {
        impNeto,
        impIVA,
        impTotal,
        impTotConc,
        impOpEx,
        ivaAgrupado,
        impTrib
      } = this._calcularTotales(this.items);

      // 3. Procesar datos del cliente
      const { tipoDocumento, nroDocumento } = this._procesarDatosCliente();

      // 4. Formatear fechas
      const fechaActual = new Date();
      const fechaStr = fechaActual.toISOString().split('T')[0].replace(/-/g, '');

      const { fchServDesde, fchServHasta, fchVtoPago } = this._fechasServicio();

      // 5. Construir objeto FacturaElectronica
      this.facturaARCA = {
        tipoComprobante: await this._tipoComprobante(),
        puntoVenta: this.puntoVenta,
        concepto: concepto,
        tipoDocumento: tipoDocumento,
        nroDocumento: nroDocumento,
        cbteDesde: this.comprobanteActual.numero || 0,
        cbteHasta: this.comprobanteActual.numero || 0,
        cbteFecha: fechaStr,
        impTotal: impTotal,
        impTotConc: impTotConc,
        impNeto: impNeto,
        impOpEx: impOpEx,
        impTrib: impTrib,
        impIVA: impIVA,
        monId: 'PES',  // Moneda local
        monCotiz: 1,    // Cotización de la moneda
        iva: ivaAgrupado,

        // ✅ Fechas de servicio: se incluyen si el concepto es Servicios (2) o Productos y Servicios (3)
        ...(
          (concepto === TIPOS_CONCEPTO.SERVICIOS || concepto === TIPOS_CONCEPTO.PRODUCTOS_Y_SERVICIOS) && {
            fchServDesde: fchServDesde,
            fchServHasta: fchServHasta,
            fchVtoPago: fchVtoPago,
          }
        ),

        // Condición de IVA del receptor (si está disponible)
        CondIVAReceptorId: this.datosComprobante.cliente.ivaCod
      };

      await this._arcaService.enviarFactura(this.credenciales, this.facturaARCA).subscribe({
        next: (response) => {

          if (response.success) {
            this._comprobanteEstadoService.setFacturaEmitida(response);

            // ✅ Pasamos response para que _terminarComprobante tenga acceso a cae/numero
            this._terminarComprobante(response);
          }

        },
        error: (err) => {

          const msg = err.error?.message || 'Error desconocido';
          const msg2 = err.error?.details.split(':') || err.error?.details;

          // arma mensaje
          this._atencionDialogoRef = this._matDialog.open(DipsDialogo, {
            width: '250px',
            enterAnimationDuration: '3000ms',
            exitAnimationDuration: '1500ms',

            data: {
              titulo: 'ARCA Informa',
              linea1: msg,
              linea2: msg2.length == 1 ? msg2[0] : msg2[2],
              linea3: msg2.length == 1 ? '' : msg2[1],
              btnAceptar: 'Entendido',
              btnCancela: '',
              unBoton: true
            }

          });

          // cuando cierra mensaje
          this._atencionDialogoRef.afterClosed().subscribe(respuesta => {

            if (!respuesta) {
              console.log("respuesta NO", respuesta)

            } else {
              console.log("respuesta OK", respuesta)
            }

            // ante el error cierra sin resetear
            this.estaProcesando = false;
            this._alertService.cerrar();
          });
        },
        complete: () => {
          this.estaProcesando = false;
          this._alertService.cerrar();

        }
      });

    } catch (error) {
      this.estaProcesando = false;
      this._alertService.cerrar();

      let mensaje = 'Error inesperado al emitir comprobante';

      if (error instanceof Error) {
        mensaje = error.message;
      } else if (typeof error === 'string') {
        mensaje = error;
      }

      // Errores específicos de validación
      if (mensaje.includes('CUIT')) {
        mensaje = 'El CUIT/DNI del cliente es inválido.';
      } else if (mensaje.includes('Punto de venta')) {
        mensaje = 'El punto de venta debe ser un número entre 1 y 9999.';
      } else if (mensaje.includes('ítem')) {
        mensaje = 'El comprobante debe tener al menos un producto o servicio.';
      }

      this._alertService.danger(mensaje, 'error', 6000);

      console.error('Error en emisión:', error);
    }

  }


  /** Guarda la factura autorizada y su deuda en una transacción antes de procesos posteriores. */
  private async _terminarComprobante(response?: ArcaResponse): Promise<void> {

    try {
      // ✅ Generar QR ANTES de imprimir
      this._alertService.loading('Generando código QR...', 'qrcode');

      // Extraer datos necesarios para el QR
      const numeroComprobante = response?.numero || this.datosComprobante.numero;
      const cae = response?.cae || this.datosComprobante.cae;

      const qrData = await this._arcaService.generarQRParaPDF(
        this.credenciales,
        this.facturaARCA,
        numeroComprobante,
        cae
      );

      // Adjuntar QR al comprobante para que el servicio de impresión lo use
      if (qrData.qrBase64 || qrData.qrUrl) {
        this.datosComprobante.qr = qrData.qrBase64 || qrData.qrUrl;
        this.datosComprobante.cae = cae;
        this.datosComprobante.numero = numeroComprobante;

        this._comprobanteEstadoService.setQR(this.datosComprobante);

      } else {
        console.warn('[QR] No se recibió imagen QR, continuando sin él');
      }

      // ✅ Salvar Factura
      this.datosComprobante = await this.#syncService.preparaParaSync(this.datosComprobante); // Prepara Sincronizacion

      //!provisorio   hay que agregar la identificacion del usuario que hace la factura
      this.datosComprobante.usuarioId = ""

      const facturaGuardada = await this.#facturaSaldo.guardar(this.datosComprobante, this.tipoProceso === 'F');

      // ✅ Procesa Factura
      await this._procesarFactura(facturaGuardada);

    } catch (qrError) {
      this.#alertaService.danger('No se completó el registro del comprobante. Verifique la factura autorizada antes de volver a emitir.', '', 5000, true);
      throw qrError;

    } finally {
      this._alertService.cerrar(); // Cerrar loading de QR
    }

    // ✅ Imprimir comprobante (con o sin QR)
    this._imprimirService.imprimirComprobante(this.datosComprobante, this.cuentaDatos);

    // ✅ Cierre y limpieza
    this._cierreComprobante();
  }

  private _cierreComprobante() {

    // post-emision
    const tipoActual = this._comprobanteEstadoService.getTipo()
    const esFactura = tipoActual == 'F' ? true : false

    if (esFactura) {
      // Factura: resetear todo e reiniciar
      this._comprobanteEstadoService.resetFactura()


    } else {
      // otros Comprobantes: salir del flujo de emision
      this._alertService.success('Salir', 'check', 5000)
    }

  }

  async emiteNoFiscal(): Promise<void> {
    // Lógica para emitir comprobante no fiscal (similar a factura pero con diferencias específicas)
  }

  private _validarFactura(): void {
    if (!this.comprobanteActual) {
      throw new Error('No hay datos de factura disponibles');
    }

    if (this.items.length === 0) {
      throw new Error('La factura debe tener al menos un ítem');
    }

    if (!this.puntoVenta || this.puntoVenta < 1 || this.puntoVenta > 9999) {
      throw new Error('Punto de venta inválido (debe estar entre 1 y 9999)');
    }
  }

  private _procesarDatosCliente(): { tipoDocumento: number; nroDocumento: number } {

    const cuitOriginal = this.comprobanteActual.cliente.cuit || '1';
    const cuitLimpio = cuitOriginal.replace(/\D/g, '');

    // Determinar tipo de documento
    const tipoDocumento = cuitLimpio.length === 11 ? 80 : 96; // 80=CUIT, 96=DNI

    return {
      tipoDocumento,
      nroDocumento: Number(cuitLimpio)
    };
  }

  private _calcularTotales(items: ItemComprobante[]) {
    // Agrupar IVA por alícuota
    const ivaMap: { [key: number]: { baseImp: number; importe: number } } = {};

    // ✅ Usar acumuladores SIN redondear durante el loop
    let impNetoAcum = 0;
    let impIVAAcum = 0;
    let impTotalAcum = 0;

    // Procesar cada ítem
    for (const item of items) {
      const baseImp = item.neto;
      const importeIVA = item.ivaImp;
      const totalItem = item.total;

      // ✅ Acumular SIN redondear (precisión completa)
      impNetoAcum += baseImp;
      impIVAAcum += importeIVA;
      impTotalAcum += totalItem;

      // Agrupar IVA por alícuota (también sin redondear)
      if (!ivaMap[item.ivaCod]) {
        ivaMap[item.ivaCod] = { baseImp: 0, importe: 0 };
      }
      ivaMap[item.ivaCod].baseImp += baseImp;
      ivaMap[item.ivaCod].importe += importeIVA;
    }

    // ✅ REDONDEAR SOLO AL FINAL - Totales generales
    const impNeto = this._comprobanteEstadoService.redondear(impNetoAcum);
    const impIVA = this._comprobanteEstadoService.redondear(impIVAAcum);
    const impTotal = this._comprobanteEstadoService.redondear(impTotalAcum);

    // ✅ REDONDEAR SOLO AL FINAL - IVA agrupado
    const ivaAgrupado = Object.keys(ivaMap).map(codigo => {
      const cod = parseInt(codigo, 10);
      return {
        id: cod,
        baseImp: this._comprobanteEstadoService.redondear(ivaMap[cod].baseImp),
        importe: this._comprobanteEstadoService.redondear(ivaMap[cod].importe)
      };
    });

    // ⚠️ VALIDACIÓN CRÍTICA: Verificar consistencia entre totales y detalle de IVA
    const sumaBaseImp = ivaAgrupado.reduce((sum, iva) => sum + iva.baseImp, 0);
    const sumaImporteIVA = ivaAgrupado.reduce((sum, iva) => sum + iva.importe, 0);

    // Tolerancia mínima por posibles diferencias de floating point
    const tolerancia = 0.01;
    if (Math.abs(sumaBaseImp - impNeto) > tolerancia) {
      console.warn('[IVA] Inconsistencia: suma baseImp ≠ impNeto', { sumaBaseImp, impNeto });
      // Opcional: ajustar impNeto para que coincida con la suma del detalle
      // impNeto = this._comprobanteEstadoService.redondear(sumaBaseImp);
    }
    if (Math.abs(sumaImporteIVA - impIVA) > tolerancia) {
      console.warn('[IVA] Inconsistencia: suma importe IVA ≠ impIVA', { sumaImporteIVA, impIVA });
      // impIVA = this._comprobanteEstadoService.redondear(sumaImporteIVA);
    }

    // Validar que impTotal = impNeto + impIVA + otros conceptos
    const totalCalculado = this._comprobanteEstadoService.redondear(impNeto + impIVA);
    if (Math.abs(totalCalculado - impTotal) > tolerancia) {
      console.warn('[TOTAL] Inconsistencia: impNeto + impIVA ≠ impTotal', { totalCalculado, impTotal });
    }

    return {
      impNeto,
      impIVA,
      impTotal,
      impTotConc: 0,
      impOpEx: 0,
      ivaAgrupado,
      impTrib: 0
    };
  }

  private _determinarTipoConcepto(items: ItemComprobante[]): number {
    if (!items?.length) return TIPOS_CONCEPTO.PRODUCTOS;

    const hayProductos = items.some(item => !item.servicio);
    const hayServicios = items.some(item => item.servicio);

    if (hayProductos && hayServicios) {
      return TIPOS_CONCEPTO.PRODUCTOS_Y_SERVICIOS;
    }
    return hayProductos ? TIPOS_CONCEPTO.PRODUCTOS : TIPOS_CONCEPTO.SERVICIOS;
  }

  private _fechasServicio(): {
    fchServDesde: string,
    fchServHasta: string,
    fchVtoPago: string
  } {

    //? en el futuro hay que permitir ingresar una fecha de servicio
    //? por el momento se toma la fecha actual como fecha de servicio y vencimiento de pago, pero esto no es correcto para todos los casos
    const fechaActual = new Date();
    const fechaStr = fechaActual.toISOString().split('T')[0].replace(/-/g, '');

    const fechaDesde = fechaStr;
    const fechaHasta = fechaStr;
    const fechaVtoPago = fechaStr;

    if (!fechaDesde || !fechaHasta || !fechaVtoPago) {
      throw new Error('Para concepto de servicios, las fechas de servicio son obligatorias');
    }

    return {
      fchServDesde: fechaDesde,
      fchServHasta: fechaHasta,
      fchVtoPago: fechaVtoPago
    };
  }

  private async _tipoComprobante(): Promise<number> {

    // Obtener datos de la factura actual
    const cuitCliente = this.comprobanteActual.cliente.ivaCod || null;
    const facturaM = this.cuentaDatos.datos || null;
    const tipo = this._comprobanteEstadoService.getTipo() || 'F';
    const letra = tipo[0];

    // Validar tipo de responsable según IVA
    if (this.cuentaDatos.fiscal.iva === 1) {  // Responsable Inscripto
      // Para Responsable Inscripto: si cliente es tipo 1 o 4 → Factura A, sino → Factura B
      if (cuitCliente === 1 || cuitCliente === 4) {
        // Cliente tipo 1 o 4 con Responsable Inscripto
        switch (letra) {
          case 'F':
            return facturaM ? TIPOS_COMPROBANTE.FACTURA_M : TIPOS_COMPROBANTE.FACTURA_A;
          case 'C':
            return facturaM ? TIPOS_COMPROBANTE.NOTA_CREDITO_M : TIPOS_COMPROBANTE.NOTA_CREDITO_A;
          case 'D':
            return facturaM ? TIPOS_COMPROBANTE.NOTA_DEBITO_M : TIPOS_COMPROBANTE.NOTA_DEBITO_A;
          default:
            console.error("Tipo de comprobante no válido:", tipo);
            return TIPOS_COMPROBANTE.FACTURA_A;
        }
      } else {
        // Otro tipo de cliente con Responsable Inscripto
        switch (letra) {
          case 'F':
            return TIPOS_COMPROBANTE.FACTURA_B;
          case 'C':
            return TIPOS_COMPROBANTE.NOTA_CREDITO_B;
          case 'D':
            return TIPOS_COMPROBANTE.NOTA_DEBITO_B;
          default:
            console.error("Tipo de comprobante no válido:", tipo);
            return TIPOS_COMPROBANTE.FACTURA_B;
        }
      }
    } else if (this.cuentaDatos.fiscal.iva === 6) {  // Monotributista
      // Para Monotributista siempre emite tipo B
      switch (letra) {
        case 'F':
          return TIPOS_COMPROBANTE.FACTURA_B;
        case 'C':
          return TIPOS_COMPROBANTE.NOTA_CREDITO_B;
        case 'D':
          return TIPOS_COMPROBANTE.NOTA_DEBITO_B;
        default:
          console.error("Tipo de comprobante no válido:", tipo);
          return TIPOS_COMPROBANTE.FACTURA_B;
      }
    } else {
      console.error("Tipo de responsable no válido:", this.cuentaDatos.fiscal.iva);
      throw new Error(`Tipo de responsable IVA ${this.cuentaDatos.fiscal.iva} no soportado`);
    }
  }

  // ==========================================================================
  //  ARCA - Credenciales y Emisión
  // ==========================================================================
  private async credencialesArca(): Promise<ArcaCredenciales> {

    const certUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.crt');
    const keyUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.key');

    const credenciales: ArcaCredenciales = {
      certUrl: certUrl,
      keyUrl: keyUrl,
      cuit: this.cuentaDatos.fiscal.cuit,    // cuit del emisor
      puntoVenta: this.puntoVenta,
      pathCuenta: `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/`
    }

    return credenciales;

  }

  private async _obtenerUrlDescarga(ruta: string): Promise<string> {
    try {
      const storage = getStorage();
      const fileRef = ref(storage, ruta);
      const url = await getDownloadURL(fileRef);
      return url; // Incluye token si el archivo es privado
    } catch (error: any) {
      console.error('Error al obtener URL de descarga para la ruta:', ruta, error);

      if (error.code === 'storage/object-not-found') {
        throw new Error(`El archivo no existe en la ruta: ${ruta}`);
      } else if (error.code === 'storage/unauthorized') {
        throw new Error(`No tienes permisos para acceder al archivo: ${ruta}`);
      } else if (error.code === 'storage/unknown') {
        throw new Error(`Error desconocido al acceder al archivo: ${ruta}`);
      } else {
        throw new Error(`Error al obtener URL de descarga: ${error.message}`);
      }
    }
  }

  // ==========================================================================
  // PROCESAR FACTURA
  // ==========================================================================
  // Procesos a realizar una vez terminada la factura antes de imprimir

  private async _procesarFactura(facturaGuardada: any) {

    const esCredito = this.tipoProceso === 'C' ? true : false;

    //* 1. Ajustar Stock Items
    await this._inventarioService.procesarAjusteStock(facturaGuardada.items, esCredito)

    //* 2. Asiento de caja
    const idCaja = await this.#asientoCajaService.procesarCaja(facturaGuardada.pagos, facturaGuardada.puntoVenta);

    facturaGuardada.idCaja = idCaja; // Guardar idCaja en datosComprobante para referencia futura

    await lastValueFrom(
      this.#dbService.update('factura', facturaGuardada)
    );

    //* 3. Asiento de Cta. Cte.

    //* 4. Asiento de IVA

    //? colocar aca la sincronizacion
    this.#syncService.notificarCambio();  // Notificación de cambio para iniciar sincronización
  }

}