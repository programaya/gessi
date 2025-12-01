// parameters/parameters.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Parameter } from '../chat.component'; // Importa la interfaz Parameter desde el componente padre

@Component({
    selector: 'app-parameters',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
    ],
    templateUrl: './parameters.component.html',
    styleUrl: './parameters.component.scss'
})
export class ParametersComponent implements OnChanges {
    @Input() parameters: Parameter[] = []; // Recibe los parámetros del padre
    @Output() formSubmitted = new EventEmitter<any>(); // Emite los datos del formulario

    dynamicForm: FormGroup;

    constructor(private fb: FormBuilder) {
        this.dynamicForm = this.fb.group({});
    }

    // Se ejecuta cuando cambia el @Input 'parameters'
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parameters'] && !changes['parameters'].firstChange) {
            this.buildForm();
        }
    }

    private buildForm(): void {
        const formControls: { [key: string]: any } = {};

        this.parameters.forEach(param => {
            const formControlName = param.nombre; // Clave del formulario
            // Asegúrate de que 'value' exista, si no, usa un valor por defecto
            const initialValue = param.hasOwnProperty('value') ? param.value : (param.type === 'number' ? 0 : '');
            const validators = this.getValidatorsForParam(param);

            formControls[formControlName] = [initialValue, validators];
        });

        // Reemplaza el FormGroup existente con el nuevo
        this.dynamicForm = this.fb.group(formControls);
    }

    // Lógica simple para obtener validadores según el tipo de parámetro (opcional)
    private getValidatorsForParam(param: Parameter): any[] {
        const validators = [];
        if (param.required) {
            validators.push(Validators.required);
        }
        if (param.type === 'number') {
            validators.push(Validators.pattern(/^\d*\.?\d*$/)); // Patrón simple para número
        }
        return validators;
    }

    onSubmit(): void {
        if (this.dynamicForm.valid) {
            this.formSubmitted.emit(this.dynamicForm.value);
            console.log('Valores del formulario de parámetros:', this.dynamicForm.value);
        } else {
            console.error('Formulario de parámetros inválido');
        }
    }
}