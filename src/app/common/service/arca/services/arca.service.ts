// arca.service.ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import {
  ArcaCredentials,
  ArcaResponse,
  FacturaElectronica,
  // SolicitudConsultaPadronA13,
  // DatosFiscales
} from '@cf/factura/models/factura.model';

import { Observable } from 'rxjs';
import { environment } from '@base/src/environments/environment';
import { isPlatformBrowser } from '@angular/common';

// Interfaz local
interface ArcaRequest {
  credentials: ArcaCredentials;
  demo?: boolean;
  factura: FacturaElectronica;
}

@Injectable({
  providedIn: 'root',
})
export class ArcaService {
  private _demo: boolean = false;
  private _platformId = inject(PLATFORM_ID);
  private _functionUrl: string = '';


  constructor(private _http: HttpClient) {
    this._demo = !environment.production;

    if (this._demo && isPlatformBrowser(this._platformId)) {
      console.log('🔧 Modo demo: usando emulador local');
    }

    this._functionUrl = this._demo
      ? 'http://localhost:5001/gessi-dips/us-central1'
      : 'https://us-central1-gessi-dips.cloudfunctions.net';

  }

  enviarFactura(
    credenciales: ArcaCredentials,
    factura: FacturaElectronica
  ): Observable<ArcaResponse> {
    const functionUrl = this._demo
      ? 'http://localhost:5001/gessi-dips/us-central1/emiteFactura'
      : 'https://us-central1-gessi-dips.cloudfunctions.net/emiteFactura';

    const demo = this._demo; //! este demo cambiara mas adelante

    const body = { credenciales, factura, demo };

    return this._http.post<ArcaResponse>(functionUrl, body);
  }

  /**
 * Obtiene datos fiscales de un contribuyente desde AFIP usando WSCDCP13.
 * @param credenciales Credenciales de AFIP (certUrl, keyUrl, cuit, etc.).
 * @param solicitud Objeto con tipoDocumento y nroDocumento.
 * @returns Observable que emite un objeto con 'success' y 'datosFiscales' o 'error'.
 */
  // obtenerDatosFiscales(
  //   credenciales: ArcaCredentials,
  //   solicitud: SolicitudConsultaPadronA13
  // ): Observable<{ success: boolean, datosFiscales?: DatosFiscales, error?: string, details?: string }> {

  //   const functionUrl = this._demo
  //     ? 'http://localhost:5001/gessi-dips/us-central1/obtieneDatosFiscales'
  //     : 'https://us-central1-gessi-dips.cloudfunctions.net/obtieneDatosFiscales';

  //   const demo = this._demo; // Puedes cambiar la lógica de demo aquí si es necesario

  //   const body = { credenciales, solicitud, demo };

  //   return this._http.post<{
  //     success: boolean,
  //     datosFiscales?: DatosFiscales,
  //     error?: string,
  //     details?: string
  //   }>(functionUrl, body);
  // }
}