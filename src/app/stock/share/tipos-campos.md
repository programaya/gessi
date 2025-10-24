Claro, puedes crear una función auxiliar que lea la configuración de cada campo y aplique los cambios correspondientes al `FormGroup` o al `FormControl` individualmente. Esto implica:

1.  Iterar sobre los controles del `FormGroup`.
2.  Buscar la configuración correspondiente en tu objeto `campos`.
3.  Aplicar la visibilidad (esto se hace en la plantilla con `*ngIf` o clases CSS).
4.  Aplicar la validación (`Validators.required` o removerla).
5.  Aplicar el estado (`enable()` o `disable()`).
6.  Opcionalmente, aplicar valores predeterminados si el campo no tiene valor actual.

Aquí te muestro una implementación completa:

### 1. Definir los tipos de configuración

```typescript
// interfaces.ts o donde definas tus tipos
export interface ConfiguracionCampo {
  visible?: boolean;
  obligatorio?: boolean;
  disable?: boolean; // Añadido
  valorPredeterminado?: any; // Puede ser string, number, boolean, etc.
}

export interface ConfiguracionCampos {
  [key: string]: ConfiguracionCampo;
}

// Ejemplo de configuración
export const configuracionCamposEjemplo: ConfiguracionCampos = {
  nombre: { visible: true, obligatorio: true },
  descripcion: { visible: true, obligatorio: false },
  precio_venta: { visible: true, obligatorio: true },
  stock_actual: { visible: true, obligatorio: true },
  ean: { visible: true, obligatorio: false },
  unidad_medida: { visible: true, valorPredeterminado: "unidad" },
  iva_alicuota: { visible: true, valorPredeterminado: "21" },
  exento_de_iva: { visible: true, valorPredeterminado: false },
  formula_produccion: { visible: true, obligatorio: true }
};
```

### 2. Servicio o Clase de Utilidad para aplicar la configuración

```typescript
// services/configuracion-formulario.service.ts o utils/form-config.utils.ts
import { AbstractControl, FormArray, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ConfiguracionCampos } from './interfaces'; // Ajusta la ruta

export class ConfiguracionFormularioUtils {

  /**
   * Aplica la configuración de campos a un FormGroup existente
   * @param formGroup El FormGroup al que se aplicará la configuración
   * @param config La configuración para cada campo
   * @param datosIniciales (Opcional) Datos iniciales para usar como fallback si no hay valor predeterminado
   */
  static aplicarConfiguracion(
    formGroup: FormGroup,
    config: ConfiguracionCampos,
    datosIniciales?: any
  ): void {
    Object.keys(config).forEach(nombreCampo => {
      const control = formGroup.get(nombreCampo);
      if (control) {
        const configCampo = config[nombreCampo];

        // Aplicar valor predeterminado si no tiene valor y existe config.valorPredeterminado
        if (control.value === null || control.value === undefined || control.value === '') {
          if (configCampo.valorPredeterminado !== undefined) {
            control.setValue(configCampo.valorPredeterminado);
          } else if (datosIniciales && datosIniciales[nombreCampo] !== undefined) {
            // Si no hay valor predeterminado, pero sí un valor en los datos iniciales, lo usa
            control.setValue(datosIniciales[nombreCampo]);
          }
        }

        // Aplicar estado (enable/disable)
        if (configCampo.disable === true) {
          control.disable({ emitEvent: false }); // Evita eventos innecesarios
        } else if (configCampo.disable === false) {
          control.enable({ emitEvent: false });
        }

        // Aplicar validación (required)
        // Obtiene los validadores actuales
        const validadoresActuales = control.validator ? [control.validator] : [];
        const validadorRequeridoIndex = validadoresActuales.findIndex(v => this.isValidatorRequired(v));

        if (configCampo.obligatorio === true) {
          // Si es obligatorio y no lo tiene, lo agrega
          if (validadorRequeridoIndex === -1) {
            validadoresActuales.push(Validators.required);
          }
        } else if (configCampo.obligatorio === false) {
          // Si no es obligatorio y lo tiene, lo remueve
          if (validadorRequeridoIndex !== -1) {
            validadoresActuales.splice(validadorRequeridoIndex, 1);
          }
        }

        // Combina los validadores
        const nuevoValidador = Validators.compose(validadoresActuales);
        control.setValidators(nuevoValidador);
        control.updateValueAndValidity({ onlySelf: true, emitEvent: false }); // Actualiza sin emitir evento
      }
    });
  }

  // Helper para identificar si un validador es 'required'
  private static isValidatorRequired(validator: ValidatorFn): boolean {
    const testControl = new FormControl('');
    const errors: ValidationErrors | null = validator(testControl);
    return !!errors && errors['required'] === true;
  }
}
```

### 3. En tu Componente

```typescript
// mi-componente.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfiguracionFormularioUtils } from './path/to/utils/configuracion-formulario.utils'; // Ajusta la ruta
import { ConfiguracionCampos, configuracionCamposEjemplo } from './path/to/interfaces'; // Ajusta la ruta

@Component({
  selector: 'app-mi-componente',
  templateUrl: './mi-componente.component.html',
})
export class MiComponente implements OnInit {
  datoGroup: FormGroup;
  configCampos: ConfiguracionCampos = configuracionCamposEjemplo; // Tu configuración
  datosProducto = {
    nombre: 'Producto A',
    ean: '1234567890123',
    descripcion: 'Descripción del producto',
    // Otros datos...
  };

  constructor(private #fb: FormBuilder) {}

  ngOnInit(): void {
    this.datoGroup = this.#fb.group({
      nombre: [this.datosProducto.nombre || '', Validators.required], // Valor inicial + validador base
      sku: [this.datosProducto.sku || '', Validators.required],
      ean: [this.datosProducto.ean || ''],
      etiquetas: [[]], // Asumiendo que es un array
      descripcion: [this.datosProducto.descripcion || '']
      // Agrega aquí otros controles que estén en tu config pero no en el initialData si es necesario
    });

    // Aplica la configuración después de crear el grupo
    ConfiguracionFormularioUtils.aplicarConfiguracion(this.datoGroup, this.configCampos, this.datosProducto);
  }

  // Método para verificar si un campo es visible (para usar en la plantilla)
  esCampoVisible(nombreCampo: string): boolean {
    const config = this.configCampos[nombreCampo];
    // Si 'visible' no está definido, se asume como true por defecto
    return config ? (config.visible !== false) : true;
  }
}
```

### 4. En la Plantilla (HTML)

```html
<!-- mi-componente.component.html -->
<form [formGroup]="datoGroup">
    <div class="row">
        <div class="col-sm-6" *ngIf="esCampoVisible('ean')">
            <div class="mb-25">
                <label class="main-label d-block lh-1 text-black">
                    Código de Barras
                </label>
                <mat-form-field>
                    <mat-label>Código EAN</mat-label>
                    <input matInput
                           placeholder="Código EAN"
                           formControlName="ean">
                </mat-form-field>
            </div>
        </div>

        <div class="col-sm-6" *ngIf="esCampoVisible('nombre')">
            <div class="mb-25">
                <label class="main-label d-block lh-1 text-black">
                    Nombre *
                </label>
                <mat-form-field>
                    <mat-label>Nombre</mat-label>
                    <input matInput
                           placeholder="Nombre del producto"
                           formControlName="nombre">
                </mat-form-field>
            </div>
        </div>

        <!-- Repite para otros campos -->
    </div>
</form>
```

---

### Notas Importantes:

-   **`emitEvent: false`**: Se usa en `disable`, `enable`, y `updateValueAndValidity` para evitar que se disparen eventos innecesarios durante la configuración inicial, lo que puede mejorar el rendimiento.
-   **`onlySelf: true`**: Se usa en `updateValueAndValidity` para que solo actualice la validación del control individual, no de sus padres.
-   **Valores Predeterminados**: La función intenta aplicar `valorPredeterminado` solo si el control **actualmente** está vacío (`null`, `undefined`, o `''`). Si el control ya tiene un valor (por ejemplo, al editar), no lo sobrescribe con el predeterminado.
-   **Campos no definidos en la configuración**: Si un campo está en el `FormGroup` pero no en `configCampos`, no se le aplicará ninguna modificación (ni visibilidad, ni estado, ni validación).
-   **`datosIniciales`**: Es opcional. Se usa como fallback si no hay `valorPredeterminado` configurado y el control está vacío.

Esta solución centraliza la lógica de configuración y la hace reutilizable, facilitando el mantenimiento y la coherencia en tu aplicación.