import { Component, OnInit, Output, EventEmitter, Input, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

// Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';


import { CuitService } from '@base/src/app/common/service/arca/cuit/cuit.service';
import { ArcaService } from '@fe/services/arca.service';
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { DipsAlertaService } from '@base/src/app/common/service/alerta/dips-alerta.service';
import { DipsDialogo } from '@base/src/app/common/service/dialogo/dips-dialogo.component';
import { doc } from '@firebase/firestore';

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
     <div class="d-flex align-items-center gap-10">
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
  @Output() datosFiscalesRecibidos = new EventEmitter<any>(); // Nuevo evento para datos del padrón
  @Input() valorInicial: string = '';

  @ViewChild('inputRef', { static: true }) inputRef!: ElementRef;

  clienteForm: FormGroup;
  cuentaDatos: any;
  pathCertificado: string = '';

  atencionDialogoRef?: MatDialogRef<DipsDialogo>


  constructor(
    private fb: FormBuilder,
    private _cuitService: CuitService,
    private _arcaService: ArcaService,
    private _usuarioService: DipsUsuarioService,
    private _alertaService: DipsAlertaService,
    private _matDialog: MatDialog
  ) {
    this.clienteForm = this.fb.group({
      documento: ['']
    });

    // Obtener datos de cuenta
    this._usuarioService.cuenta$.subscribe((cuenta) => {
      this.cuentaDatos = cuenta;
      if (cuenta) {
        this.pathCertificado = `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/certificados/`;
      }
    });
  }

  ngOnInit(): void {
    if (this.valorInicial) {
      this.clienteForm.patchValue({ documento: this.valorInicial });
    }
  }

  async onSubmit(): Promise<void> {
    if (this.clienteForm.valid) {
      const documento = this.clienteForm.get('documento')?.value;

      // Aseguramos que el input pierda foco antes de abrir el diálogo
      this.inputRef.nativeElement.blur();

      // Llamamos al servicio que manejará el diálogo
      this._cuitService.armaCUIT(documento);

      // Esperar el CUIT generado
      this._cuitService.getCuitArmado().subscribe(async (cuit: any) => {
        console.log('CUIT recibido:', cuit);

        //? Buscar en cliente por cuit
        // this.documentoIngresado.emit(cuit);

        // Buscar en AFIP por cuit
        await this.buscarEnAfip(cuit);
      });
    }
  }

  private async buscarEnAfip(cuit: string): Promise<void> {
    if (!cuit || cuit.length !== 11) {
      this._alertaService.danger('Debe ingresar un CUIT válido de 11 dígitos');
      return;
    }

    this._alertaService.info('Consultando Padrón...', "home", 2000);

    try {
      const certUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.crt');
      const keyUrl = await this._obtenerUrlDescarga(this.pathCertificado + 'arca.key');

      const credenciales = {
        certUrl: certUrl,
        keyUrl: keyUrl,
        cuit: 20164480896,    // cuit del emisor
        puntoVenta: 1,
        pathCuenta: `${this._usuarioService.coleccionCuentas}/${this.cuentaDatos.uid}/`
      };

      // Preparar la solicitud de consulta
      const solicitud = {
        tipoDocumento: 80, // CUIT
        nroDocumento: parseInt(cuit, 10)
      };

      // Llamar al servicio de consulta de Padrón
      // this._arcaService.obtenerDatosFiscales(credenciales, solicitud).subscribe({
      //   next: (response: any) => {
      //     if (response.success && response.datosFiscales) {
      //       this._alertaService.info('Consulta exitosa');

      //       // Emitir los datos fiscales para que el componente padre pueda usarlos
      //       //            this.datosFiscalesRecibidos.emit(response.datosFiscales);

      //     } else {
      //       this._alertaService.warning(response.error || 'Contribuyente no encontrado');
      //       console.warn('Consulta no exitosa:', response);

      //       // Aún así emitir el evento para que el padre pueda tomar acción
      //       //            this.datosFiscalesRecibidos.emit(null);
      //     }
      //   },
      //   error: (err: any) => {
      //     // Manejo de errores específicos de AFIP
      //     const msg = err.error?.message || 'Error desconocido';
      //     const msg2 = err.error?.details.split(':') || err.error?.details;

      //     // arma mensaje
      //     this.atencionDialogoRef = this._matDialog.open(DipsDialogo, {
      //       width: '250px',
      //       enterAnimationDuration: '3000ms',
      //       exitAnimationDuration: '1500ms',

      //       data: {
      //         titulo: 'ARCA Informa',
      //         linea1: msg,
      //         linea2: msg2.length == 1 ? msg2[0] : msg2[2],
      //         linea3: msg2.length == 1 ? '' : msg2[1],
      //         btnAceptar: 'Entendido',
      //         btnCancela: '',
      //         unBoton: true
      //       }

      //     });

      //     // cuando cierra mensaje
      //     this.atencionDialogoRef.afterClosed().subscribe(respuesta => {

      //       if (!respuesta) {
      //         console.log("respuesta NO", respuesta)

      //       } else {
      //         console.log("respuesta OK", respuesta)
      //       }
      //     });

      //     // O actuar según el tipo
      //     // if (err.error?.errorCode === 'CERTIFICATE_EXPIRED') {
      //     //   this.router.navigate(['/admin/certificados']);
      //     // }
      //   }

      // });

    } catch (error: any) {
      console.error('Error al preparar la consulta:', error);
      this._alertaService.danger(error.message || 'Error al preparar la consulta');
      this.datosFiscalesRecibidos.emit(null);
    }
  }

  private async _obtenerUrlDescarga(ruta: string): Promise<string> {
    try {
      const storage = getStorage();
      const fileRef = ref(storage, ruta);
      const url = await getDownloadURL(fileRef);
      return url;
    } catch (error: any) {
      console.error('Error al obtener URL de descarga para la ruta:', ruta, error);

      if (error.code === 'storage/object-not-found') {
        throw new Error(`El archivo no existe en la ruta: ${ruta}`);
      } else if (error.code === 'storage/unauthorized') {
        throw new Error(`No tienes permisos para acceder al archivo: ${ruta}`);
      } else if (error.code === 'storage/unknown') {
        throw new Error(`Error desconocido al acceder al archivo: ${ruta}`);
      } else {
        throw new Error(`Error al obtener URL de descarga: ${error.message}`);
      }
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