import { Component } from '@angular/core';
import { Location } from '@angular/common';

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

//Datos
import { DipsUsuarioService } from '@serv/usuario/usuario.service';
import { Cuentas } from '@dbTabla/cuenta.model'
import { DipsUtils } from '@comun/utils'

import { Subject, takeUntil } from 'rxjs';

import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';

import { FileUploadModule } from '@iplab/ngx-file-upload';
import { NgxEditorModule } from 'ngx-editor';
import { es } from '@faker-js/faker';

@Component({
    selector: 'app-negocio-datos',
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
        FileUploadModule, 
        NgxEditorModule, 
        //AllProjectsComponent, 
       // RecentActivityComponent
       ],
    templateUrl: './negocio-datos.component.html',
    styleUrl: './negocio-datos.component.scss'
})
export class NegocioDatosComponent {

    cuentaDatos: any
    usuarioDatos: any

    dato!: Cuentas 

    datoGroup!: FormGroup

    constructor(
        //public themeService: CustomizerSettingsService,
        private _dipsUsuarioService: DipsUsuarioService,
        private _formBuilder: FormBuilder,
        private _location: Location
    ) {    }

  // -----------------------------------------------------------------------------------------------------
  //* Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        this.inicializaForm();

        //Traer datos
        this.dato = this._dipsUsuarioService.getCuenta

        console.log("DATOS", this.dato)
        //console.log("iva", this.dato.fiscal.iva)

        this.construyeForm();
    }

    private _retornaPagAnterior(){
        this._location.back();
    }

  // -----------------------------------------------------------------------------------------------------
  //* Metodos
  // -----------------------------------------------------------------------------------------------------

    inicializaForm(){
        this.datoGroup = new FormGroup({
            id: new FormControl(),
            nombre: new FormControl(),
            eslogan: new FormControl(),
            email: new FormControl(),
            fantasia: new FormControl(),
            foto: new FormControl(),

            // Direccion
            direccion: new FormGroup({
                calle: new FormControl(),
                ciudad: new FormControl(),
                provincia: new FormControl(),
                pais: new FormControl(),
                codPostal: new FormControl(),
                telefono: new FormControl(),
                web: new FormControl(),
            }),


            // Fiscal
            fiscal: new FormGroup({
                iva: new FormControl(),
                cuit: new FormControl(),
                ingBruto: new FormControl(),
                establecimiento: new FormControl(),
                sede: new FormControl(),
                inicioActividad: new FormControl(),
                percepcion: new FormControl(),
                retencion: new FormControl(),
            })

        });

    }

    construyeForm(){

        console.log("CONSTRUYE FORM", this.dato.fiscal?.iva)
 

        if (this.datoGroup){
            this.datoGroup.reset();
        }

        this.datoGroup = this._formBuilder.group({
            id: [this.dato.uid],
            nombre: [this.dato.nombre,[Validators.required, Validators.minLength(3)]],
            email: [this.dato.email, [Validators.required, Validators.email]],
            fantasia: [this.dato.fantasia],
            eslogan: [this.dato.eslogan],
            foto: [this.dato.foto],

            // Direccion
            direccion: this._formBuilder.group({
                calle: [this.dato.direccion?.calle ? this.dato.direccion.calle : null],
                ciudad: [this.dato.direccion?.ciudad ?  this.dato.direccion.ciudad : null],
                provincia: [this.dato.direccion?.provincia ? this.dato.direccion.provincia : null],
                pais: [this.dato.direccion?.pais ? this.dato.direccion.pais : null],
                codPostal: [this.dato.direccion?.codPostal ? this.dato.direccion.codPostal : null],
                telefono: [this.dato.direccion?.telefono ? this.dato.direccion.telefono : null],
                web: [this.dato.direccion?.web ? this.dato.direccion.web : null],
              }),

            // Fiscal
            fiscal: this._formBuilder.group({
                iva: [this.dato.fiscal?.iva ? this.dato.fiscal.iva : null],
                cuit: [this.dato.fiscal?.cuit ? this.dato.fiscal.cuit : null],
                ingBruto: [this.dato.fiscal?.ingBruto ? this.dato.fiscal.ingBruto : null],
                establecimiento: [this.dato.fiscal?.establecimiento ? this.dato.fiscal.establecimiento : null],
                sede: [this.dato.fiscal?.sede ? this.dato.fiscal.sede : null],
                inicioActividad: [this.dato.fiscal?.inicioActividad ? this.dato.fiscal.inicioActividad : null],
                percepcion: [this.dato.fiscal?.percepcion ? this.dato.fiscal.percepcion : null],
                retencion: [this.dato.fiscal?.retencion ? this.dato.fiscal.retencion : null],
            })    
        })

    }

  // -----------------------------------------------------------------------------------------------------
  //* Alta Baja y Modificacion
  // -----------------------------------------------------------------------------------------------------

    async salvaDato() {

        console.log("SALVA DATOS")
        let datos = this.datoGroup.getRawValue();

        datos.nombre = datos.nombre.trim()
        datos.email = datos.email.trim()
        datos.busqueda = DipsUtils.buscaNombreMail(datos.nombre, datos.email)

        this._dipsUsuarioService.salvaCuenta(datos)

        this._retornaPagAnterior() // volver a pagina anterior

    }

}