import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { CustomizerSettingsService } from '@perfil/customizer-settings/customizer-settings.service' 
import { Cuentas } from '@dbTabla/cuenta.model';
import { DipsUtils } from '@comun/utils';

import { CertificadosService } from '@perfil/negocio/service/certificados.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { AlertaService } from '@serv/alerta/dips-alerta.service';


// Material
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatStepperModule } from '@angular/material/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
    selector: 'app-negocio-certificado',
    imports: [
        FormsModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatStepperModule,
        MatFormFieldModule,
        MatInputModule,
        MatCardModule
    ],
    templateUrl: './negocio-certificado.component.html',
    styleUrl: './negocio-certificado.component.scss'
})
export class NegocioCertificadoComponent implements OnInit {

    // Cuenta
    cuenta!: Cuentas

    isGenerating = false;
    result: any = null;
    error: string | null = null;

    constructor(
        public themeService: CustomizerSettingsService,
        private _certificadosService: CertificadosService,
        private _usuarioService: DipsUsuarioService,
        private _alerta: AlertaService  
    ) {}

    // ----------------------------------------------------------
    // Ciclo de vida
    // ----------------------------------------------------------

    ngOnInit(): void {
        this.cuenta = this._usuarioService.getCuenta;

    }


    // ----------------------------------------------------------
    // Funciones
    // ----------------------------------------------------------
    async generaCertificados() {
        this.isGenerating = true;
        this.error = null;
        this.result = null;

        // Validaciones
        const result = DipsUtils.validaCuit(this.cuenta?.fiscal?.cuit.toString() || '');
        if (!result.isValid) {
            this._alerta.warning(result.message || 'CUIT inválido.', '', 5000, true);
            return;
        }   

        if (!this.cuenta?.nombre) {
            this._alerta.warning('Necesita ingresar el Nombre Legal de la empresa.', '', 5000, true);
            return;
        }

        try {
            this.result = await this._certificadosService.generaCertificado(
                this.cuenta.nombre!,
                'DiPS Gessi',
                this.cuenta.fiscal!.cuit!.toString(),
                `${this._usuarioService.coleccionCuentas}/${this.cuenta.uid}/certificados/` // Carpeta en Firebase Storage
            );

        } catch (error: any) {
            this.error = error.message;
            console.error('Error:', error);

        } finally {
            this.isGenerating = false;
        }
    }
}