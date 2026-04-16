// parametros-numero/parametros-numero.component.ts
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
import { MailService } from '../../common/service/arca/services/mail/mail.service';

// Define una interfaz para las opciones de fuente
interface FontOption {
    value: keyof typeof StandardFonts;
    label: string;
}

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
export class ParametrosNumeroComponent implements OnChanges, OnInit {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    fontOptions: any
    formularioNumero!: FormGroup;

    constructor(private fb: FormBuilder) {
        this.formularioNumero = this.crearFormulario();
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

    private crearFormulario(): FormGroup {
        return this.fb.group({
            nombre: ["Número", [Validators.required]],
            orden: [0],
            dato: ["", [Validators.required]],
            fuente: ["Courier"],
            tamanoFuente: [12, [Validators.min(1)]],
            color: ['#000000', [Validators.pattern(/^#[0-9A-F]{6}$/i)]],
            margenDerecho: [0, [Validators.min(0)]],
            y: [0, [Validators.min(0)]],
            miles: [true],
            simbolo: [""],
            atras: [false],
            colorNegativo: ['#FF0000', [Validators.pattern(/^#[0-9A-F]{6}$/i)]],
            cerosIzquierda: [0, [Validators.min(0)]],
            decimales: [2, [Validators.required, Validators.min(0), Validators.max(10)]]
        });
    }

    private actualizarFormulario(): void {
        this.formularioNumero.patchValue({
            nombre: this.parametros.nombre ?? "Número",
            orden: this.parametros.orden ?? 0,
            dato: this.parametros.dato ?? "",
            fuente: this.parametros.fuente ?? "Courier",
            tamanoFuente: this.parametros.tamanoFuente ?? 12,
            color: this.parametros.color,
            margenDerecho: this.parametros.margenDerecho ?? 0,
            y: this.parametros.y ?? 0,
            miles: this.parametros.miles ?? true,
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