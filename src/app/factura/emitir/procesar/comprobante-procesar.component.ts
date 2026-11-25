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
import { codigoComprobanteMonotributo, importesClaseC } from './clase-c';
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
import { AsociadosComponent } from '../modal/asociados/asociados.component';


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

  /** Solicita asociados para notas o pagos para facturas antes de emitir en ARCA. */
  async procesar(): Promise<void> {

    if (this.estaProcesando) return;
    if (this._comprobanteEstadoService.getComprobanteActual().estado === 'emitida') {
      this._alertService.warning('Este comprobante ya fue autorizado. No vuelva a emitirlo.', 'warning');
      return;
    }
    const tipo = this._comprobanteEstadoService.getTipo();
    if (tipo === 'C' || tipo === 'D') {
      try {
        this.comprobanteActual = this._comprobanteEstadoService.getComprobanteActual();
        const codigo = await this._tipoComprobante();
        const letra = [1, 2, 3].includes(codigo) ? 'A' : [6, 7, 8].includes(codigo) ? 'B' : [11, 12, 13].includes(codigo) ? 'C' : [51, 52, 53].includes(codigo) ? 'M' : '';
        if (!letra) throw new Error('No se pudo determinar la letra fiscal de la nota.');
        const seleccion = await lastValueFrom(this._matDialog.open(AsociadosComponent, {
          width: '800px', maxWidth: '95vw', disableClose: true, data: {
            clienteId: this.comprobanteActual.cliente?.id || '', letra,
            seleccion: this.comprobanteActual.comprobantesAsociados || []
          }
        }).afterClosed());
        if (!seleccion?.length) return;
        this._comprobanteEstadoService.setComprobantesAsociados(seleccion);
        this._comprobanteEstadoService.setPagos([]);
      } catch (error) {
        this._alertService.danger(error instanceof Error ? error.message : 'No se pudieron seleccionar comprobantes.', 'Aviso', 6000);
        return;
      }
    } else {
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
      this._alertService.danger(error instanceof Error ? error.message : 'No se pudo validar el pago', 'error', 6000);
      return;
      // Manejar el error según corresponda
    }
    }

    // Lógica para procesar el comprobante
    // Prevenir múltiples emisiones
    if (this.estaProcesando) return;
    this.estaProcesando = true;

    // ✅ Procesar el comprobante adecuado según el tipo
    this.tipoProceso = this._comprobanteEstadoService.getTipo() || 'F';

    try {
      if (this.tipoProceso === 'F' || this.tipoProceso === 'C' || this.tipoProceso === 'D') {
        this.credenciales = await this.credencialesArca();
        await this.emiteFactura();
      } else {
        await this.emiteNoFiscal();
      }
    } catch (error) {
      this._alertService.danger(error instanceof Error ? error.message : 'No se pudo iniciar la emisión.', 'error', 6000);
      this.estaProcesando = false;
    }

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
      const tipoComprobante = await this._tipoComprobante();
      const esClaseC = [11, 12, 13].includes(tipoComprobante);
      const importesC = esClaseC ? importesClaseC(impTotal) : null;
      // La identidad guardada e impresa debe coincidir con la solicitada a ARCA.
      const prefijo = ({ 11: 'FC', 12: 'DC', 13: 'CC' } as Record<number, string>)[tipoComprobante];
      if (prefijo) this._comprobanteEstadoService.setTipoDocumento(prefijo, tipoComprobante);
      this.facturaARCA = {
        tipoComprobante,
        puntoVenta: this.puntoVenta,
        concepto: concepto,
        tipoDocumento: tipoDocumento,
        nroDocumento: nroDocumento,
        cbteDesde: this.comprobanteActual.numero || 0,
        cbteHasta: this.comprobanteActual.numero || 0,
        cbteFecha: fechaStr,
        impTotal: impTotal,
        impTotConc: impTotConc,
        impNeto: importesC?.impNeto ?? impNeto,
        impOpEx: impOpEx,
        impTrib: impTrib,
        impIVA: importesC?.impIVA ?? impIVA,
        monId: 'PES',  // Moneda local
        monCotiz: 1,    // Cotización de la moneda
        iva: importesC?.iva ?? ivaAgrupado,
        cbtesAsoc: this.comprobanteActual.comprobantesAsociados?.map((asociado: import('@dbTabla/factura.model').ComprobanteAsociado) => ({
          tipo: asociado.docCod,
          ptoVta: asociado.puntoVenta,
          nro: asociado.numero,
          ...(asociado.cuitEmisor ? { Cuit: asociado.cuitEmisor } : {}),
          ...(asociado.fecha ? { CbteFch: asociado.fecha } : {})
        })),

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

      const response = await lastValueFrom(this._arcaService.enviarFactura(this.credenciales, this.facturaARCA));
      if (!response.success || !response.cae || !response.numero) {
        throw new Error(response.message || 'ARCA no confirmó la autorización del comprobante.');
      }
      this._comprobanteEstadoService.setFacturaEmitida(response);
      await this._terminarComprobante(response);

    } catch (error) {
      this._alertService.cerrar();
      const autorizado = this._comprobanteEstadoService.getComprobanteActual().estado === 'emitida';
      const detalle = error as any;
      const mensaje = detalle?.error?.details || detalle?.error?.message || detalle?.message || 'Error inesperado al emitir el comprobante.';
      const aviso = autorizado
        ? `ARCA autorizó el comprobante, pero no se completó su registro o impresión. No vuelva a emitirlo. Detalle: ${mensaje}`
        : `No se pudo confirmar la emisión. Verifique en ARCA antes de reintentar. Detalle: ${mensaje}`;
      this._alertService.danger(aviso, 'error');
    } finally {
      this.estaProcesando = false;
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
      }

      // ✅ Salvar Factura
      this.datosComprobante = await this.#syncService.preparaParaSync(this.datosComprobante); // Prepara Sincronizacion

      //!provisorio   hay que agregar la identificacion del usuario que hace la factura
      this.datosComprobante.usuarioId = ""

      const facturaGuardada = await this.#facturaSaldo.guardar(this.datosComprobante, this.tipoProceso === 'F');

      // ✅ Procesa Factura
      await this._procesarFactura(facturaGuardada);

    } finally {
      this._alertService.cerrar(); // Cerrar loading de QR
    }

    // ✅ Imprimir comprobante (con o sin QR)
    await this._imprimirService.imprimirComprobante(this.datosComprobante, this.cuentaDatos);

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
      // La nota queda visible como emitida para evitar una segunda autorización.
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



    // Validar que impTotal = impNeto + impIVA + otros conceptos
    const totalCalculado = this._comprobanteEstadoService.redondear(impNeto + impIVA);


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

  /** Determina el tipo fiscal y evita enviar comprobantes incompatibles con el emisor. */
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
            return TIPOS_COMPROBANTE.FACTURA_B;
        }
      }
    } else if (this.cuentaDatos.fiscal.iva === 6) {  // Monotributista
      return codigoComprobanteMonotributo(letra);
    } else {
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
