import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';
import { CertificadosService } from '../../service/certificados.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service' 

import { AlertaService } from '@serv/alerta/dips-alerta.service';
import { Cuentas } from '@dbTabla/cuenta.model';
import { DipsUtils } from '@base/src/app/common/utils';

@Component({
    selector: 'app-crea-certificado',
    imports: [MatCardModule],
    templateUrl: './crea-certificado.component.html',
    styleUrl: './crea-certificado.component.scss'
})
export class CreaCertificadoComponent implements OnInit {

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
    ) {

    }

    // ----------------------------------------------------------
    // Ciclo de vida
    // ----------------------------------------------------------

    ngOnInit(): void {
        this.cuenta = this._usuarioService.getCuenta;

    }
    
    // ----------------------------------------------------------
    // Funciones
    // ----------------------------------------------------------
    async generateCertificate() {
        this.isGenerating = true;
        this.error = null;
        this.result = null;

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


    solicitaCSR() {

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

        console.log('Solicita CSR');

        const certificateData = {
            country: 'AR',
            organization: this.cuenta.nombre,
            commonName: 'DiPS Gessi',
            serialNumber: 'CUIT ' + this.cuenta.fiscal?.cuit
        };

        console.log(certificateData);
         
        const pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuenta.uid}/certificados/`

        console.log(pathCertificado);

        // this._certificadosService.generateAndUploadCertificate(certificateData, pathCertificado).subscribe(
        //     (response) => {

        //         console.log('Response:', response);

        //     })   

    }        

}