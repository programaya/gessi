import { Component, Inject, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { Location, NgFor, NgIf } from '@angular/common';

import { FormBuilder, 
         FormControl, 
         FormGroup, 
         FormsModule, 
         ReactiveFormsModule, 
         Validators } from '@angular/forms';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';

//Datos
import { DipsUsuarioService } from '@serv/usuario/usuario.service';


import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

//import { CustomizerSettingsService } from '../../customizer-settings/customizer-settings.service';

import { FileUploadModule } from '@iplab/ngx-file-upload';
import { NgxEditorModule } from 'ngx-editor';
import { es } from '@faker-js/faker';
import { isEqual } from 'lodash';
// import { AlertaService } from '@serv/alerta/dips-alerta.service';
// import { responsables } from '@base/src/app/common/service/afip/afip.interfase';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

//import { AllProjectsComponent } from' '@base/src/app/common/service/alerta/dips-alerta.service';

@Component({
    selector: 'app-sucursales-datos',
    imports: [
    MatCardModule,
    MatButtonModule,
    MatMenuModule,
    ReactiveFormsModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    FileUploadModule,
    NgxEditorModule,
    NgFor,
    NgIf,
],
    templateUrl: './sucursales-datos.component.html',
    styleUrl: './sucursales-datos.component.scss'
})
export class SucursalesDatosComponent  implements OnInit, OnDestroy{

    //cuentaDatos: any
    //dato!: Cuentas 
    datoGroup!: FormGroup
    // cuentaDatos: any
    // cuentaDatosOriginal: any

    // // IVA
    // ivaSeleccionado: any
    // responsables: any = responsables

    // Datos
    sucursalNombre: String = ''
    sucursalPuntoVenta: number = 0

    private _unsubscribeAll = new Subject<void>();

    constructor(
        public dialogRef: MatDialogRef<SucursalesDatosComponent>,
        @Inject(MAT_DIALOG_DATA) private _dato: any,
         
        //public themeService: CustomizerSettingsService,
//        private _usuarioService: DipsUsuarioService,
        private _formBuilder: FormBuilder,
//        private _location: Location,
        // private _alerta: AlertaService
    ) { 
        if (this._dato) {
            this.sucursalNombre = this._dato.nombre
            this.sucursalPuntoVenta = this._dato.puntoVenta
        }
    }

    // -----------------------------------------------------------------------------------------------------
    //* Ciclo de Vida
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        this.inicializaForm();

        this.construyeForm();

    }

    ngOnDestroy(): void {

        // Datos invalidos
        if (this.datoGroup.invalid) {

//            const cuitControl = this.datoGroup.get('fiscal.cuit'); // Asegúrate de que el nombre del control sea 'cuit'

            // Verificar si hay campos requeridos vacíos (prioridad más alta)
            const hasRequiredErrors = Object.keys(this.datoGroup.controls).some(key => {
                const control = this.datoGroup.get(key);
                return control?.hasError('required') && control?.touched; // o solo control?.invalid si no te importa touched
            });

            if (hasRequiredErrors) {
                // Mostrar mensaje genérico si faltan campos obligatorios
 //               this._alerta.danger("Faltan datos obligatorios de la Empresa", "", 5000, true);

            } //else if (cuitControl?.hasError('cuitInvalid')) {
            //     // Si no hay requireds, pero el CUIT es inválido → mostrar mensaje específico
            //     const message = cuitControl.getError('message') || 'CUIT inválido';
            //     this._alerta.danger(message, "", 5000, true);

            // } else {
            //     // Otros errores no manejados (opcional)
            //     this._alerta.danger("Hay errores en el formulario", "", 5000, true);
            // }
        }

        // Si hay cambios, salvar
        // if (this._hayCambios()) {
        //     console.log('Hay cambios - Negocio Datos', this.cuentaDatos);
        //     this._usuarioService.salvaCuenta(this.cuentaDatos) // salvaCuenta    
        // }

        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // private _retornaPagAnterior(){
    //     this._location.back();
    // }

    // -----------------------------------------------------------------------------------------------------
    //* Metodos
    // -----------------------------------------------------------------------------------------------------

    inicializaForm(){
        this.datoGroup = new FormGroup({
            nombre: new FormControl(),
            puntoVenta: new FormControl(),
        });

    }

    construyeForm(){

        if (this.datoGroup){
            this.datoGroup.reset();
        }

        // Construye el formulario
        this.datoGroup = this._formBuilder.group({
            nombre: [{ value: this.sucursalNombre, disabled: true }, [Validators.required]],
            puntoVenta: [this.sucursalPuntoVenta, [Validators.required]] 

        })

    }

    salvaDato() {
        let datos = this.datoGroup.getRawValue();

        this.dialogRef.close(datos)

    }

    cancelar() {
        this.dialogRef.close()
    }


}
