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
    selector: 'app-invitacion',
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
    templateUrl: './invitacion.component.html',
    styleUrl: './invitacion.component.scss'
})
export class InvitacionComponent  implements OnInit, OnDestroy{

    datoGroup!: FormGroup

    // Datos
    nombre: string = ''
    email: String = ''

    private _unsubscribeAll = new Subject<void>();

    constructor(
        public dialogRef: MatDialogRef<InvitacionComponent>,
        @Inject(MAT_DIALOG_DATA) private _dato: any,
         
        private _formBuilder: FormBuilder,

    ) { 
        if (this._dato) {
            this.nombre = this._dato.nombre
            this.email = this._dato.email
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

        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    //* Metodos
    // -----------------------------------------------------------------------------------------------------

    inicializaForm(){
        this.datoGroup = new FormGroup({
            nombre: new FormControl(),
            email: new FormControl(),
        });

    }

    construyeForm(){

        if (this.datoGroup){
            this.datoGroup.reset();
        }

        // Construye el formulario
        this.datoGroup = this._formBuilder.group({
            nombre: [this.nombre, [Validators.required]],
            email: [this.email, [Validators.required, Validators.email]],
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
