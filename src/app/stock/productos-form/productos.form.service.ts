// productos.form.service.ts
import { Injectable } from '@angular/core';
//import { BehaviorSubject, combineLatest, map, Observable, startWith } from 'rxjs';
import { BehaviorSubject, combineLatest, map, Observable, startWith, Subscription } from 'rxjs';
import { Producto, Productos } from '@dbTabla/producto.model';
import { FormGroup } from '@angular/forms';
import { DatosTipoProducto, PlantillaTipo } from '../share/tipo/tipo-stock.modelo'; // Asegúrate que la ruta sea correcta
import { TipoService } from '../share/tipo/tipo-stock.service';

@Injectable({
  providedIn: 'root'
})
export class ProductosFormService {

  // Estado del producto completo
  private _productoSource = new BehaviorSubject<Producto>(this.crearVacio());
  producto$ = this._productoSource.asObservable();

  // Estado original del producto (para comparar cambios)
  private _productoOriginalSource = new BehaviorSubject<Producto>(this.crearVacio());
  productoOriginal$ = this._productoOriginalSource.asObservable();

  // Nuevo: Estado de la plantilla del tipo actual
  private _plantillaTipoSource = new BehaviorSubject<PlantillaTipo | null>(null);
  plantillaTipo$ = this._plantillaTipoSource.asObservable(); // <-- Nuevo observable

  // Observable para saber si ha habido cambios
  hayCambios$ = combineLatest([this.producto$, this.productoOriginal$]).pipe(
    map(([actual, original]) => this._productosSonDiferentes(actual, original))
  );

  // BehaviorSubject para el estado de validez de los formularios hijos
  private _validacionFormsSource = new BehaviorSubject<Record<string, boolean>>({});
  private _validacionForms$ = this._validacionFormsSource.asObservable();

  // Observable que combina si hay cambios Y si todos los formularios hijos son válidos
  botonGuardarHabilitado$: Observable<boolean> = combineLatest([
        this.hayCambios$,
        this._validacionForms$
        .pipe(
          map(validaciones => Object.values(validaciones).every(v => v)) // Verifica que todos sean true
        )])
        .pipe(
          map(([hayCambios, todosValidos]) => hayCambios && todosValidos)
        );

  constructor(
        private _tipoService: TipoService) 
    {}

  // Método para cargar el producto original
  setProductoOriginal(producto: Producto): void {
    console.log('[Servicio] Cargando producto original:', producto);
    this._productoOriginalSource.next({ ...producto });
    this._productoSource.next({ ...producto });
  }

  // Actualiza un solo flag dentro del campo 'datos'
  actualizarDatoFlag(flagName: keyof DatosTipoProducto, value: boolean): void {
    const currentProducto = this._productoSource.getValue();
    const datosObj = this._tipoService.getTipoObj(currentProducto.datos || 0);
    datosObj[flagName] = value;
    const newDatosNumber = this._tipoService.getDatosNumero(datosObj);
    this.actualizarCampo('datos', newDatosNumber);
  }

  // Método para actualizar el producto actual
  setProducto(producto: Producto): void {
    this._productoSource.next({ ...producto });
  }

  // Nuevo: Método para actualizar la plantilla del tipo actual
  setPlantillaTipo(plantilla: PlantillaTipo | null): void {
//    console.log('[Servicio] Actualizando plantilla tipo:', plantilla);
    this._plantillaTipoSource.next(plantilla);
  }

  getProducto(): Producto {
    return this._productoSource.getValue();
  }

  getPlantillaTipo(): PlantillaTipo | null { // <-- Nuevo getter
    return this._plantillaTipoSource.getValue();
  }

  // Al actualizar cualquier campo:
  actualizarCampo<K extends keyof Producto>(
            campo: K,
            valor: Producto[K]
          ): void {

    const actual = this._productoSource.getValue();
    this._productoSource.next({ ...actual, [campo]: valor });
  }

  // Al actualizar varios campos a la vez
  actualizarProductoCompleto(datos: Partial<Producto>): void {
    const actual = this._productoSource.getValue();
    this._productoSource.next({ ...actual, ...datos });
  }

  crearVacio(): Producto {
    return new Productos();
  }

  // Método privado para comparar productos
  private _productosSonDiferentes(prod1: Producto, prod2: Producto): boolean {
    const keys = Object.keys(prod1) as (keyof Producto)[];
    for (const key of keys) {
      if (JSON.stringify(prod1[key]) !== JSON.stringify(prod2[key])) {
        return true;
      }
    }
    return false;
  }

  // --- MÉTODOS PARA VALIDACIÓN DE FORMULARIOS HIJOS ---
  registrarForm(id: string, formGroup: FormGroup): Subscription {
    // console.log(`[Servicio] Registrando formulario hijo: ${id}`);
    const validacion$ = formGroup.statusChanges.pipe(
      startWith(formGroup.status), // Usar status para asegurar el valor inicial correcto
      map(status => status === 'VALID')
    );
  
    const subscription = validacion$.subscribe(esValido => {
      const validacionesActuales = this._validacionFormsSource.value;
      this._validacionFormsSource.next({
            ...validacionesActuales,
            [id]: esValido
      });
     // console.log(`[Servicio] Estado de formulario ${id}: ${esValido}`, this._validacionFormsSource.value);
    });

    return subscription;
  }

  desRegistrarForm(id: string): void {
 //   console.log(`[Servicio] Desregistrando formulario hijo: ${id}`);
    const validacionesActuales = { ...this._validacionFormsSource.value };
    delete validacionesActuales[id];
    this._validacionFormsSource.next(validacionesActuales);
  //  console.log(`[Servicio] Estado de formularios después de desregistrar ${id}:`, this._validacionFormsSource.value);
  }
}