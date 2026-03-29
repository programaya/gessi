// parametros-fecha/parametros-fecha.component.ts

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

interface FontOption {
    value: keyof typeof StandardFonts;
    label: string;
}

interface DateFormatOption {
    value: string;
    label: string;
    ejemplo: string;
}

@Component({
    selector: 'app-parametros-fecha',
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
    templateUrl: './parametros-fecha.component.html',
    styleUrls: ['./parametros-fecha.component.scss']
})

export class ParametrosFechaComponent implements OnChanges, OnInit {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    fontOptions: any;

    formatOptions: DateFormatOption[] = [
        { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY', ejemplo: '29/03/2026' },
        { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY', ejemplo: '03/29/2026' },
        { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD', ejemplo: '2026-03-29' },
        { value: 'DD/MM/YY', label: 'DD/MM/YY', ejemplo: '29/03/26' },
        { value: 'LARGO', label: 'Largo (29 de marzo de 2026)', ejemplo: '29 de marzo de 2026' },
        { value: 'DD/MM/YYYY HH:mm', label: 'Con hora', ejemplo: '29/03/2026 14:30' },
    ];

    formularioFecha!: FormGroup;

    constructor(private fb: FormBuilder) {
        this.formularioFecha = this.crearFormulario();
    }

    ngOnInit(): void {
        this.fontOptions = Object.values(StandardFonts).map((fontValue) => ({
            value: fontValue,
            label: this.formatFontLabel(fontValue),
        }));
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parametros'] && this.parametros) {
            this.actualizarFormulario();
        }
    }

    private formatFontLabel(fontValue: string): string {
        return fontValue
            .replace(/-/g, ' ')
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .replace(/\b\w/g, c => c.toUpperCase());
    }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            nombre: ['Fecha', [Validators.required]],
            orden: [0],
            dato: ['', [Validators.required]], // Marcador {{fechaEmision}} o valor estático
            fuente: ['Courier'],
            tamanoFuente: [12, [Validators.min(1)]],
            color: ['#000000', [Validators.pattern(/^#[0-9A-F]{6}$/i)]],
            x: [0, [Validators.min(0)]],
            y: [0, [Validators.min(0)]],
            margenDerecho: [0, [Validators.min(0)]],
            alinearDerecha: [false],
            formato: ['DD/MM/YYYY'],
            locale: ['es-AR'],
            // mostrarPlaceholder: [true]
        });
    }

    private actualizarFormulario(): void {
        this.formularioFecha.patchValue({
            nombre: this.parametros.nombre ?? 'Fecha',
            orden: this.parametros.orden ?? 0,
            dato: this.parametros.dato ?? '',
            fuente: this.parametros.fuente ?? 'Courier',
            tamanoFuente: this.parametros.tamanoFuente ?? 12,
            color: this.parametros.color ?? '#000000',
            x: this.parametros.x ?? 0,
            y: this.parametros.y ?? 0,
            margenDerecho: this.parametros.margenDerecho ?? 0,
            alinearDerecha: this.parametros.alinearDerecha ?? false,
            formato: this.parametros.formato ?? 'DD/MM/YYYY',
            locale: this.parametros.locale ?? 'es-AR',
            // mostrarPlaceholder: this.parametros.mostrarPlaceholder ?? true
        });
    }

    onSubmit(): void {
        if (this.formularioFecha.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioFecha.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }

    onReset(): void {
        this.actualizarFormulario();
    }

    get ejemploFormato(): string {
        const formato = this.formularioFecha.get('formato')?.value;
        const opcion = this.formatOptions.find(o => o.value === formato);
        return opcion?.ejemplo || '';
    }
}