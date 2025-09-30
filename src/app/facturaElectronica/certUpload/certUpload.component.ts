import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import * as forge from 'node-forge';
import { FirebaseStorageService } from '@fe/services/certUpload.service';
import { NgIf } from '@angular/common';

import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';

import { FileUploadModule, FileUploadValidators } from '@iplab/ngx-file-upload';

// Material
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';

import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { ArcaService } from '../services/arca.service';


//todo incorportar ngx-translate para que se pueda traducir el modulo de upload. leer traduccion.md

@Component({
  selector: 'app-cert-upload',
  imports: [
    RouterLink,
    FileUploadModule,
    
    // Material
    MatCardModule, 
    FormsModule, 
    MatFormFieldModule, 
    ReactiveFormsModule

  ],
  templateUrl: './certUpload.component.html',
  styleUrl: './certUpload.component.scss' 

})
export class CertUploadComponent {

  certFile: File | null = null;
  keyFile: File | null = null;
  expirationDate: string | null = null;

  uploadProgress = 0;
  downloadURL: string | null = null;
  isUploading = false;

  datoGroup!: FormGroup

  cuentaDatos: any


  // private filesCRT = new FormControl<File[]>([], FileUploadValidators.filesLimit(2));

  // public datoGroup = new FormGroup({
  //     files: this.filesCRT
  // });

  constructor(
    private _firebaseStorage: FirebaseStorageService,
    private _formBuilder: FormBuilder,
    private _usuarioService: DipsUsuarioService,
    private _arcaService: ArcaService
  ) {

    // Datos de cuenta
    this._usuarioService.cuenta$.subscribe((cuenta) => {
      this.cuentaDatos = cuenta
    })

    this.inicializaForm()
    this.construyeForm()

    //! esta aca solo por prueba

    const pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`

    // this.afipService.getTicketAcceso(pathCertificado).subscribe({
    //   next: (ta) => {
    //     console.log('Token:', ta.token);
    //     console.log('Sign:', ta.sign);
    //   },
    //   error: (err) => {
    //     console.error('Error obteniendo TA:', err);
    //   }
    // });
  }


  inicializaForm(){
    this.datoGroup = new FormGroup({
        filesCRT: new FormControl<File[]>([], FileUploadValidators.filesLimit(1)),
        filesKEY: new FormControl<File[]>([], FileUploadValidators.filesLimit(1))

    });
  }

  construyeForm(){

      if (this.datoGroup){
        this.datoGroup.reset();
      }

      this.datoGroup = this._formBuilder.group({
        filesCRT: [],
        filesKEY: []
      })

  }

  // onFilesSelected(files: FileList | File[]) {
  //   if (files.length === 0) return;

  //   const file = files[0];
  //   const filePath = `uploads/${file.name}`;

  //   this.isUploading = true;

  //   this._firebaseStorage.uploadFile(filePath, file).subscribe({
  //     next: (url) => {
  //       this.downloadURL = url;
  //       this.isUploading = false;
  //       console.log('Archivo subido con éxito:', url);
  //     },
  //     error: (err) => {
  //       this.isUploading = false;
  //       console.error('Error al subir archivo:', err);
  //       alert('Hubo un error al subir el archivo.');
  //     }
  //   });
  // }


  onFileKEY() {
    const info = this.datoGroup.controls['filesCRT'].value
    this.certFile = info[0];
    let file = info[0]

    const filePath = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/arca.crt`;

    this.isUploading = true;

    this._firebaseStorage.uploadFile(filePath, file).subscribe({
      next: (url) => {
        this.downloadURL = url;
        this.isUploading = false;
        console.log('Archivo subido con éxito:', url);
      },
      error: (err) => {
        this.isUploading = false;
        console.error('Error al subir archivo:', err);
        alert('Hubo un error al subir el archivo.');
      }
    });
  }

  onFileCRT() {
    const info = this.datoGroup.controls['filesCRT'].value
    this.certFile = info[0];
    let file = info[0]

    const filePath = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/arca.crt`;

    this.isUploading = true;

    this._firebaseStorage.uploadFile(filePath, file).subscribe({
      next: (url) => {
        this.downloadURL = url;
        this.isUploading = false;
        console.log('Archivo subido con éxito:', url);
      },
      error: (err) => {
        this.isUploading = false;
        console.error('Error al subir archivo:', err);
        alert('Hubo un error al subir el archivo.');
      }
    });
  }


  onFileChange() {

    const info = this.datoGroup.controls['filesCRT'].value
    
      // if (type == 'cert') {
        this.certFile = info[0];
      // } else {
      //   this.keyFile = info[0];
      // }

  console.log("this.certFile", this.certFile)
  // console.log("this.keyFile", this.keyFile)

    this.uploadFiles() //!provisorio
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


  extractExpirationDate(binCert: string): string {
    const cert = forge.pki.certificateFromPem(binCert);
    return cert.validity.notAfter.toISOString().split('T')[0]; // YYYY-MM-DD
  }

  async uploadFiles() {

//    if (!this.certFile || !this.keyFile) {
    if (!this.certFile) {  //! alterado para prueba
      alert('Por favor, selecciona ambos archivos (.crt y .key)');
      return;
    }

    try {
      const certBIN = await this.convertToBIN(this.certFile);

      this.expirationDate = this.extractExpirationDate(certBIN);  //? Fecha Expiracion
      console.log("this.expirationDate", this.expirationDate)


      // Convertir PEM a Blob para subir
      //const certBlob = new Blob([certPEM], { type: 'application/x-pem-file' });
      //const keyBlob = new Blob([keyPEM], { type: 'application/x-pem-file' });

      //c//onst certFile = new File([certBlob], 'cert.pem');
      //const keyFile = new File([keyBlob], 'key.pem');

      // Subir a Firebase Storage
      //await this._firebaseStorage.uploadFile('certificates/cert.pem', certFile).toPromise();
//      await this._firebaseStorage.uploadFile('certificates/key.pem', keyFile).toPromise();

      alert('Archivos .pem subidos correctamente a Firebase Storage.');
    } catch (error) {
      console.error('Error al procesar o subir los archivos:', error);
      alert('Hubo un error al procesar los archivos.');
    }
  }

  

}