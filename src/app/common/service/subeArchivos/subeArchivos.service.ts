import { Injectable } from '@angular/core';
import { Storage,
         ref, 
         uploadBytes, 
         getDownloadURL } from '@angular/fire/storage';


@Injectable({
  providedIn: 'root'
})
export class SubeArchivosService {

  constructor(
    private _storage: Storage
  ) { }

  // Subir archivo a Firebase Storage
  async subirCertificado(file: File, fileName: string) {

    const storageRef = ref(this._storage, fileName);
    const snapshot = await uploadBytes(storageRef, file);

  }

  // Subir imagen (a Firebase Storage)
  async subirImagen(file: File, fileName: string): Promise<string> {

    const storageRef = ref(this._storage, fileName);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }
  // async uploadImage(userId: string, file: File, folder: string = 'images'): Promise<string> {
  //   const storageRef = ref(this._storage, `${folder}/${userId}_${file.name}`);
  //   const snapshot = await uploadBytes(storageRef, file);
  //   return await getDownloadURL(snapshot.ref);
  // }  

}


// afip-cms.ts

// import fs from 'fs';
// import path from 'path';
// import forge from 'node-forge';
// import axios from 'axios';
// import { create } from 'xmlbuilder2';

// // Rutas a los archivos
// const certPath = path.join(__dirname, 'certificados', 'cert.crt');
// const keyPath = path.join(__dirname, 'certificados', 'private.key');

// // Leer certificado y clave privada
// const certPem = fs.readFileSync(certPath, 'utf8');
// const keyPem = fs.readFileSync(keyPath, 'utf8');

// // Datos del contribuyente
// const CUIT = '20111111112'; // Reemplazar por tu CUIT
// const CLAVE_FISCAL = 'miClaveFiscal123'; // Reemplazar por tu Clave Fiscal
// const SERVICE = 'wsfev1'; // Servicio que querés usar

// // Función para generar CMS
// function generateCMS(service: string, key: string, cert: string): string {
//   const p7 = forge.pkcs7.createSignedData();
//   p7.content = forge.util.createBuffer(`<KEY>${service}</KEY>`, 'utf8');

//   p7.signers.push({
//     key: forge.pki.privateKeyFromPem(key),
//     certificate: forge.pki.certificateFromPem(cert),
//     digestAlgorithm: forge.pki.oids.sha256,
//     authenticatedAttributes: [
//       {
//         type: forge.pki.oids.contentType,
//         value: forge.pki.oids.data,
//       },
//       {
//         type: forge.pki.oids.messageDigest,
//       },
//     ],
//   });

//   p7.sign();

//   const bytes = p7.toAsn1().toDer().getBytes();
//   return Buffer.from(bytes, 'binary').toString('base64');
// }

// // Generar CMS
// const cms = generateCMS(SERVICE, keyPem, certPem);

// // Crear XML de autenticación
// function buildAuthXML(cuit: string, cms: string, sign: string): string {
//   const root = create({ version: '1.0', encoding: 'UTF-8' })
//     .ele('loginTicketRequest', { version: '1.0' })
//       .ele('header')
//         .ele('uniqueId', Math.floor(Date.now() / 1000))
//         .up()
//         .ele('generationTime', new Date().toISOString())
//         .up()
//         .ele('expirationTime', new Date(Date.now() + 60 * 60 * 1000).toISOString())
//         .up()
//       .up()
//       .ele('service', SERVICE)
//     .up()
//     .end({ prettyPrint: true });

//   return root;
// }

// // Ejemplo de uso
// const authXML = buildAuthXML(CUIT, cms, cms); // En algunos casos, sign == cms

// // Guardar XML generado
// fs.writeFileSync('auth.xml', authXML);

// console.log('CMS generado:', cms);
// console.log('XML de autenticación guardado como auth.xml');