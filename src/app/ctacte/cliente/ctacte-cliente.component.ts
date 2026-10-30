import { Component, inject, input, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { CtaCteService, CtaCteResumen } from '../../DBase/indexedDB/ctacte.service';

@Component({
  selector: 'app-ctacte-cliente', standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule, MatIconModule],
  templateUrl: './ctacte-cliente.component.html', styleUrl: './ctacte-cliente.component.scss'
})
export class CtaCteClienteComponent {
  readonly clienteId = input.required<string>();
  private svc = inject(CtaCteService);
  private fb = inject(FormBuilder);
  readonly resumen = signal<CtaCteResumen | null>(null);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');
  readonly exito = signal('');
  readonly columnas = ['fecha', 'concepto', 'debe', 'haber', 'saldo'];
  readonly movimientos = computed(() => [...(this.resumen()?.movimientos ?? [])]
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()));
  readonly form = this.fb.nonNullable.group({
    monto: [0, [Validators.required, Validators.min(0.01)]],
    medio: ['efectivo', Validators.required],
    referencia: [''], observaciones: ['']
  });
  constructor() { effect(() => { const id = this.clienteId(); void this.recargar(id); }); }
  async recargar(id = this.clienteId()): Promise<void> {
    this.cargando.set(true); this.error.set('');
    try { const resultado = await this.svc.resumenCliente(id);
      if (this.clienteId() === id) this.resumen.set(resultado); }
    catch (e) { this.error.set(e instanceof Error ? e.message : 'Error al cargar la cuenta corriente'); }
    finally { this.cargando.set(false); }
  }
  async registrar(): Promise<void> {
    if (this.form.invalid || this.guardando()) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true); this.error.set(''); this.exito.set('');
    try {
      const v = this.form.getRawValue();
      await this.svc.registrarPago(this.clienteId(), v.monto, v.medio, v.referencia, v.observaciones);
      this.form.reset({ monto: 0, medio: 'efectivo', referencia: '', observaciones: '' });
      await this.recargar(); this.exito.set('Pago registrado correctamente.');
    } catch (e) { this.error.set(e instanceof Error ? e.message : 'No se pudo registrar el pago'); }
    finally { this.guardando.set(false); }
  }
}