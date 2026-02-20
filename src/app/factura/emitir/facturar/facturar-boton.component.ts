import { NgClass } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';
import { FacturaEstadoService } from '../../services/factura-estado.service';
import { TIPOS_COMPROBANTE, TIPOS_CONCEPTO } from '@serv/arca/services/factura/factura.service';
import { Subscription } from 'rxjs';
import { FactItemsService, ItemFactura } from '../../services/items.service';

@Component({
    selector: 'app-factura-boton',
    templateUrl: './facturar-boton.component.html',
    styleUrls: ['./facturar-boton.component.scss'],
    imports: [
        MatIconModule,
        NgClass
    ],
})
export class FacturarBotonComponent implements OnInit {

    cuentaDatos: any
    pathCertificado: any
    puntoVenta: any

    datosFactura: any
    facturaActual: any
    items: any[] = []



    // ✅ Inicializar el Subscription
    private subscription: Subscription = new Subscription();

    constructor(
        public themeService: CustomizerSettingsService,
        private _usuarioService: DipsUsuarioService,
        private _facturaEstadoService: FacturaEstadoService,
        private _itemService: FactItemsService

    ) {

        // Escuchar cambios en el Factura
        this.subscription.add(
            this._facturaEstadoService.getFacturaObservable().subscribe(factura => {
                this.datosFactura = factura
            })
        );

        // Datos de cuenta
        this._usuarioService.cuenta$.subscribe((cuenta) => {
            this.cuentaDatos = cuenta

        })

        this.pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`

        this._usuarioService.cuenta$.subscribe((cuenta) => {
            this.cuentaDatos = cuenta;
            if (cuenta) {
                this.pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`;
                this.puntoVenta = this._usuarioService.getPuntoVentaActual;
            }
        });


    }

    ngOnInit(): void {
        this._itemService.getItems().subscribe(items => {
            this.items = items;
            this.items = [...items];
        });

    }

    async emiteFactura() {

        this._facturaEstadoService.setPuntoVenta(this.puntoVenta);   // Punto de Venta

        this.facturaActual = this._facturaEstadoService.getFacturaActual();

        /////////////////////////////////


        const credenciales = await this._credencial();
        const tipoComprobante = await this._tipoComprobante();


        console.log("ITEMS", this.items)
        console.log("factura Actual", this.facturaActual)

        const tipoDocumento = this._tipoDocuento() ? 80 : 96  // 80 CUIT y 96 DNI

        const fecha = new Date();
        const fechaStr = fecha.toISOString().split('T')[0].replace(/-/g, '');

        // Cálculo de la suma total
        const totalNeto = this.items.reduce((acumulador, item) => acumulador + item.neto, 0);



    }

    private _tipoDocuento(): boolean {

        const cuitLimpio = this.facturaActual.cuit.replace(/\D/g, '');

        // Validar longitud y formato
        if (!/^\d{11}$/.test(cuitLimpio)) {
            return false;
        } else {
            return true;
        }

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
        const facturaM = this.facturaActual.datos || null  // todo: Factura M
        const tipo = this._facturaEstadoService.getTipo() || 'FA';  // 'F' por defecto, puede ser 'C' o 'D'
        const letra = tipo[0]

        // Validar tipo de responsable según IVA
        if (this.cuentaDatos.fiscal.iva === 1) {  // Responsable Inscripto
            // Para Responsable Inscripto: si cliente es tipo 1 o 4 → Factura A, sino → Factura B
            if (cuitCliente === 1 || cuitCliente === 4) {
                // Cliente tipo 1 o 4 con Responsable Inscripto
                switch (letra) {
                    case 'F':
                        if (facturaM) {
                            return TIPOS_COMPROBANTE.FACTURA_M;
                        } else {
                            return TIPOS_COMPROBANTE.FACTURA_A;
                        }

                    case 'C':
                        if (facturaM) {
                            return TIPOS_COMPROBANTE.NOTA_CREDITO_M;
                        } else {
                            return TIPOS_COMPROBANTE.NOTA_CREDITO_A;
                        }

                    case 'D':
                        if (facturaM) {
                            return TIPOS_COMPROBANTE.NOTA_DEBITO_M;
                        } else {
                            return TIPOS_COMPROBANTE.NOTA_DEBITO_A;
                        }

                    default:
                        console.error("Tipo de comprobante no válido:", tipo);
                        return TIPOS_COMPROBANTE.FACTURA_A;
                }
            } else {
                // Otro tipo de cliente con Responsable Inscripto
                switch (tipo) {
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
            switch (tipo) {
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

    private async _credencial() {

        const certUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.crt');
        const keyUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.key');

        const credenciales = {
            certUrl: certUrl,
            keyUrl: keyUrl,
            cuit: this.cuentaDatos.fiscal.cuit,  // cuit del emisor
            puntoVenta: this.puntoVenta,
            pathCuenta: `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/`
        };

        return credenciales;

    }

    private async _obtenerUrlDescarga(ruta: string): Promise<string> {
        try {
            const storage = getStorage();
            const fileRef = ref(storage, ruta);
            const url = await getDownloadURL(fileRef);
            return url;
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

}
