// parametros-linea/parametros-linea.component.ts
import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-parametros-linea',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatOptionModule,
    MatDividerModule

  ],
  templateUrl: './parametros-linea.component.html',
  styleUrls: ['./parametros-linea.component.scss']
})
export class ParametrosLineaComponent implements OnChanges {
  @Input() parametros: any = {};
  @Output() parametrosChanged = new EventEmitter<any>();

  formularioLinea!: FormGroup;

  constructor(private fb: FormBuilder) {
    this.formularioLinea = this.crearFormulario();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parametros'] && this.parametros) {
      this.actualizarFormulario();
    }
  }

  private crearFormulario(): FormGroup {
    return this.fb.group({
      nombre: ["Línea", [Validators.required]],
      orden: [0],
      x: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
      y: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
      x2: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
      y2: [0, [Validators.required, Validators.pattern(/^-?\d+(\.\d+)?$/)]],
      grosor: [1, [Validators.min(0.1)]],
      color: ['#000000', [Validators.pattern(/^#[0-9A-F]{6}$/i)]]
    });
  }

  private actualizarFormulario(): void {
    this.formularioLinea.patchValue({
      nombre: this.parametros.nombre ?? "Línea",
      orden: this.parametros.orden ?? 0,
      x: this.parametros.x ?? 0,
      y: this.parametros.y ?? 0,
      x2: this.parametros.x2 ?? 0,
      y2: this.parametros.y2 ?? 0,
      grosor: this.parametros.grosor,
      color: this.parametros.color
    });
  }

  onSubmit(): void {
    if (this.formularioLinea.valid) {
      const valoresActualizados = { ...this.parametros, ...this.formularioLinea.value };
      this.parametrosChanged.emit(valoresActualizados);
    }
  }

  onReset(): void {
    this.actualizarFormulario();
  }
}