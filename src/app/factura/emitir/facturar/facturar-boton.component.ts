import { NgClass } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';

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

    constructor(
        public themeService: CustomizerSettingsService,
        private _usuarioService: DipsUsuarioService,

    ) {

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

    ngOnInit(): void { }

    async emiteFactura() {

        const credenciales = await this._credencial();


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
