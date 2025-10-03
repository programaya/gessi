import { Component, inject, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, NgIf, Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';

import { FileUploadModule, FileUploadValidators } from '@iplab/ngx-file-upload';
import { NgxEditorModule, Editor, Toolbar } from 'ngx-editor';

//Datos
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { Usuarios } from '@base/src/app/DBase/Modelos/cuenta.model';
import { DipsUtils } from '@comun/utils'

@Component({
    selector: 'app-edit-perfil',
    imports: [
        ReactiveFormsModule, 
        FileUploadModule, 
        NgxEditorModule, 
        
        // Material
        MatCardModule, 
        MatMenuModule, 
        MatButtonModule, 
        FormsModule, 
        MatFormFieldModule, 
        MatInputModule, 
        MatSelectModule, 
        MatDatepickerModule, 
        MatNativeDateModule, 

    ],
    templateUrl: './perfil-form.component.html',
    styleUrl: './perfil-form.component.scss'
})
export class PerfilUsuarioDatosComponent {

    //variables
    id: any
    dato!: Usuarios 

    datoGroup!: FormGroup

    constructor(
        private _dipsUsuarioService: DipsUsuarioService,
        private _formBuilder: FormBuilder,
        private _location: Location
    ) {

//        this._unsubscribeAll = new Subject();
    }


  // -----------------------------------------------------------------------------------------------------
  //* Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        this.inicializaForm();

        //Traer datos
        this.dato = this._dipsUsuarioService.getUsuario

        

        console.log("DATOS", this.dato)

        this.construyeForm();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Metodos
  // -----------------------------------------------------------------------------------------------------

    inicializaForm(){
        this.datoGroup = new FormGroup({
            id: new FormControl(),
            nombre: new FormControl(),
            email: new FormControl(),
            telefono: new FormControl(),
            calle: new FormControl(),
            ciudad: new FormControl(),
            provincia: new FormControl(),
            pais: new FormControl(),
            codPostal: new FormControl(),        
            foto: new FormControl(),
            rol: new FormControl(),
            sucursal: new FormControl(), 
        });

    }

    construyeForm(){

        if (this.datoGroup){
        this.datoGroup.reset();
        }

        this.datoGroup = this._formBuilder.group({
            id: [this.dato.uid],
            nombre: [this.dato.nombre],
            email: [this.dato.email, [Validators.required, Validators.email]],
            telefono: [this.dato.direccion?.telefono],
            calle: [this.dato.direccion?.calle],
            ciudad: [this.dato.direccion?.ciudad],
            provincia: [this.dato.direccion?.provincia],
            pais: [this.dato.direccion?.pais],
            codPostal: [this.dato.direccion?.codPostal],        

            foto: [this.dato.foto],
            rol: [this.dato.rol],
            sucursal: [this.dato.sucursal],
        })

    }

    private _retornaPagAnterior(){
        this._location.back();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Alta Baja y Modificacion
  // -----------------------------------------------------------------------------------------------------

    async salvaDato() {
        let datos = this.datoGroup.getRawValue();

        datos.nombre = datos.nombre.trim()
        datos.email = datos.email.trim()
        datos.busqueda = DipsUtils.buscaNombreMail(datos.nombre, datos.email)

        console.log("DATOS A INGRESAR", datos)

        this._dipsUsuarioService.salvaUsuario(datos)

        this._retornaPagAnterior() // volver a pagina anterior

    }

}