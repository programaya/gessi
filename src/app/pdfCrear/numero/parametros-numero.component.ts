// parametros-numero/parametros-numero.component.ts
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
    selector: 'app-parametros-numero',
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
    templateUrl: './parametros-numero.component.html',
    styleUrls: ['./parametros-numero.component.scss']
})
export class ParametrosNumeroComponent implements OnChanges {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    formularioNumero!: FormGroup;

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
        this.formularioNumero = this.crearFormulario();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parametros'] && this.parametros) {
            this.actualizarFormulario();
        }
    }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            nombre: ["Número", [Validators.required]],
            orden: [0],
            dato: ["", [Validators.required]],
            fuente: ["Courier"],
            tamano: [12, [Validators.min(1)]],
            color: ['#000000', [Validators.pattern(/^#[0-9A-F]{6}$/i)]],
            margenDerecho: [0, [Validators.min(0)]],
            simbolo: [""],
            atras: [false],
            colorNegativo: ['#FF0000', [Validators.pattern(/^#[0-9A-F]{6}$/i)]],
            cerosIzquierda: [0, [Validators.min(0)]],
            decimales: [2, [Validators.required, Validators.min(0), Validators.max(10)]]
        });
    }

    private actualizarFormulario(): void {
        // Convertir el formato antiguo al nuevo si es necesario
        let fuenteActualizada = this.parametros.fuente;
        if (this.parametros.fuente && this.parametros.fuente.startsWith('StandardFonts.')) {
            // Convertir 'StandardFonts.Courier' a 'Courier'
            fuenteActualizada = this.parametros.fuente.replace('StandardFonts.', '');
            // Ajustar nombres especiales
            if (fuenteActualizada === 'TimesRomanBold') fuenteActualizada = 'Times-Bold';
            if (fuenteActualizada === 'TimesRomanItalic') fuenteActualizada = 'Times-Italic';
            if (fuenteActualizada === 'TimesRomanBoldItalic') fuenteActualizada = 'Times-BoldItalic';
        }

        this.formularioNumero.patchValue({
            nombre: this.parametros.nombre ?? "Número",
            orden: this.parametros.orden ?? 0,
            dato: this.parametros.dato ?? "",
            fuente: fuenteActualizada,
            tamano: this.parametros.tamano ?? 12,
            color: this.parametros.color,
            margenDerecho: this.parametros.margenDerecho ?? 0,
            simbolo: this.parametros.simbolo ?? "",
            atras: this.parametros.atras ?? false,
            colorNegativo: this.parametros.colorNegativo,
            cerosIzquierda: this.parametros.cerosIzquierda ?? 0,
            decimales: this.parametros.decimales ?? 2
        });
    }

    onSubmit(): void {
        if (this.formularioNumero.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioNumero.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }

    onReset(): void {
        this.actualizarFormulario();
    }
}