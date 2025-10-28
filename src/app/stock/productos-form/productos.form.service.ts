// productos.form.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable, startWith } from 'rxjs';
import { Producto, Productos } from '@dbTabla/producto.model';
import { FormGroup } from '@angular/forms'; // Asegúrate de importar FormGroup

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
    this._validacionForms$.pipe(
      map(validaciones => Object.values(validaciones).every(v => v)) // Verifica que todos sean true
    )
  ]).pipe(
    map(([hayCambios, todosValidos]) => hayCambios && todosValidos)
  );

  constructor() {}

  // Método para cargar el producto original
  setProductoOriginal(producto: Producto): void {
    console.log('[Servicio] Cargando producto original:', producto);
    this._productoOriginalSource.next({ ...producto }); // Hacemos una copia
    this._productoSource.next({ ...producto }); // Inicializamos el actual también
  }

  // Método para actualizar el producto actual
  setProducto(producto: Producto): void {
    this._productoSource.next({ ...producto }); // Hacemos una copia al actualizar
  }

  getProducto(): Producto {
    return this._productoSource.getValue();
  }

  // Al actualizar cualquier campo:
  actualizarCampo(campo: keyof Producto, valor: any): void {
    const actual = this._productoSource.getValue();
    this._productoSource.next({ ...actual, [campo]: valor });
  }

  crearVacio(): Producto {
    return new Productos();
  }

  // Método privado para comparar productos
  private _productosSonDiferentes(prod1: Producto, prod2: Producto): boolean {
    // Puedes usar JSON.stringify, pero ten cuidado con el orden de las claves y tipos como Date
    // Una forma más robusta es comparar clave por clave
    const keys = Object.keys(prod1) as (keyof Producto)[];
    for (const key of keys) {
      if (JSON.stringify(prod1[key]) !== JSON.stringify(prod2[key])) { // Comparar JSON para manejar arrays/objetos
        return true; // Encontró una diferencia
      }
    }
    return false; // Son idénticos
  }

  // --- NUEVOS MÉTODOS PARA VALIDACIÓN DE FORMULARIOS HIJOS ---

  /**
   * Registra un FormGroup hijo para que su estado de validez sea monitoreado.
   * @param id Identificador único para este formulario hijo (ej. 'general', 'precios').
   * @param formGroup El FormGroup del componente hijo.
   * @returns La suscripción al statusChanges del formulario para que el componente pueda cancelarla.
   */
  registrarForm(id: string, formGroup: FormGroup) {
    console.log(`[Servicio] Registrando formulario hijo: ${id}`);
    // Observa el statusChanges del formulario hijo
    const validacion$ = formGroup.statusChanges.pipe(
      startWith(formGroup.valid), // Emite el estado actual inmediatamente
      map(status => status === 'VALID')
    );

    // Suscribe y actualiza el estado en el servicio
    const subscription = validacion$.subscribe(esValido => {
      const validacionesActuales = this._validacionFormsSource.value;
      this._validacionFormsSource.next({
        ...validacionesActuales,
        [id]: esValido
      });
      console.log(`[Servicio] Estado de formulario ${id}: ${esValido}`, this._validacionFormsSource.value);
    });

    // No devolvemos la suscripción aquí, se manejará internamente si es necesario
    // o se puede devolver si el componente padre lo maneja, pero es más limpio internamente
    // o que el componente lo maneje externamente como se hace abajo.
    // Por ahora, la suscripción se maneja internamente y se cancela en desRegistrarForm.
    // Para que el componente la maneje, devolvemos la subscription.
    return subscription;
  }

  /**
   * Des-registra un FormGroup hijo del monitoreo de validez.
   * @param id El identificador único con el que fue registrado el formulario.
   */
  desRegistrarForm(id: string): void {
    console.log(`[Servicio] Desregistrando formulario hijo: ${id}`);
    const validacionesActuales = this._validacionFormsSource.value;
    // Elimina la clave del formulario del objeto de estados
    delete validacionesActuales[id];
    this._validacionFormsSource.next({ ...validacionesActuales });
    console.log(`[Servicio] Estado de formularios después de desregistrar ${id}:`, this._validacionFormsSource.value);
  }
}