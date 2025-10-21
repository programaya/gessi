import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { Component, inject, Input, OnInit } from '@angular/core'; // Añadir OnInit e Input
import { AbstractControl, FormControl } from '@angular/forms'; // Importar FormControl y AbstractControl
import { MatChipEditedEvent, MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { MatCardModule } from '@angular/material/card';

// No necesitas inyectar el servicio aquí, el padre se encarga de la lógica de actualización
// import { ProductosFormService } from '../../productos.form.service';

export interface Etiqueta {
    nombre: string;
}

@Component({
    selector: 'app-producto-chips-input', // Puedes mantener el mismo selector
    imports: [
        MatFormFieldModule,
        MatChipsModule,
        MatIconModule,
        MatCardModule
    ],
    templateUrl: './productos-chips.component.html',
    styleUrl: './productos-chips.component.scss'
})
export class ProductosChipsComponent implements OnInit {

    // Chips with Input
    addOnBlur = true;
    readonly separatorKeysCodes = [ENTER, COMMA] as const;

    // Cambiar etiquetas de array directo a un FormControl manejado por el padre
    @Input() etiquetasControl!: FormControl<Etiqueta[] | null>; // Recibe el FormControl

    announcer = inject(LiveAnnouncer);
    // #formService = inject(ProductosFormService); // No se necesita inyectar aquí

    // Obtener el valor actual del control como un array de Etiqueta
    get etiquetas(): Etiqueta[] {
        // Asegurarse de que siempre devuelva un array, incluso si el control es nulo
        return this.etiquetasControl?.value || [];
    }

    // No necesitas un setter para etiquetas, el padre lo maneja

    ngOnInit(): void {
        // Opcional: Hacer algo cuando el componente se inicialice,
        // como cargar datos iniciales si no vinieran del FormControl
    }

    add(event: MatChipInputEvent): void {
        const value = (event.value || '').trim().toLowerCase();

        if (value) {
            // Verificar si ya existe una etiqueta con ese nombre (en minúsculas)
            const yaExiste = this.etiquetas.some(etiqueta =>
                etiqueta.nombre.toLowerCase() === value
            );

            if (!yaExiste) {
                // Crear una nueva copia del array con la nueva etiqueta
                const nuevasEtiquetas: Etiqueta[] = [...this.etiquetas, { nombre: value }];
                // Actualizar el valor del FormControl
                this.etiquetasControl?.setValue(nuevasEtiquetas);
                // Opcional: Marcar el control como 'tocado' o 'sucio'
                this.etiquetasControl?.markAsDirty();
                this.etiquetasControl?.markAsTouched();
            }
        }

        // Clear the input value
        event.chipInput!.clear();
    }

    remove(etiqueta: Etiqueta): void {
        // Crear una nueva copia del array sin la etiqueta eliminada
        const nuevasEtiquetas: Etiqueta[] = this.etiquetas.filter(e => e !== etiqueta);
        // Actualizar el valor del FormControl
        this.etiquetasControl?.setValue(nuevasEtiquetas);
        this.etiquetasControl?.markAsDirty();
        this.etiquetasControl?.markAsTouched();

        this.announcer.announce(`Remover ${etiqueta.nombre}`); // Asumiendo que 'nombre' es lo que quieres anunciar
    }

    edit(etiqueta: Etiqueta, event: MatChipEditedEvent) {
        const value = event.value.trim();

        // Remove etiqueta if it no longer has a name
        if (!value) {
            this.remove(etiqueta);
            return;
        }

        // Edit existing etiqueta
        // Crear una nueva copia del array con la etiqueta editada
        const nuevasEtiquetas: Etiqueta[] = this.etiquetas.map(e => {
            if (e === etiqueta) {
                return { ...e, nombre: value };
            }
            return e;
        });
        // Actualizar el valor del FormControl
        this.etiquetasControl?.setValue(nuevasEtiquetas);
        this.etiquetasControl?.markAsDirty();
        this.etiquetasControl?.markAsTouched();
    }
}


// import { COMMA, ENTER } from '@angular/cdk/keycodes';
// import { Component, inject } from '@angular/core';
// import { MatChipEditedEvent, MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
// import { MatIconModule } from '@angular/material/icon';
// import { MatFormFieldModule } from '@angular/material/form-field';
// import { LiveAnnouncer } from '@angular/cdk/a11y';
// import { MatCardModule } from '@angular/material/card';

// import { ProductosFormService } from '../../productos.form.service';

// export interface Etiqueta {
//     nombre: string;
// }

// @Component({
//     selector: 'app-producto-chips-input',
//     imports: [
//         MatFormFieldModule, 
//         MatChipsModule, 
//         MatIconModule, 
//         MatCardModule
//     ],
//     templateUrl: './productos-chips.component.html',
//     styleUrl: './productos-chips.component.scss'
// })
// export class ProductosChipsComponent {

//     // Chips with Input
//     addOnBlur = true;
//     readonly separatorKeysCodes = [ENTER, COMMA] as const;
//     etiquetas: Etiqueta[] = [];

//     announcer = inject(LiveAnnouncer);
//     #formService = inject(ProductosFormService)

//     add(event: MatChipInputEvent): void {
//         const value = (event.value || '').trim().toLowerCase();

//         // Agrega etiqueda
//         if (value) {
//             // Verificar si ya existe una etiqueta con ese nombre (en minúsculas)
//             const yaExiste = this.etiquetas.some(etiqueta => 
//                                     etiqueta.nombre.toLowerCase() === value
//                                 );
  
//             if (!yaExiste) {
//                 this.etiquetas.push({ nombre: value });
//                 this.#formService.actualizarCampo("etiquetas", this.etiquetas)
//             }
//         }

//         // Clear the input value
//         event.chipInput!.clear();
//     }

//     remove(etiqueta: Etiqueta): void {
//         const index = this.etiquetas.indexOf(etiqueta);

//         if (index >= 0) {
//             this.etiquetas.splice(index, 1);

//             this.announcer.announce(`Remover ${etiqueta}`);
//         }
//     }

//     edit(etiqueta: Etiqueta, event: MatChipEditedEvent) {
//         const value = event.value.trim();

//         // Remove etiqueta if it no longer has a name
//         if (!value) {
//             this.remove(etiqueta);
//             return;
//         }

//         // Edit existing etiqueta
//         const index = this.etiquetas.indexOf(etiqueta);
//         if (index >= 0) {
//             this.etiquetas[index].nombre = value;
//         }
//     }

// }