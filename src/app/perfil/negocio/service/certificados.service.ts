import { Injectable } from '@angular/core';
import * as forge from 'node-forge';
import { Storage, ref, uploadString, getDownloadURL } from '@angular/fire/storage';
import { catchError, from, map, Observable, throwError } from 'rxjs';


// export interface CertificateData {
//   privateKey: string;
//   csr: string;
//   filenames: {
//     key: string;
//     csr: string;
//   };
// }

@Injectable({
  providedIn: 'root'
})
export class CertificadosService {

  constructor(
    private _storage: Storage
  ) {}

  /**
   * Genera ambos archivos: clave privada y CSR
   */
  async generaCertificados(
    empresa: string,
    certificado: string,
    cuit: string,
    folderPath?: string
      ) {

      try {

        console.log('Generando archivos de certificado...');

        // Generar KEY
        const privateKey = this._generaKEY();

        // Generar CSR
        const csr = this._generaCSR(privateKey, empresa, certificado, cuit);
        
        // salva archivo KEY
        // const archivokey = `${folderPath}/gessi.key`;
        // await this._salvaKEY(privateKey, archivokey)

        // Generar nombres de archivos
        const csrFilename = `gessi.csr`;

        this._downloadCSR(csr, csrFilename);
        
        return privateKey

      } catch (error: any) {
        throw new Error(`Error al generar certificados: ${error.message}`);
      }
  }

  async salvaKEY(
        datoKey: string,
        folderPath: string = 'certificados'
      ) {

    try {

      // Crear referencias a los archivos en Firebase Storage
      const keyRef = ref(this._storage, `${folderPath}`);
      
      // Subir clave privada
      await uploadString(keyRef, datoKey, 'raw');
      
      return

    } catch (error: any) {
      throw new Error(`Error al subir archivos a Firebase: ${error.message}`);
    }
  }
  /**
   * Genera una clave privada RSA de 2048 bits (formato tradicional)
   * Equivalente a: openssl genrsa -traditional -out [filename] 2048
   */
  private _generaKEY(): string {
    try {
      console.log('Generando clave privada...');
      // Generar par de claves RSA de 2048 bits
      const keys = forge.pki.rsa.generateKeyPair(2048);
      
      // Convertir a formato PEM tradicional (PKCS#1)
      // -----BEGIN RSA PRIVATE KEY-----
      const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);      
    
      return privateKeyPem;

    } catch (error: any) {
      throw new Error(`Error al generar clave privada: ${error.message}`);
    }
  }

  /**
   * Genera un Certificate Signing Request (CSR)
   * Equivalente a: openssl req -new -key [keyfile] -subj "/C=AR/O=[empresa]/CN=[cert]/serialNumber=CUIT [cuit]" -out [csrfile]
   */
  private _generaCSR(
        privateKeyPem: string,
        empresa: string,
        certificado: string,
        cuit: string
      ): string {

    try {
      // Parsear la clave privada
      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
      
      // Obtener la clave pública
      const publicKey = forge.pki.setRsaPublicKey(privateKey.n, privateKey.e);
      
      // Crear CSR
      const csr = forge.pki.createCertificationRequest();
      
      // Establecer el subject
      const subject = [
        { name: 'countryName', value: 'AR' },
        { name: 'organizationName', value: empresa },
        { name: 'commonName', value: certificado },
        { name: 'serialNumber', value: `CUIT ${cuit}` }
      ];
      
      csr.setSubject(subject);
      
      // Asignar la clave pública
      csr.publicKey = publicKey;
      
      // Firmar la CSR con la clave privada (SHA-256)
      csr.sign(privateKey, forge.md.sha256.create());
      
      // Convertir a formato PEM
      const csrPem = forge.pki.certificationRequestToPem(csr);
      
      return csrPem;
    } catch (error: any) {
      throw new Error(`Error al generar CSR: ${error.message}`);
    }
  }



  private _downloadCSR(csrContent: string, filename: string): void {
    const blob = new Blob([csrContent], { type: 'application/pkcs10' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }


}