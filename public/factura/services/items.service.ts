import { Injectable } from '@angular/core';

// RXJS
import { BehaviorSubject, Subject, Observable } from 'rxjs';

// modelo
import { Totales, factItems } from './factura.model';

@Injectable({
  providedIn: 'root'
})
export class FactItemsService {

  //Cambios de vista
  onLeftSidenavViewChanged: Subject<any>;
  onRightSidenavViewChanged: Subject<any>;

  // Items de factura
  private items: factItems[] = [];
  private items$: Subject<factItems[]> = new Subject<factItems[]>(); // sujeto a observar

  private lineaItem: BehaviorSubject<number> = new BehaviorSubject<number>(0);    // flag que indica cuando se esta editando
  private seleccionCodigo: BehaviorSubject<any> = new BehaviorSubject<any>("");    

  public parametros: any; // parametros globales

  public itemEdicion: any;

  // Valores Totales
  public totales: Totales = new Totales();

  constructor() {

    // default
    this.onLeftSidenavViewChanged = new Subject();
    this.onRightSidenavViewChanged = new Subject();
    
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Edicion de Items de la factura
  // -----------------------------------------------------------------------------------------------------

  /**
   * agregaItem
   * @param item 
   * @param cantidad 
   * @param unitario 
   * agrega un nuevo item al listado de Items
   */
  agregaItem(item: factItems, cantidad: number, unitario: number) {

    item.cantidad = (cantidad)? cantidad: 1;  // si no se informa la cantidad se asume 1

    if (unitario) {     // si se informa un precio se cambia por el de la base
      item.unitario = unitario;
    }

    console.log(item)
    
    item.importe = item.cantidad * item.unitario; // importe total

    // Salvar
    const longitud = this.items.push(item); // datos del item
    this.items$.next(this.items);
    this.sumaTotal();

  }

  /**
   * modificaItem
   * @param posicion 
   * @param cantidad 
   * @param unitario 
   * @param edita 
   * 
   * modifica los datos de un Item existente.
   * trabaja tanto en ingresar como en editar
   * en el caso de ingresar agrega en la cantidad y en editar modifica
   * la cantidad
   */
  modificaItem(posicion: number, cantidad: number = 1, unitario?: number, edita?: boolean) {

    cantidad = (cantidad)? cantidad: 1;  // si no se informa la cantidad se asume 1
    if (edita){
      this.items[posicion].cantidad = cantidad;      

    } else {
      this.items[posicion].cantidad += cantidad;
    }

    if (unitario) {     // si se informa un precio se cambia por el de la base
      this.items[posicion].unitario = unitario;
    }

    this.items[posicion].importe = this.items[posicion].cantidad * this.items[posicion].unitario
    
    this.items$.next(this.items);
    this.sumaTotal();

  }

  /**
   * borraItem
   * @param posicion 
   * elimina un item del listado
   */
  borraItem(posicion){
    this.items.splice(posicion - 1, 1);
    this.items$.next(this.items);
    this.sumaTotal();

  }


  // -----------------------------------------------------------------------------------------------------
  // @ manejo de Items de la factura
  // -----------------------------------------------------------------------------------------------------

  /**
   * traeItems
   * 
   * observable de modificaciones del array de Items
   */
  traeItems(): Observable<factItems[]> {
    return this.items$.asObservable();
  }

  /**
   * traeItem
   * @param posicion 
   * trae los datos de un solo renglon de Item
   */
  traeItem(posicion) {
    return this.items[posicion - 1]
  }

  /**
   * buscaItem
   * @param codigo 
   * localiza un Item del listado que posea el codigo SKU o el de Barras
   * y devuelve su ubicacion
   */
  buscaItem(codigo: string){

    return  this.items.findIndex( item => item.codSKU.toLowerCase() === codigo || item.barra.toLowerCase() === codigo);
  }

  /**
   * resetItems
   * borrar el contenido de un listado
   */
  resetItems(){
    this.items = [];
  }

  // -----------------------------------------------------------------------------------------------------
  // @ manejo Flag Edicion
  // -----------------------------------------------------------------------------------------------------

  /**
   * getEditaItem
   * devuelve la posicion de la linea que se ha seleccionado
   * para editar
   */
  getEditaItem(): Observable<number> {
    return this.lineaItem.asObservable();
  }

  /**
   * setEditaItem
   * @param nuevoValor 
   * @param item 
   * Fija la posicion de la linea que se va a editar
   * tambien en vuelca en itemEdicion los datos del
   * item que se va a editar
   */
  setEditaItem(nuevoValor, item?) {

    this.itemEdicion = item? item: '';
    this.lineaItem.next(nuevoValor);
  }

  // -----------------------------------------------------------------------------------------------------
  // @ manejo seleccion Precio
  // -----------------------------------------------------------------------------------------------------

  /**
   * getSeleccionPrecio
   * devuelve la posicion de la linea que se ha seleccionado
   * para editar
   */
  getSeleccionPrecio(): Observable<any> {
    return this.seleccionCodigo.asObservable();
  }

  /**
   * setSeleccionPrecio
   * @param item 
   * Fija la posicion de la linea que se va a editar
   * tambien en vuelca en itemEdicion los datos del
   * item que se va a editar
   */
  setSeleccionPrecio(item) {

    this.seleccionCodigo.next(item);
  }

  // -----------------------------------------------------------------------------------------------------
  // @ calculo de totales
  // -----------------------------------------------------------------------------------------------------


  sumaTotal() {

    // inicializa
    this.totales = new Totales();

    // calcula Totales
    this.items.forEach( item => {
      this.totales.total += item.importe
    })
  }


  // -----------------------------------------------------------------------------------------------------
  // @ PANELES
  // -----------------------------------------------------------------------------------------------------

  panelIzquierdo(vista): void {

   
    this.onLeftSidenavViewChanged.next(vista);
  }

  panelDerecho(vista): void {
    
    this.onRightSidenavViewChanged.next(vista);
  }


}
