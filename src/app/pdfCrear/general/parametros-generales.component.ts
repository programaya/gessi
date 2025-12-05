// parametros-generales/parametros-generales.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

// Define el tipo de fuente estándar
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
  selector: 'app-parametros-generales',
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
  templateUrl: './parametros-generales.component.html',
  styleUrls: ['./parametros-generales.component.scss']
})
export class ParametrosGeneralesComponent implements OnChanges {
  @Input() parametros: any = {};
  @Output() parametrosChanged = new EventEmitter<any>();

  formularioGeneral!: FormGroup;

  papelOptions: Array<'A4' | 'A5' | 'A6' | 'Letter' | 'Legal'> = ['A4', 'A5', 'A6', 'Letter', 'Legal'];
  orientacionOptions: Array<'normal' | 'apaisada'> = ['normal', 'apaisada'];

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
    this.formularioGeneral = this.crearFormulario();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parametros'] && this.parametros) {
      this.actualizarFormulario();
    }
  }

  private crearFormulario(): FormGroup {
    return this.fb.group({
      nombre: ['', Validators.required],
      tamanoPapel: ['A4', Validators.required],
      orientacion: ['normal', Validators.required],
      archivo: [''],
      fuente: ['Courier', Validators.required], // Cambiado a formato estándar
      tamanoFuente: [12, [Validators.required, Validators.min(1)]],
      color: ['#000000', [Validators.required, Validators.pattern(/^#[0-9A-F]{6}$/i)]],
      alturaEncabezado: [50, [Validators.required, Validators.min(0)]],
      alturaPie: [30, [Validators.required, Validators.min(0)]]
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

    this.formularioGeneral.patchValue({
      nombre: this.parametros.nombre || '',
      tamanoPapel: this.parametros.tamanoPapel || 'A4',
      orientacion: this.parametros.orientacion || 'normal',
      archivo: this.parametros.archivo || '',
      fuente: fuenteActualizada || 'Courier',
      tamanoFuente: this.parametros.tamanoFuente || 12,
      color: this.parametros.color || '#000000',
      alturaEncabezado: this.parametros.alturaEncabezado || 50,
      alturaPie: this.parametros.alturaPie || 30
    });
  }

  onSubmit(): void {
    if (this.formularioGeneral.valid) {
      const valoresActualizados = { ...this.parametros, ...this.formularioGeneral.value };
      this.parametrosChanged.emit(valoresActualizados);
    }
  }

  onReset(): void {
    this.actualizarFormulario();
  }
}