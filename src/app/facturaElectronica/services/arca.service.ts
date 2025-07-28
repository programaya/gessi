import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ArcaCredentials,
         ArcaResponse,
         FacturaElectronica 
            } from '@cf/arca-client' 
import { Observable } from 'rxjs';
import { environment } from '@base/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ArcaService {

  private _cloudFunctionUrl: string;
  private _demo: boolean = false;


  constructor(
    private _http: HttpClient) {

        // enviroment de prueba o produccion
        if (environment.production) {
          this._cloudFunctionUrl = 'https://us-central1-gessi-dips.cloudfunctions.net'
          this._demo = false;

        } else {
          this._cloudFunctionUrl = 'http://localhost:5001/gessi-dips/us-central1'
          this._demo = true;
        } 
  }

  enviarFactura(credentials: ArcaCredentials, factura: FacturaElectronica): Observable<ArcaResponse> {
    const arcaCF = `${this._cloudFunctionUrl}/facturacionArca`
    const demo  = this._demo
    const body = { credentials, demo, factura };

    console.log("arcaCF", arcaCF)
    console.log("body", body)


    return this._http.post<ArcaResponse>(arcaCF, body);
  }
}