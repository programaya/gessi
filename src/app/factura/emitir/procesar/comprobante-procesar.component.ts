// src/app/facturas/emitir/facturar/comprobante-boton.component.ts
import { NgClass } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';
import { ComprobanteEstadoService } from '../../services/comprobante-estado.service';
import { TIPOS_COMPROBANTE, TIPOS_CONCEPTO } from '@serv/arca/services/factura/factura.service';
import { Subscription } from 'rxjs';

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

@Component({
  selector: 'app-comprobante-procesar',
  templateUrl: './comprobante-procesar.component.html',
  styleUrls: ['./comprobante-procesar.component.scss'],
  imports: [
    MatIconModule,
    NgClass
  ],
})
export class ComprobanteProcesarComponent implements OnInit, OnDestroy {
  cuentaDatos: any;
  pathCertificado: string = '';
  puntoVenta: number = 1;

  datosComprobante: any;
  comprobanteActual: any;
  items: ItemComprobante[] = [];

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

  constructor(
    public themeService: CustomizerSettingsService,
    private _usuarioService: DipsUsuarioService,
    private _comprobanteEstadoService: ComprobanteEstadoService,
    private _itemService: CompItemsService,
    //    private snackBar: MatSnackBar,
    private _matDialog: MatDialog,
    private _arcaService: ArcaService,
    private _alertService: DipsAlertaService,
    private _imprimirService: ImprimirComprobanteService
  ) { }

  ngOnInit(): void {
    // Escuchar cambios en la factura
    this.subscription.add(
      this._comprobanteEstadoService.getComprobanteObservable().subscribe(comprobante => {
        this.datosComprobante = comprobante;
        console.log("datosComprobante", this.datosComprobante)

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

  async procesar(): Promise<void> {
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

      // 5. Construir objeto FacturaElectronica
      const facturaARCA: FacturaElectronica = {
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
        // Campos opcionales según el caso
        ...(concepto === TIPOS_CONCEPTO.SERVICIOS && {
          fchServDesde: this.comprobanteActual.fechaServicioDesde.toISOString().split('T')[0].replace(/-/g, ''),
          fchServHasta: this.comprobanteActual.fechaServicioHasta.toISOString().split('T')[0].replace(/-/g, ''),
        }),

        // Condición de IVA del receptor (si está disponible)
        CondIVAReceptorId: this.datosComprobante.cliente.ivaCod
      };

      await this._arcaService.enviarFactura(this.credenciales, facturaARCA).subscribe({
        next: (response) => {
          console.log('Factura emitida:', response, response.numero);
          this._comprobanteEstadoService.setFacturaEmitida(response);
          /////////////////////////////////////////////////////////////////
          // En el método emiteFactura(), reemplazar el bloque next:

          await this._arcaService.enviarFactura(this.credenciales, facturaARCA).subscribe({
            next: async (response) => {  // ← Cambiar a async
              console.log('Factura emitida:', response, response.numero);

              // Guardar respuesta en el servicio de estado
              this._comprobanteEstadoService.setFacturaEmitida(response);

              // ✅ NUEVO: Generar QR ANTES de imprimir
              if (response.success && response.cae && response.numero) {
                this._alertService.loading('Generando código QR...', 'qrcode');

                try {
                  const qrData = await this._generarQRParaPDF(
                    facturaARCA,
                    response.cae,
                    response.numero
                  );

                  // Adjuntar QR al comprobante para que el servicio de impresión lo use
                  this.datosComprobante.qrImage = qrData.qrBase64 || qrData.qrUrl;
                  this.datosComprobante.cae = response.cae;
                  this.datosComprobante.numeroComprobante = response.numero;

                  console.log('[QR] Datos adjuntos para impresión:', {
                    hasQR: !!this.datosComprobante.qrImage
                  });

                } catch (qrError) {
                  console.warn('[QR] No se pudo generar el QR, continuando sin él:', qrError);
                  // Continuamos sin QR para no bloquear el flujo
                } finally {
                  this._alertService.cerrar(); // Cerrar loading de QR
                }
              }

            },
            error: (err) => {
              // ... (mantener tu lógica de error actual)
              const msg = err.error?.message || 'Error desconocido';
              const msg2 = err.error?.details?.split(':') || [err.error?.details];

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

              this._atencionDialogoRef.afterClosed().subscribe(respuesta => {
                this.estaProcesando = false;
                this._alertService.cerrar();
              });
            },
            complete: () => {
              this.estaProcesando = false;
              this._alertService.cerrar();

              // ✅ El QR ya está adjunto en datosComprobante.qrImage
              // El servicio de impresión lo usará automáticamente
              this._imprimirService.imprimirComprobante(this.datosComprobante, this.cuentaDatos);

              this._cierreComprobante();
            }
          });
          ////////////////////////////////////////////////////////////
        },
        error: (err) => {

          const msg = err.error?.message || 'Error desconocido';
          const msg2 = err.error?.details.split(':') || err.error?.details;

          console.log("array ", msg2, msg2.length)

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



          this._imprimirService.imprimirComprobante(this.datosComprobante, this.cuentaDatos);

          this._cierreComprobante()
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

  private _cierreComprobante() {

    // post-emision
    const tipoActual = this._comprobanteEstadoService.getTipo()
    const esFactura = tipoActual == 'F' ? true : false

    if (esFactura) {
      // Factura: resetear todo e reiniciar
      this._comprobanteEstadoService.resetFactura()


    } else {
      // otros Comprobantes: salir del flujo de emision
      this._alertService.success('Salir', 'check', 3000)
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
    const cuitOriginal = this.comprobanteActual.cuit || '1';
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

    // Calcular totales generales
    let impNeto = 0;
    let impIVA = 0;
    let impTotal = 0;

    // Procesar cada ítem
    for (const item of items) {
      const baseImp = item.neto;
      const importeIVA = item.ivaImp;
      const totalItem = item.total;

      // Actualizar totales
      impNeto = this._comprobanteEstadoService.redondear(impNeto + baseImp);
      impIVA = this._comprobanteEstadoService.redondear(impIVA + importeIVA);
      impTotal = this._comprobanteEstadoService.redondear(impTotal + totalItem);

      // Agrupar IVA por alícuota
      if (!ivaMap[item.ivaCod]) {
        ivaMap[item.ivaCod] = { baseImp: 0, importe: 0 };
      }
      ivaMap[item.ivaCod].baseImp += baseImp;
      ivaMap[item.ivaCod].importe += importeIVA;
    }

    // Convertir el mapa a array para el formato ARCA
    const ivaAgrupado = Object.keys(ivaMap).map(codigo => ({
      id: parseInt(codigo, 10),
      baseImp: ivaMap[parseInt(codigo, 10)].baseImp,
      importe: ivaMap[parseInt(codigo, 10)].importe
    }));

    // Determinar conceptos no gravados y exentos
    const impTotConc = 0;
    const impOpEx = 0;

    const impTrib = 0; //? Si hay otros tributos, se deberían calcular aquí

    return {
      impNeto,
      impIVA,
      impTotal,
      impTotConc,
      impOpEx,
      ivaAgrupado,
      impTrib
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

  private async _tipoComprobante(): Promise<number> {
    // Obtener datos de la factura actual
    const cuitCliente = this.comprobanteActual.cuit || null;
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
  //  ARCA - QR 
  // ==========================================================================

  /**
   * Genera el código QR de ARCA llamando a la Cloud Function
   * @param facturaData Datos de la factura ya emitida con CAE
   * @returns Promise con la imagen QR en base64 o URL
   */
  private async _generarQRParaPDF(
    facturaData: any,
    cae: string,
    numeroComprobante: number
  ): Promise<{ qrBase64?: string; qrUrl?: string }> {

    try {
      // Preparar datos según formato esperado por la Cloud Function
      const qrPayload = {
        credenciales: this.credenciales,
        factura: {
          puntoVenta: this.puntoVenta,
          tipoComprobante: facturaData.tipoComprobante,
          numeroComprobante: numeroComprobante,
          fecha: facturaData.cbteFecha, // AAAAMMDD
          importeTotal: facturaData.impTotal,
          cuilEmisor: this.credenciales.cuit,
          tipoDocumentoReceptor: facturaData.tipoDocumento,
          numeroDocumentoReceptor: facturaData.nroDocumento,
          cae: cae,
          // Opcional: solicitar guardar en Storage
          guardarEnStorage: true
        },
        demo: false,
        returnFormat: 'base64' // Para incrustar directamente en PDF
      };

      // Llamar a la Cloud Function (ajusta la URL según tu proyecto)
      const functionName = 'generaQRFactura';
      const region = 'us-central1';
      const projectId = this.cuentaDatos?.projectId || 'tu-proyecto-id';

      const functionUrl = `https://${region}-${projectId}.cloudfunctions.net/${functionName}`;

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Si tu función requiere autenticación, agrega el token:
          // 'Authorization': `Bearer ${await this._usuarioService.getIdToken()}`
        },
        body: JSON.stringify(qrPayload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error HTTP ${response.status}`);
      }

      const qrResult = await response.json();

      if (!qrResult.success) {
        throw new Error(qrResult.message || 'Error al generar QR');
      }

      console.log('[QR] Generado exitosamente:', {
        cae: qrResult.cae,
        hasBase64: !!qrResult.qrBase64,
        hasUrl: !!qrResult.qrUrl
      });

      return {
        qrBase64: qrResult.qrBase64,
        qrUrl: qrResult.qrUrl
      };

    } catch (error) {
      console.error('[QR] Error generando código QR:', error);
      // No lanzamos el error para no bloquear la impresión, 
      // pero registramos el fallo para debugging
      return { qrBase64: undefined, qrUrl: undefined };
    }
  }
}