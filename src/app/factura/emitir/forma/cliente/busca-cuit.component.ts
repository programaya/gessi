import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CuitService } from '@base/src/app/common/service/arca/cuit/cuit.service';

@Component({
  selector: 'app-cliente-busqueda',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="d-flex align-items-center gap-15">
      <div>
        Cliente CUIT / DNI
      </div>
      
      <form [formGroup]="clienteForm" class="search-box position-relative flex-grow-1" 
        (ngSubmit)="onSubmit()">
        <i class="material-symbols-outlined">
          id_card
        </i>
        <input 
          type="text" 
          formControlName="documento" 
          class="input-search d-block w-100 border-none outline-0"
          placeholder="DNI o CUIT Cliente" 
          #inputRef
          autocomplete="off" 
          (keyup.enter)="onSubmit()"
          (keydown.tab)="onSubmit()" />
      </form>
      
      <!-- <button 
        mat-icon-button 
        type="submit"
        [disabled]="clienteForm.invalid"
        aria-label="Buscar cliente"
        matTooltip="Buscar cliente por documento">
        <mat-icon>search</mat-icon>
      </button> -->
    </div>
  `,
  styles: [`
    .search-box {
      position: relative;
    }
    
    .input-search {
      padding-left: 40px;
    }
    
    .material-symbols-outlined {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      pointer-events: none;
    }
  `]
})
export class CuitBusquedaComponent implements OnInit {
  @Output() documentoIngresado = new EventEmitter<string>();
  @Input() valorInicial: string = '';

  clienteForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private _cuitService: CuitService
  ) {
    this.clienteForm = this.fb.group({
      //documento: ['', [Validators.pattern(/^\d{10}|\d{11}|\d{13}$/)]]
      documento: ['']
    });
  }

  ngOnInit(): void {
    if (this.valorInicial) {
      this.clienteForm.patchValue({ documento: this.valorInicial });
    }
  }

  onSubmit(): void {
    if (this.clienteForm.valid) {
      const documento = this.clienteForm.get('documento')?.value;

      // Aseguramos que el input pierda foco antes de abrir el diálogo
      const input = document.querySelector('.input-search') as HTMLElement;
      if (input) input.blur();

      // Llamamos al servicio que manejará el diálogo
      this._cuitService.armaCUIT(documento);

      // esperar el CUIT generado si necesitas actuar inmediatamente
      this._cuitService.getCuitArmado().subscribe((cuit: any) => {
        console.log('CUIT recibido:', cuit);
        //  this.documentoIngresado.emit(cuit);
      });
    }
  }

  // Método para limpiar el formulario si es necesario desde el padre
  limpiar(): void {
    this.clienteForm.reset();
  }

  // Método para establecer valor desde el componente padre
  setDocumento(valor: string): void {
    this.clienteForm.patchValue({ documento: valor });
  }
}