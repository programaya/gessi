import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { StandardFonts } from 'pdf-lib';

// Define una interfaz para las opciones de fuente
interface FontOption {
    value: keyof typeof StandardFonts;
    label: string;
}

@Component({
    selector: 'app-parametros-columna',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatOptionModule,
        MatCheckboxModule
    ],
    templateUrl: './parametros-columna.component.html',
    styleUrls: ['./parametros-columna.component.scss']
})
export class ParametrosColumnaComponent implements OnChanges {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    //    fontOptions: FontOption[] = [];
    fontOptions: any;
    formularioColumna!: FormGroup;

    constructor(private fb: FormBuilder) {
        this.formularioColumna = this.crearFormulario();

        // ✅ Usar Object.values para obtener los valores reales que pdf-lib reconoce
        this.fontOptions = Object.values(StandardFonts).map((fontValue) => ({
            value: fontValue, // ← Este es el valor que va al formControl y a embedFont
            label: this.formatFontLabel(fontValue), // ← Label amigable para el usuario
        }));
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parametros'] && this.parametros) {
            this.actualizarFormulario();
        }
    }

    // Helper opcional para hacer los labels más legibles
    private formatFontLabel(fontValue: string): string {
        return fontValue
            .replace(/-/g, ' ')           // "Courier-Bold" → "Courier Bold"
            .replace(/([a-z])([A-Z])/g, '$1 $2') // "TimesRoman" → "Times Roman"
            .replace(/\b\w/g, c => c.toUpperCase()); // Capitalizar
    }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            orden: [0, [Validators.required, Validators.min(0)]],
            titulo: ['', [Validators.required, Validators.minLength(1)]],
            x: [0, [Validators.min(0)]],
            ancho: [100, [Validators.required, Validators.min(1)]],
            fuente: ['Courier', [Validators.required]], // Usamos Courier como valor por defecto consistente con otros componentes
            tamanoFuente: [12, [Validators.min(1)]],
            color: ['#000000'],
            fondoColumna: ['#ffffff'],
            multiline: [false]
        });
    }

    private actualizarFormulario(): void {
        this.formularioColumna.patchValue({
            orden: this.parametros.orden ?? 0,
            titulo: this.parametros.titulo ?? '',
            x: this.parametros.x ?? 0,
            ancho: this.parametros.ancho ?? 100,
            fuente: this.parametros.fuente ?? 'Courier',
            tamanoFuente: this.parametros.tamanoFuente ?? 12,
            color: this.parametros.color ?? '#000000',
            fondoColumna: this.parametros.fondoColumna ?? '#ffffff',
            multiline: this.parametros.multiline ?? false
        }, { emitEvent: false });

        // Fuerza revalidación SIN disparar eventos innecesarios
        this.formularioColumna.updateValueAndValidity({ onlySelf: false, emitEvent: false });
    }

    onSubmit(): void {
        if (this.formularioColumna.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioColumna.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }

    onReset(): void {
        this.actualizarFormulario();
    }
}