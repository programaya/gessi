import { Injectable, signal, computed } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class DocumentoConfigService {

    // es Ticket
    private _esTicket = new BehaviorSubject<boolean>(false);
    public esTicket$ = this._esTicket.asObservable();

    // Tamaño Papel
    private _tamanoPapel = new BehaviorSubject<any>(null)
    public tamanoPapel$ = this._tamanoPapel.asObservable();

    // Tamaño Papel Numero
    private _tamanoPapelNum = new BehaviorSubject<any>(null)
    public tamanoPapelNum$ = this._tamanoPapelNum.asObservable();

    constructor() { }

    setEsTicket(esTicket: boolean): void {
        this._esTicket.next(esTicket);
    }

    setTamanoPapel(tamanoPapel: String): void {
        this._tamanoPapel.next(tamanoPapel);
    }

    setTamanoPapelNum(tamanoPapel: number): void {
        this._tamanoPapelNum.next(tamanoPapel);
    }

    get esTicket(): boolean {
        return this._esTicket.getValue();
    }

    get tamanoPapel(): any {
        return this._tamanoPapel.getValue();
    }

    get tamanoPapelNum(): any {
        return this._tamanoPapelNum.getValue();
    }

}