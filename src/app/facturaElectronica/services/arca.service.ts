// arca.service.ts
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { ArcaCredentials, 
         ArcaResponse, 
         FacturaElectronica } from '@cf/arca/modelos';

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
  
    const body = { credenciales, factura, demo};
  
    return this._http.post<ArcaResponse>(functionUrl, body);
  }

  // enviarFactura(
  //   credentials: ArcaCredentials,
  //   factura: FacturaElectronica
  // ): Observable<ArcaResponse> {
  //   const body: ArcaRequest = { credentials, demo: this._demo, factura };

  //   return this._http.post<ArcaResponse>(`${this._functionUrl}/facturacionArca`, body);
  // }
}