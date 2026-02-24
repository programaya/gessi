// src/app/facturas/emitir/procesar/comprobante-procesar.component.ts

import { NgClass } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';
import { FacturaEstadoService } from '../../services/comprobante-estado.service';
import { TIPOS_COMPROBANTE, TIPOS_CONCEPTO } from '@serv/arca/services/factura/factura.service';
import { Subscription } from 'rxjs';

import { FactItemsService, ItemFactura } from '../../services/comprobante-items.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
    FacturaElectronica,
    RespuestaFactura
} from '@cf/factura/arca/modelos';
import { EmitterFactory } from './emitters/emitter.factory';
import { ComprobanteEmitter } from './emitters/comprobante-emitter.interface';

@Component({
    selector: 'app-factura-boton',
    templateUrl: './facturar-boton.component.html',
    styleUrls: ['./facturar-boton.component.scss'],
    imports: [
        MatIconModule,
        NgClass
    ],
})
export class FacturarBotonComponent implements OnInit, OnDestroy {
    cuentaDatos: any;
    pathCertificado: string = '';
    puntoVenta: number = 1;

    datosFactura: any;
    facturaActual: any;
    items: ItemFactura[] = [];

    private subscription: Subscription = new Subscription();
    private isEmitiendo: boolean = false;

    constructor(
        public themeService: CustomizerSettingsService,
        private _usuarioService: DipsUsuarioService,
        private _facturaEstadoService: FacturaEstadoService,
        private _itemService: FactItemsService,
        private emitterFactory: EmitterFactory, // ✅ Inyección de la fábrica
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        // Escuchar cambios en la factura
        this.subscription.add(
            this._facturaEstadoService.getFacturaObservable().subscribe(factura => {
                this.datosFactura = factura;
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

    async emiteFactura(): Promise<void> {
        // Prevenir múltiples emisiones
        if (this.isEmitiendo) return;
        this.isEmitiendo = true;

        try {
            // Validaciones iniciales
            this._facturaEstadoService.setPuntoVenta(this.puntoVenta);   // Punto de Venta
            this.facturaActual = this._facturaEstadoService.getFacturaActual();

            this._validarFactura();

            // 1. Determinar tipo de comprobante
            const tipo = this._facturaEstadoService.getTipo() || 'F';

            // 2. Determinar concepto (productos/servicios)
            const concepto = this._determinarTipoConcepto(this.items);

            // 3. Calcular totales y agrupar IVA
            const {
                impNeto,
                impIVA,
                impTotal,
                impTotConc,
                impOpEx,
                ivaAgrupado
            } = this._calcularTotales(this.items);

            // 4. Procesar datos del cliente
            const { tipoDocumento, nroDocumento } = this._procesarDatosCliente();

            // 5. Formatear fechas
            const fechaActual = new Date();
            const cbteFecha = this.formatoFechaAAAAMMDD(fechaActual);

            // 6. Construir objeto FacturaElectronica
            const facturaARCA: FacturaElectronica = {
                tipoComprobante: await this._tipoComprobante(),
                puntoVenta: this.puntoVenta,
                concepto,
                tipoDocumento,
                nroDocumento,
                cbteDesde: this.facturaActual.numero,
                cbteHasta: this.facturaActual.numero,
                cbteFecha,
                impTotal,
                impNeto,
                impIVA,
                impTotConc,
                impOpEx,
                iva: ivaAgrupado,
                // Campos opcionales según el caso
                ...(concepto === TIPOS_CONCEPTO.SERVICIOS && {
                    fchServDesde: this.formatoFechaAAAAMMDD(this.facturaActual.fechaServicioDesde),
                    fchServHasta: this.formatoFechaAAAAMMDD(this.facturaActual.fechaServicioHasta)
                }),
                // Condición de IVA del receptor (si está disponible)
                ...(this.facturaActual.condicionIVAReceptor && {
                    CondIVAReceptorId: this.facturaActual.condicionIVAReceptor.id,
                    CondIVAReceptorDesc: this.facturaActual.condicionIVAReceptor.descripcion
                })
            };

            // ✅ 7. Obtener el emitter adecuado según el tipo
            const emitter = this.emitterFactory.getEmitter(tipo);

            // ✅ 8. Emitir usando el emitter correcto
            emitter.emitir(facturaARCA).subscribe({
                next: (response) => this.manejarRespuestaARCA(response, facturaARCA),
                error: (err) => this.manejarError(err)
            });

        } catch (error) {
            this.manejarError(error);
        } finally {
            this.isEmitiendo = false;
        }
    }

    private _validarFactura(): void {
        if (!this.facturaActual) {
            throw new Error('No hay datos de factura disponibles');
        }

        if (!this.facturaActual.cuit) {
            throw new Error('El CUIT del cliente es obligatorio');
        }

        if (this.items.length === 0) {
            throw new Error('La factura debe tener al menos un ítem');
        }

        if (!this.puntoVenta || this.puntoVenta < 1 || this.puntoVenta > 9999) {
            throw new Error('Punto de venta inválido (debe estar entre 1 y 9999)');
        }
    }

    private _procesarDatosCliente(): { tipoDocumento: number; nroDocumento: string } {
        const cuitOriginal = this.facturaActual.cuit || '1';
        const cuitLimpio = cuitOriginal.replace(/\D/g, '');

        // Determinar tipo de documento
        const tipoDocumento = cuitLimpio.length === 11 ? 80 : 96; // 80=CUIT, 96=DNI
        return {
            tipoDocumento,
            nroDocumento: cuitLimpio
        };
    }

    private _calcularTotales(items: ItemFactura[]) {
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
            impNeto = this._facturaEstadoService.redondear(impNeto + baseImp);
            impIVA = this._facturaEstadoService.redondear(impIVA + importeIVA);
            impTotal = this._facturaEstadoService.redondear(impTotal + totalItem);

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

        return {
            impNeto,
            impIVA,
            impTotal,
            impTotConc,
            impOpEx,
            ivaAgrupado
        };
    }

    private formatoFechaAAAAMMDD(date: Date | string | null | undefined): string {
        if (!date) return '';

        const fecha = typeof date === 'string' ? new Date(date) : date;
        const año = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');

        return `${año}${mes}${dia}`;
    }

    private _determinarTipoConcepto(items: ItemFactura[]): number {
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
        const cuitCliente = this.facturaActual.cuit || null;
        const facturaM = this.cuentaDatos.datos || null;
        const tipo = this._facturaEstadoService.getTipo() || 'F';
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

    private manejarRespuestaARCA(
        respuesta: RespuestaFactura,
        facturaARCA: FacturaElectronica
    ): void {
        if (respuesta.success) {
            // Éxito: mostrar CAE y actualizar estado
            const mensaje = `Comprobante emitido con éxito. Número: ${respuesta.numero}`;
            this.snackBar.open(mensaje, 'Cerrar', {
                duration: 5000,
                panelClass: ['snack-success']
            });

            console.log('Comprobante emitido:', {
                numero: respuesta.numero,
                tipo: facturaARCA.tipoComprobante
            });

        } else {
            // Errores de AFIP: mostrar detalles específicos
            let mensajeError = 'Error al emitir comprobante';

            if (respuesta.observaciones?.length) {
                const observaciones = respuesta.observaciones.map(obs =>
                    `Código ${obs.code}: ${obs.msg}`
                ).join('\n');
                mensajeError = `⚠️ Errores:\n${observaciones}`;
            } else if (respuesta.error) {
                mensajeError = `Error: ${respuesta.error}`;
                if (respuesta.details) mensajeError += `\nDetalles: ${respuesta.details}`;
            }

            this.snackBar.open(mensajeError, 'Cerrar', {
                duration: 8000,
                panelClass: ['snack-error'],
                verticalPosition: 'top'
            });

            console.error('Error:', respuesta);
        }
    }

    private manejarError(error: any): void {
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

        this.snackBar.open(mensaje, 'Cerrar', {
            duration: 6000,
            panelClass: ['snack-error'],
            verticalPosition: 'top'
        });

        console.error('Error en emisión:', error);
    }
}