// parametros-texto/parametros-texto.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';

import { StandardFonts } from 'pdf-lib';

// Define una interfaz para las opciones de fuente
interface FontOption {
    value: keyof typeof StandardFonts;
    label: string;
}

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
export class ParametrosTextoComponent implements OnChanges, OnInit {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    //    fontOptions: FontOption[] = [];
    fontOptions: any;

    formularioTexto!: FormGroup;

    constructor(private fb: FormBuilder) {
        this.formularioTexto = this.crearFormulario();
    }

    ngOnInit(): void {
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

    // private crearFormulario(): FormGroup {
    //     return this.fb.group({
    //         nombre: ["Texto", [Validators.required]],
    //         orden: [0],
    //         x: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
    //         y: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
    //         dato: ["", [Validators.required]],
    //         fuente: ["Courier", [Validators.required]],
    //         tamanoFuente: [12, [Validators.required, Validators.min(1)]],
    //         longitud: [0, [Validators.min(0)]],
    //         color: ['#000000', [Validators.required, Validators.pattern(/^#[0-9A-F]{6}$/i)]]
    //     });
    // }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            nombre: ["Texto", [Validators.required]],
            orden: [0],
            x: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            y: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
            dato: ["", [Validators.required]],
            // ✅ Usar un valor real del enum, no una clave
            fuente: [StandardFonts.Helvetica, [Validators.required]],
            tamanoFuente: [12, [Validators.required, Validators.min(1)]],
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
            tamanoFuente: this.parametros.tamanoFuente ?? 12,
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