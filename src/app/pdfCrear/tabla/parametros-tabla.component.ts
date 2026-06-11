// parametros-tabla/parametros-tabla.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { DocumentoConfigService } from '../service/documento-general.service'

// Importa el tipo de fuente estándar si necesitas usarlo en columnas
type FuenteStandard =
    | 'Helvetica'
    | 'Helvetica-Bold'
    | 'Helvetica-Oblique'
    | 'Helvetica-BoldOblique'
    | 'Times-Roman'
    | 'Times-Bold'
    | 'Times-Italic'
    | 'Times-BoldItalic'
    | 'Courier'
    | 'Courier-Bold'
    | 'Courier-Oblique'
    | 'Courier-BoldOblique'
    | 'Symbol'
    | 'ZapfDingbats';

interface FontOption {
    value: FuenteStandard;
    label: string;
}

@Component({
    selector: 'app-parametros-tabla',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatOptionModule
    ],
    templateUrl: './parametros-tabla.component.html',
    styleUrls: ['./parametros-tabla.component.scss']
})
export class ParametrosTablaComponent implements OnChanges, OnInit {
    @Input() parametros: any = {};
    @Output() parametrosChanged = new EventEmitter<any>();

    formularioTabla!: FormGroup;

    // Inyectar el servicio global
    private documentoConfigService = inject(DocumentoConfigService);

    esTicket: boolean = false;
    tamanoPapelNum: number = 210;


    // Opciones separadas por tipo de documento
    fontOptions: FontOption[] = [
        { value: 'Helvetica', label: 'Helvetica' },
        { value: 'Helvetica-Bold', label: 'Helvetica Bold' },
        { value: 'Helvetica-Oblique', label: 'Helvetica Oblique' },
        { value: 'Helvetica-BoldOblique', label: 'Helvetica Bold Oblique' },
        { value: 'Courier', label: 'Courier' },
        { value: 'Courier-Bold', label: 'Courier Bold' },
        { value: 'Courier-Oblique', label: 'Courier Oblique' },
        { value: 'Courier-BoldOblique', label: 'Courier Bold Oblique' },
        { value: 'Times-Roman', label: 'Times Roman' },
        { value: 'Times-Bold', label: 'Times Roman Bold' },
        { value: 'Times-Italic', label: 'Times Roman Italic' },
        { value: 'Times-BoldItalic', label: 'Times Roman Bold Italic' },
        { value: 'Symbol', label: 'Symbol' },
        { value: 'ZapfDingbats', label: 'ZapfDingbats' }
    ];

    constructor(private fb: FormBuilder) {
        this.formularioTabla = this.crearFormulario();
    }

    ngOnInit(): void {
        this.documentoConfigService.esTicket$.subscribe(esTicket => {
            this.esTicket = esTicket;
        });

        if (this.esTicket) {
            this.documentoConfigService.tamanoPapelNum$.subscribe(tamanoPapelNum => {
                this.tamanoPapelNum = tamanoPapelNum;
            });
        }
    }


    ngOnChanges(changes: SimpleChanges): void {
        if (changes['parametros'] && this.parametros) {
            this.actualizarFormulario();
        }
    }

    private crearFormulario(): FormGroup {
        return this.fb.group({
            x: [0, [Validators.min(0)]],
            y: [0, [Validators.min(0)]],
            ancho: [400, [Validators.required, Validators.min(1)]],
            alto: [300, [Validators.required, Validators.min(1)]],
            alturaFila: [20, [Validators.required, Validators.min(1)]],
            alturaCabecera: [25],
            headerColor: ['#f0f0f0'],
            bordeGrosor: [1],
            bordeColor: ['#000000'],
            colorRelleno: ['#ffffff'],
            maxRowsPerPage: [20]
        });
    }

    private actualizarFormulario(): void {
        this.formularioTabla.patchValue({
            x: this.parametros.x ?? 0,
            y: this.parametros.y ?? 0,
            ancho: this.parametros.ancho ?? 400,
            alto: this.parametros.alto ?? 300,
            alturaFila: this.parametros.alturaFila ?? 20,
            alturaCabecera: this.parametros.alturaCabecera ?? 25,
            headerColor: this.parametros.headerColor ?? '#f0f0f0',
            bordeGrosor: this.parametros.bordeGrosor ?? 1,
            bordeColor: this.parametros.bordeColor ?? '#000000',
            colorRelleno: this.parametros.colorRelleno ?? '#ffffff',
            maxRowsPerPage: this.parametros.maxRowsPerPage ?? 1
        }, { emitEvent: false }); // ← no dispara validación intermedia

        // Fuerza revalidación SIN disparar eventos innecesarios
        this.formularioTabla.setValidators([
            Validators.required,
            Validators.min(1),
            Validators.max(this.tamanoPapelNum)
        ]);
        this.formularioTabla.updateValueAndValidity({ onlySelf: false, emitEvent: false });
    }

    onSubmit(): void {
        if (this.formularioTabla.valid) {
            const valoresActualizados = { ...this.parametros, ...this.formularioTabla.value };
            this.parametrosChanged.emit(valoresActualizados);
        }
    }

    onReset(): void {
        this.actualizarFormulario();
    }
}