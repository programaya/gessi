import { Injectable } from '@angular/core';
import { Storage, ref, uploadString, getDownloadURL } from '@angular/fire/storage';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import * as forge from 'node-forge';
import { Observable, from } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CertificadosService {
  
  constructor(private _storage: Storage) { }

  // Generar ambos archivos y subir a Firebase Storage
  generateAndUploadCertificate(
        subjectData: {
          country: string;
          organization: string;
          commonName: string;
          serialNumber: string;
        },
        folderPath: string = 'certificados'
    ): Observable<{
      privateKeyUrl: string;
      csrUrl: string;
      privateKey: string;
      csr: string;
    }> {
      return from(this._generateAndUpload(subjectData, folderPath));
  }

  private async _generateAndUpload(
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
        const privateKey = this._generatePrivateKey();
        console.log("paso 1", privateKey)
        
        // Paso 2: Generar CSR (openssl req -new -key MiClavePrivada.key -subj ... -out MiPedidoCSR.csr)
        const csr = this._generateCSRFromPrivateKey(privateKey, subjectData);
        console.log("paso 2", csr)
        
        // Paso 3: Subir archivos a Firebase Storage
        const privateKeyRef = ref(this._storage, `${folderPath}/arca.key`);
        const csrRef = ref(this._storage, `${folderPath}/arca.csr`);
        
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
  private _generatePrivateKey(): string {
    try {
      // Generar par de claves RSA de 2048 bits
      const keys = forge.pki.rsa.generateKeyPair(2048);
            
      // Convertir a formato PEM
      const privateKeyPem = forge.pki.privateKeyToPem(keys.privateKey);
      
      console.log("privateKeyPem", privateKeyPem)

      return privateKeyPem;

    } catch (error) {
      throw new Error(`Error generando clave privada: ${error}`);
    }
  }

  // Emula: openssl req -new -key MiClavePrivada.key -subj ... -out MiPedidoCSR.csr
  private _generateCSR(
      privateKeyPem: string,
      subjectData: {
        country: string;
        organization: string;
        commonName: string;
        serialNumber: string;
      }
    ): string {
      try {

        console.log("privateKeyPem", privateKeyPem)
        
        // Cargar la clave privada de Pem
        const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
        console.log("privateKey", privateKey)
        
        // Crear Certification Request
        const csr = forge.pki.createCertificationRequest();
        console.log("csr", csr)
        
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

        console.log("subjectAttrs", subjectAttrs)
        
        // Establecer el subject
        csr.setSubject(subjectAttrs);

        console.log("csr 1", csr)
        
        // Firmar el CSR con la clave privada usando SHA-256
        csr.sign(privateKey, forge.md.sha256.create());
        console.log("csr 2", csr)
        
        // Convertir a formato PEM
        const csrPem = forge.pki.certificationRequestToPem(csr);
        console.log("csrPem", csrPem)
        
        return csrPem;
        
      } catch (error) {
        throw new Error(`Error generando CSR: ${error}`);
      }
  }

  /**
   * Genera una CSR usando una clave privada existente
   * @param privateKeyPem - Clave privada en formato PEM
   * @param subjectInfo - Información del subject
   */
  private _generateCSRFromPrivateKey(
    privateKeyPem: string,
    subjectInfo: {
      country: string;
      organization: string;
      commonName: string;
      serialNumber: string;
    }
  ): string {
    try {
      // Parsear la clave privada
      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
      console.log("csr 1", privateKey )
      
      // Obtener la clave pública desde la privada
      const publicKey = forge.pki.setRsaPublicKey(privateKey.n, privateKey.e);
      console.log("csr 2", publicKey )
      
      // Crear CSR
      const csr = forge.pki.createCertificationRequest();
      console.log("csr 3", csr )
      
      // Establecer el subject con los campos especificados
      const subject: forge.pki.CertificateField[] = [];
      console.log("subjectInfo", subjectInfo )
      
      if (subjectInfo.country) {
        subject.push({ name: 'countryName', value: subjectInfo.country });
      }
      
      if (subjectInfo.organization) {
        subject.push({ name: 'organizationName', value: subjectInfo.organization });
      }
      
      if (subjectInfo.commonName) {
        subject.push({ name: 'commonName', value: subjectInfo.commonName });
      }
      
      if (subjectInfo.serialNumber) {
        subject.push({ name: 'serialNumber', value: subjectInfo.serialNumber });
      }
      
      console.log("csr 4", subject )
      csr.setSubject(subject);

      console.log("csr 5", csr )
      
      // Asignar la clave pública
      csr.publicKey = publicKey;

      console.log("csr 6", csr )
      
      // Firmar la CSR con la clave privada usando SHA-256
      csr.sign(privateKey, forge.md.sha256.create());
      console.log("csr 7", csr )
      
      // Convertir a formato PEM
      const csrPem = forge.pki.certificationRequestToPem(csr);
      console.log("csrPem", csrPem )
      
      return csrPem;

    } catch (error: any) {
      throw new Error(`Error al generar CSR: ${error.message}`);
    }
  }

  /**
   * Parsea un string de subject en formato OpenSSL
   * @param subjectString - Ej: "/C=AR/O=subj_o/CN=subj_cn/serialNumber=CUIT subj_cuit"
   */
  parseOpenSSLSubject(subjectString: string): {
    country?: string;
    organization?: string;
    commonName?: string;
    serialNumber?: string;
  } {
    const result: any = {};
    const parts = subjectString.split('/').filter(part => part.length > 0);
    
    parts.forEach(part => {
      const [key, value] = part.split('=');
      switch (key.toUpperCase()) {
        case 'C':
          result.country = value;
          break;
        case 'O':
          result.organization = value;
          break;
        case 'CN':
          result.commonName = value;
          break;
        case 'SERIALNUMBER':
          result.serialNumber = value;
          break;
      }
    });
    
    return result;
  }

}





