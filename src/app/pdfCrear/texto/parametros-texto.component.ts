// parametros-texto/parametros-texto.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';

@Component({
    selector: 'app-parametros-texto',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatOptionModule,
        MatDividerModule,
        MatSelectModule
    ],
    templateUrl: './parametros-texto.component.html',
    styleUrls: ['./parametros-texto.component.scss']
})
export class ParametrosTextoComponent implements OnChanges {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    formularioTexto!: FormGroup;

    // Opciones para el tipo de fuente
    fontOptions = [
        { value: 'Helvetica', label: 'Helvetica' },
        { value: 'Helvetica-Bold', label: 'Helvetica Bold' },
        { value: 'Helvetica-Oblique', label: 'Helvetica Oblique' },
        { value: 'Helvetica-BoldOblique', label: 'Helvetica Bold Oblique' },
        { value: 'Courier', label: 'Courier' },
        { value: 'Courier-Bold', label: 'Courier Bold' },
        { value: 'Courier-Oblique', label: 'Courier Oblique' },
        { value: 'Courier-BoldOblique', label: 'Courier Bold Oblique' },
        { value: 'Times-Roman', label: 'Times Roman' },
        { value: 'Times-Bold', label: 'Times Bold' },
        { value: 'Times-Italic', label: 'Times Italic' },
        { value: 'Times-BoldItalic', label: 'Times Bold Italic' }
    ];

    constructor(private fb: FormBuilder) {
        this.formularioTexto = this.crearFormulario();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parametros'] && this.parametros) {
            this.actualizarFormulario();
        }
    }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            nombre: ["Texto", [Validators.required]],
            orden: [0],
            x: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            y: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            dato: ["", [Validators.required]],
            fuente: ["Courier", [Validators.required]],
            tamano: [12, [Validators.required, Validators.min(1)]],
            longitud: [0, [Validators.min(0)]],
            color: ['#000000', [Validators.required, Validators.pattern(/^#[0-9A-F]{6}$/i)]]
        });
    }

    private actualizarFormulario(): void {
        this.formularioTexto.patchValue({
            nombre: this.parametros.nombre ?? "Texto",
            orden: this.parametros.orden ?? 0,
            x: this.parametros.x ?? 0,
            y: this.parametros.y ?? 0,
            dato: this.parametros.dato ?? "",
            fuente: this.parametros.fuente ?? "Courier",
            tamano: this.parametros.tamano ?? 12,
            longitud: this.parametros.longitud ?? 0,
            color: this.parametros.color ?? '#000000'
        });
    }

    onSubmit(): void {
        if (this.formularioTexto.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioTexto.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }

    onReset(): void {
        this.actualizarFormulario();
    }
}