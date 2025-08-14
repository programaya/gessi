import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CloudFunctionsService {

  private readonly _functionsUrl = 'https://us-central1-gessi-dips.cloudfunctions.net'

  constructor(private _http: HttpClient) {}

  callHelloWorld() {
    return this._http.get(`${this._functionsUrl}/helloWorld`);
  }
}
