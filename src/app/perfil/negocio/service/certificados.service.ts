import { Injectable } from '@angular/core';
import { Storage, ref, uploadString, getDownloadURL } from '@angular/fire/storage';
import * as forge from 'node-forge';
import { Observable, from } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CertificadosService {
  
  constructor(private storage: Storage) {}

  // Generar ambos archivos y subir a Firebase Storage
  generateAndUploadCertificate(
    subjectData: {
      country: string;
      organization: string;
      commonName: string;
      serialNumber: string;
    },
    folderPath: string = 'certificates'
  ): Observable<{
    privateKeyUrl: string;
    csrUrl: string;
    privateKey: string;
    csr: string;
  }> {
    return from(this.generateAndUpload(subjectData, folderPath));
  }

  private async generateAndUpload(
    subjectData: {
      country: string;
      organization: string;
      commonName: string;
      serialNumber: string;
    },
    folderPath: string
  ): Promise<{
    privateKeyUrl: string;
    csrUrl: string;
    privateKey: string;
    csr: string;
  }> {
    try {
      // Paso 1: Generar clave privada (openssl genrsa -out MiClavePrivada.key 2048)
      const privateKey = this.generatePrivateKey();
      
      // Paso 2: Generar CSR (openssl req -new -key MiClavePrivada.key -subj ... -out MiPedidoCSR.csr)
      const csr = this.generateCSR(privateKey, subjectData);
      
      // Paso 3: Subir archivos a Firebase Storage
      const timestamp = new Date().getTime();
      const privateKeyFileName = `MiClavePrivada_${timestamp}.key`;
      const csrFileName = `MiPedidoCSR_${timestamp}.csr`;
      
      const privateKeyRef = ref(this.storage, `${folderPath}/${privateKeyFileName}`);
      const csrRef = ref(this.storage, `${folderPath}/${csrFileName}`);
      
      // Subir clave privada
      await uploadString(privateKeyRef, privateKey, 'raw');
      const privateKeyUrl = await getDownloadURL(privateKeyRef);
      
      // Subir CSR
      await uploadString(csrRef, csr, 'raw');
      const csrUrl = await getDownloadURL(csrRef);
      
      return {
        privateKeyUrl,
        csrUrl,
        privateKey,
        csr
      };
      
    } catch (error) {
      throw new Error(`Error en el proceso: ${error}`);
    }
  }

  // Emula: openssl genrsa -out MiClavePrivada.key 2048
  private generatePrivateKey(): string {
    try {
      // Generar par de claves RSA de 2048 bits
      const keys = forge.pki.rsa.generateKeyPair(2048);
      
      // Convertir a formato PEM
      const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);
      
      return privateKeyPem;
    } catch (error) {
      throw new Error(`Error generando clave privada: ${error}`);
    }
  }

  // Emula: openssl req -new -key MiClavePrivada.key -subj ... -out MiPedidoCSR.csr
  private generateCSR(
    privateKeyPem: string,
    subjectData: {
      country: string;
      organization: string;
      commonName: string;
      serialNumber: string;
    }
  ): string {
    try {
      // Cargar la clave privada
      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
      
      // Crear Certification Request
      const csr = forge.pki.createCertificationRequest();
      
      // Configurar el subject
      const subjectAttrs = [];
      
      if (subjectData.country) {
        subjectAttrs.push({
          name: 'countryName',
          value: subjectData.country
        });
      }
      
      if (subjectData.organization) {
        subjectAttrs.push({
          name: 'organizationName',
          value: subjectData.organization
        });
      }
      
      if (subjectData.commonName) {
        subjectAttrs.push({
          name: 'commonName',
          value: subjectData.commonName
        });
      }
      
      if (subjectData.serialNumber) {
        subjectAttrs.push({
          name: 'serialNumber',
          value: subjectData.serialNumber
        });
      }
      
      // Establecer el subject
      csr.setSubject(subjectAttrs);
      
      // Firmar el CSR con la clave privada usando SHA-256
      csr.sign(privateKey, forge.md.sha256.create());
      
      // Convertir a formato PEM
      const csrPem = forge.pki.certificationRequestToPem(csr);
      
      return csrPem;
      
    } catch (error) {
      throw new Error(`Error generando CSR: ${error}`);
    }
  }

  // Método para subir archivos individualmente si ya los tienes
  uploadExistingFiles(
    privateKeyContent: string,
    csrContent: string,
    folderPath: string = 'certificates'
  ): Observable<{
    privateKeyUrl: string;
    csrUrl: string;
  }> {
    return from(this.uploadFiles(privateKeyContent, csrContent, folderPath));
  }

  private async uploadFiles(
    privateKeyContent: string,
    csrContent: string,
    folderPath: string
  ): Promise<{
    privateKeyUrl: string;
    csrUrl: string;
  }> {
    const timestamp = new Date().getTime();
    const privateKeyRef = ref(this.storage, `${folderPath}/MiClavePrivada_${timestamp}.key`);
    const csrRef = ref(this.storage, `${folderPath}/MiPedidoCSR_${timestamp}.csr`);
    
    // Subir clave privada
    await uploadString(privateKeyRef, privateKeyContent, 'raw');
    const privateKeyUrl = await getDownloadURL(privateKeyRef);
    
    // Subir CSR
    await uploadString(csrRef, csrContent, 'raw');
    const csrUrl = await getDownloadURL(csrRef);
    
    return { privateKeyUrl, csrUrl };
  }
}