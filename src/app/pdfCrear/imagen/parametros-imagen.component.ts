// parametros-imagen/parametros-imagen.component.ts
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
    selector: 'app-parametros-imagen',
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
    templateUrl: './parametros-imagen.component.html',
    styleUrls: ['./parametros-imagen.component.scss']
})
export class ParametrosImagenComponent implements OnChanges {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    formularioImagen!: FormGroup;

    constructor(private fb: FormBuilder) {
        this.formularioImagen = this.crearFormulario();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parametros'] && this.parametros) {
            this.actualizarFormulario();
        }
    }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            nombre: ["Imagen", [Validators.required]],
            orden: [0],
            ruta: ["", [Validators.required]],
            x: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            y: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            ancho: [0, [Validators.required, Validators.min(0.1)]],
            alto: [0, [Validators.required, Validators.min(0.1)]]
        });
    }

    private actualizarFormulario(): void {
        this.formularioImagen.patchValue({
            nombre: this.parametros.nombre ?? "Imagen",
            orden: this.parametros.orden ?? 0,
            ruta: this.parametros.ruta ?? "",
            x: this.parametros.x ?? 0,
            y: this.parametros.y ?? 0,
            ancho: this.parametros.ancho ?? 0,
            alto: this.parametros.alto ?? 0
        });
    }

    onSubmit(): void {
        if (this.formularioImagen.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioImagen.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }

    onReset(): void {
        this.actualizarFormulario();
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            const file = input.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                this.formularioImagen.get('ruta')?.setValue(result);
                this.onSubmit();
            };
            reader.readAsDataURL(file);
        }
    }

    onUrlInput(): void {
        // Actualizar los parámetros cuando se ingresa una URL manualmente
        if (this.formularioImagen.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioImagen.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }
}