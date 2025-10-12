import { Component, Input, OnInit } from '@angular/core';
//import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgIf } from '@angular/common'

import forge from 'node-forge';

import { CustomizerSettingsService } from '@perfil/customizer-settings/customizer-settings.service' 
import { Cuentas } from '@dbTabla/cuenta.model';
import { DipsUtils } from '@comun/utils';

import { CertificadosService } from '@perfil/negocio/service/certificados.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';


// Material
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatStepperModule } from '@angular/material/stepper';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { FileDragDropComponent } from '@serv/file-drag-drop/file-drag-drop.component';
import { SubeArchivosService } from '@serv/subeArchivos/subeArchivos.service';

import { Pasos2ArcaComponent } from './paso2-expansion/paso2-arca.component'
import { Pasos4ArcaComponent } from './paso4-expansion/paso4-arca.component'

@Component({
    selector: 'app-negocio-certificado',
    imports: [
    // FormsModule,
    // ReactiveFormsModule,
    MatButtonModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule,
    MatProgressBarModule,
    FileDragDropComponent,
    Pasos2ArcaComponent,
    Pasos4ArcaComponent,
    NgIf
],
    templateUrl: './negocio-certificado.component.html',
    styleUrl: './negocio-certificado.component.scss'
})
export class NegocioCertificadoComponent implements OnInit {

    // Cuenta
    cuenta!: Cuentas

    isGenerating = false;
    archivoKEY: any = null;
    error: string | null = null;

    uploadedFiles: File[] = [];

    expirationDate: string | null = null;

    hoy: string = new Date().toISOString().split('T')[0];

    mensajeVencimiento: string = ''
    vencimiento: string = ''
    vencido: boolean = false

    constructor(
        public themeService: CustomizerSettingsService,
        private _certificadosService: CertificadosService,
        private _usuarioService: DipsUsuarioService,
        private _alerta: DipsAlertaService,
        private _subeArchivos: SubeArchivosService
    ) {}

    // ----------------------------------------------------------
    // Ciclo de vida
    // ----------------------------------------------------------

    ngOnInit(): void {
        this.cuenta = this._usuarioService.getCuenta;

        this._usuarioService.cuenta$.subscribe((cuentaDatos: any) => {

            this.cuenta = cuentaDatos;

            if (this.cuenta.fiscal?.vencimientoFE == '' || this.cuenta.fiscal?.vencimientoFE == undefined) {
              this.mensajeVencimiento = 'Debe solicitar un nuevo certificado'
              this.vencido = false
              this.vencimiento = ''

            } else if (this.cuenta.fiscal?.vencimientoFE! >= this.hoy) {
              this.vencido = false
              this.mensajeVencimiento = 'Certificado Vigente'
              this.vencimiento = 'Vencera el: ' + this.cuenta.fiscal?.vencimientoFE 


            } else {
              this.vencido = true
              this.mensajeVencimiento = 'Certificado Vencido'
              this.vencimiento = 'Vencio el: ' + this.cuenta.fiscal?.vencimientoFE 
  
            }              
        }) 

    }

    // ----------------------------------------------------------
    // Funciones
    // ----------------------------------------------------------
    async generaCertificados() {


        // Validaciones
        const result = DipsUtils.validaCuit(this.cuenta?.fiscal?.cuit!.toString() || '');
        if (!result.isValid) {
            this._alerta.warning(result.message || 'CUIT inválido.', '', 5000, true);
            return;
        }   

        if (!this.cuenta?.nombre) {
            this._alerta.warning('Necesita ingresar el Nombre Legal de la empresa.', '', 5000, true);
            return;
        }

        // Inicializa Variables
        this.isGenerating = true;
        this.error = null;
        this.archivoKEY = null;

        try {
            this.archivoKEY = await this._certificadosService.generaCertificados(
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

 
    async convertToBIN(file: File): Promise<string> {
  
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const arrayBuffer = reader.result as ArrayBuffer;
            const uint8Array = new Uint8Array(arrayBuffer);
  
            const binaryString = Array.from(uint8Array)
              .map(byte => String.fromCharCode(byte))
              .join('');
  
            resolve(binaryString);
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            reject(new Error(`Failed to parse certificate: ${message}`));
          }
        };
        reader.onerror = () => reject(new Error('File reading failed'));
        reader.readAsArrayBuffer(file);
      });
    }
  
    async onFilesSelected(files: File[]) {
      this.uploadedFiles = files;
      console.log("this.uploadedFiles", this.uploadedFiles[0])

      try {
        
        // Archivo KEY
        const filePathKEY = `${this._usuarioService.coleccionCuentas}/${this.cuenta.uid}/certificados/arca.key`;
        await this._certificadosService.salvaKEY(this.archivoKEY, filePathKEY)

        // Archivo CRT
        const filePathCRT = `${this._usuarioService.coleccionCuentas}/${this.cuenta.uid}/certificados/arca.crt`;
        await this._subeArchivos.subirCertificado(this.uploadedFiles[0], filePathCRT)

        const certBIN = await this._convertToBIN(this.uploadedFiles[0]);
  
        // Fecha Expiracion
        this.expirationDate = this._extractExpirationDate(certBIN);  //? Fecha Expiracion
        this._usuarioService.actualizarVencimientoFE(this.expirationDate)

        // Inicializa las variables de archivo
        this.archivoKEY = null   
        this.uploadedFiles = [];
        

      } catch (error) {
        console.error('Error al procesar o subir los archivos:', error);
        alert('Hubo un error al procesar los archivos.');
      }
  
    }
  
    onFileRemoved(file: File) {
      console.log('Archivo eliminado:', file);
    }
  
    onError(error: string) {
      console.error('Error:', error);
    }
  
    clearAllFiles() {
      this.uploadedFiles = [];
    }

    private async _convertToBIN(file: File): Promise<string> {

      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const arrayBuffer = reader.result as ArrayBuffer;
            const uint8Array = new Uint8Array(arrayBuffer);
  
            const binaryString = Array.from(uint8Array)
              .map(byte => String.fromCharCode(byte))
              .join('');
  
            resolve(binaryString);
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            reject(new Error(`Failed to parse certificate: ${message}`));
          }
        };
        reader.onerror = () => reject(new Error('File reading failed'));
        reader.readAsArrayBuffer(file);
      });
    }
  
  
    private _extractExpirationDate(binCert: string): string {
      const cert = forge.pki.certificateFromPem(binCert);
      return cert.validity.notAfter.toISOString().split('T')[0]; // YYYY-MM-DD
    }
  


}