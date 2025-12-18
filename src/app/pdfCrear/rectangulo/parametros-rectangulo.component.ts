// parametros-rectangulo/parametros-rectangulo.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-parametros-rectangulo',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatOptionModule,
        MatDividerModule,
        MatIconModule
    ],
    templateUrl: './parametros-rectangulo.component.html',
    styleUrls: ['./parametros-rectangulo.component.scss']
})
export class ParametrosRectanguloComponent implements OnChanges {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    formularioRectangulo!: FormGroup;

    constructor(private fb: FormBuilder) {
        this.formularioRectangulo = this.crearFormulario();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parametros'] && this.parametros) {
            this.actualizarFormulario();
        }
    }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            nombre: ["Rectángulo", [Validators.required]],
            orden: [0],
            x: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            y: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            ancho: [0, [Validators.required, Validators.min(0.1)]],
            alto: [0, [Validators.required, Validators.min(0.1)]],
            bordeGrosor: [1, [Validators.min(0.1)]],
            bordeColor: ['#000000', [Validators.pattern(/^#[0-9A-F]{6}$/i)]],
            colorRelleno: ['#FFFFFF', [Validators.pattern(/^#[0-9A-F]{6}$/i)]],
            opacidadRelleno: [1, [Validators.min(0), Validators.max(1)]],
            opacidadBorde: [1, [Validators.min(0), Validators.max(1)]]
        });
    }

    private actualizarFormulario(): void {
        this.formularioRectangulo.patchValue({
            nombre: this.parametros.nombre ?? "Rectángulo",
            orden: this.parametros.orden ?? 0,
            x: this.parametros.x ?? 0,
            y: this.parametros.y ?? 0,
            ancho: this.parametros.ancho ?? 0,
            alto: this.parametros.alto ?? 0,
            bordeGrosor: this.parametros.bordeGrosor,
            bordeColor: this.parametros.bordeColor,
            colorRelleno: this.parametros.colorRelleno,
            opacidadRelleno: this.parametros.opacidadRelleno,
            opacidadBorde: this.parametros.opacidadBorde
        });
    }

    // En tu componente (por ejemplo, en el archivo .ts del formulario)
    clearColor(fieldName: string) {
        // Establece el valor del campo como nulo o indefinido
        this.formularioRectangulo.get(fieldName)?.setValue(null);
        // Opcional: Marcar el campo como modificado si usas validación reactiviva
        // this.form.get(fieldName)?.markAsDirty();
    }

    hasColor(fieldName: string): boolean {
        const value = this.formularioRectangulo.get(fieldName)?.value;
        // Devuelve true si hay un color seleccionado, false si es nulo, vacío o indefinido
        return value != null && value !== '';
    }

    onSubmit(): void {
        if (this.formularioRectangulo.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioRectangulo.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }

    onReset(): void {
        this.actualizarFormulario();
    }
}