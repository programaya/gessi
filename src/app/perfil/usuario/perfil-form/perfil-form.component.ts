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
import { Equipo } from '@base/src/app/DBase/Modelos/cuenta.model';
import { DipsUtils } from '@comun/utils'
import { EquipoService } from '@base/src/app/DBase/firestore/equipo.service';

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
    datoUsuario!: Usuarios 
    datoEquipo!: Equipo 

    datoGroup!: FormGroup

    constructor(
        private _dipsUsuarioService: DipsUsuarioService,
        private _formBuilder: FormBuilder,
        private _location: Location,
        private _equipoService: EquipoService
    ) {

//        this._unsubscribeAll = new Subject();
    }


  // -----------------------------------------------------------------------------------------------------
  //* Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        this.inicializaForm();

        //Traer datos
        this.datoUsuario = this._dipsUsuarioService.getUsuario
        console.log("DATOS Usuario", this.datoUsuario)

        // Lecturas de Datos
        const token = this.datoUsuario?.token;
        console.log("TOKEN", token)
        if (token) {

            this._equipoService.obtenerEquipo(token).subscribe(equipo => {
                console.log("DATOS Equipo", equipo)
                if (equipo) {
                    this.datoEquipo = equipo;
                    this.construyeForm();
                }
            });
            console.log("DATOS Equipo", this.datoEquipo)
        }  
        
    }

  // -----------------------------------------------------------------------------------------------------
  //* Metodos
  // -----------------------------------------------------------------------------------------------------

    inicializaForm(){
        this.datoGroup = new FormGroup({
    //        id: new FormControl(),
            nombre: new FormControl(),
            email: new FormControl(),
            telefono: new FormControl(),
            calle: new FormControl(),
            ciudad: new FormControl(),
            provincia: new FormControl(),
            pais: new FormControl(),
            codPostal: new FormControl(),        
            //foto: new FormControl(),
            rol: new FormControl(),
            sucursal: new FormControl(), 
        });

    }

    construyeForm(){

        if (this.datoGroup){
        this.datoGroup.reset();
        }

        this.datoGroup = this._formBuilder.group({
    //        id: [this.dato.uid],
            nombre: [this.datoEquipo.nombre],
            email: [this.datoEquipo.email, [Validators.required, Validators.email]],
            telefono: [this.datoEquipo.direccion?.telefono],
            calle: [this.datoEquipo.direccion?.calle],
            ciudad: [this.datoEquipo.direccion?.ciudad],
            provincia: [this.datoEquipo.direccion?.provincia],
            pais: [this.datoEquipo.direccion?.pais],
            codPostal: [this.datoEquipo.direccion?.codPostal],        

            //foto: [this.datoEquipo.foto],
            rol: [this.datoEquipo.rol],
            sucursal: [this.datoEquipo.sucursal],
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

        // Usuarios ============================
        const datosUsuario = {
            nombre: datos.nombre.trim(),
            email: datos.email.trim(),
            busqueda: DipsUtils.buscaNombreMail(datos.nombre, datos.email)
        }

        console.log("DATOS A INGRESAR de Usuario", datosUsuario)

        this._dipsUsuarioService.salvaUsuario(datosUsuario)

        // Equipo ============================
        const datosEquipo = {
            ...this.datoEquipo, // Copia todas las propiedades existentes
            nombre: datos.nombre.trim(),
            email: datos.email.trim(),
           
            direccion: {
                calle: datos.calle,
                ciudad: datos.ciudad,
                provincia: datos.provincia,
                pais: datos.pais,
                codPostal: datos.codPostal,
                telefono: datos.telefono,
            },

        }
        
        console.log("DATOS A INGRESAR de Equipo", datosEquipo)
        this._equipoService.guardarEquipo(datosEquipo)

        this._retornaPagAnterior() // volver a pagina anterior

    }

}