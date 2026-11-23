/**
 * Responsabilidad: implementación de sucursales.component dentro de src/app/perfil/negocio/negocio-datos/sucursales.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';
import { MatIconModule } from '@angular/material/icon';
import { DipsUsuarioService } from '@base/src/app/common/service/usuario/usuario.service';
import { NgFor } from '@angular/common';
import { SucursalesDatosComponent } from './sucursales-datos/sucursales-datos.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

// sucursal modelo
interface Sucursales {
    nombre: string;
    puntoVenta: number;
}


@Component({
    selector: 'app-perfil-sucursales',
    imports: [
        MatCardModule,
        MatButtonModule,
        MatMenuModule,
        MatTooltipModule,
        MatIconModule,
        NgFor,
        NgxWebTourModule
    ],
    templateUrl: './sucursales.component.html',
    styleUrl: './sucursales.component.scss'
})
export class PerfilSucursalesComponent implements OnInit {

    cuenta: any;
    usuarioService = inject(DipsUsuarioService);

    // Copia temporal para edición
    sucursalEditando: Sucursales | null = null;
    indiceEditando: number | null = null;

    sucursales: Sucursales[] = [];

    sucursalDialogoRef?: MatDialogRef<SucursalesDatosComponent>

    constructor(
        public themeService: CustomizerSettingsService,
        private _matDialog: MatDialog
    ) {
    }

    ngOnInit(): void {

        this.cuenta = this.usuarioService.getCuenta
        this.sucursales = this.cuenta.sucursales || []

    }


    editarSucursal(index: number): void {

        // Hacemos una copia profunda (importante para no mutar el original mientras se edita)
        this.sucursalEditando = { ...this.sucursales[index] };
        this.indiceEditando = index;

        // arma modo
        this.sucursalDialogoRef = this._matDialog.open(SucursalesDatosComponent, {

            data: {
                nombre: this.sucursalEditando.nombre,
                puntoVenta: this.sucursalEditando.puntoVenta,
            }

        });

        // cuando cierra mensaje
        this.sucursalDialogoRef.afterClosed().subscribe(respuesta => {

            if (!respuesta) {

            } else {

                if (this._esNumeroValido(respuesta.puntoVenta)) {
                    // Actualizamos el array en la posición correcta
                    this.sucursales[index] = respuesta;
                    //
                    this.usuarioService.salvaCuenta({
                        sucursales: this.sucursales
                    })

                }
            }
        });

    }

    // guardarEdicion(): void {
    //     if (this.indiceEditando !== null && this.sucursalEditando) {
    //     // Actualizamos el array en la posición correcta
    //     this.sucursales[this.indiceEditando] = { ...this.sucursalEditando };

    //     // Limpiamos el estado de edición
    //     this.sucursalEditando = null;
    //     this.indiceEditando = null;

    //     // Opcional: guardar en backend
    //     // this.guardarSucursalesEnBackend();
    //     }
    // }

    private _esNumeroValido(valor: any): boolean {
        // Convierte a número
        const num = Number(valor);

        // Verifica que sea un número válido y finito
        return !isNaN(num) && isFinite(num);
    }

}