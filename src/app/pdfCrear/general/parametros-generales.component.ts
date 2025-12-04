// parametros-generales/parametros-generales.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';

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
      fuente: ['Helvetica'],
      tamanoFuente: [12, [Validators.required, Validators.min(1)]],
      color: ['#000000', [Validators.required, Validators.pattern(/^#[0-9A-F]{6}$/i)]],
      alturaEncabezado: [50, [Validators.required, Validators.min(0)]],
      alturaPie: [30, [Validators.required, Validators.min(0)]]
    });
  }

  private actualizarFormulario(): void {
    this.formularioGeneral.patchValue({
      nombre: this.parametros.nombre || '',
      tamanoPapel: this.parametros.tamanoPapel || 'A4',
      orientacion: this.parametros.orientacion || 'normal',
      archivo: this.parametros.archivo || '',
      fuente: this.parametros.fuente || 'Helvetica',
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