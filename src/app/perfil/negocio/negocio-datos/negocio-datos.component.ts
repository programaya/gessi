import { Component, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { Location, NgFor } from '@angular/common';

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

import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

import { CustomizerSettingsService } from '../../../customizer-settings/customizer-settings.service';

import { FileUploadModule } from '@iplab/ngx-file-upload';
import { NgxEditorModule } from 'ngx-editor';
import { es } from '@faker-js/faker';
import { isEqual } from 'lodash';
import { AlertaService } from '@serv/alerta/dips-alerta.service';
import { responsables } from '@base/src/app/common/service/afip/afip.interfase';
//import { AllProjectsComponent } from' '@base/src/app/common/service/alerta/dips-alerta.service';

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
        NgFor
        //AllProjectsComponent, 
       // RecentActivityComponent
       ],
    templateUrl: './negocio-datos.component.html',
    styleUrl: './negocio-datos.component.scss'
})
export class NegocioDatosComponent  implements OnInit, OnDestroy{

    cuentaDatos: any
    dato!: Cuentas 
    datoGroup!: FormGroup

    // IVA
    ivaSeleccionado: any
    responsables: any = responsables

    private _unsubscribeAll = new Subject<void>();

    constructor(
        //public themeService: CustomizerSettingsService,
        private _dipsUsuarioService: DipsUsuarioService,
        private _formBuilder: FormBuilder,
        private _location: Location,
        private _alerta: AlertaService
    ) {    }

  // -----------------------------------------------------------------------------------------------------
  //* Ciclo de Vida
  // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {

        this.inicializaForm();

        //Traer datos
        this.dato = this._dipsUsuarioService.getCuenta

        this.construyeForm();

        // Suscribirse a los cambios del formulario
        this.datoGroup.valueChanges
            .pipe(
                takeUntil(this._unsubscribeAll),
                debounceTime(300), // Espera 300ms después del último cambio
                distinctUntilChanged((prev, curr) => isEqual(prev, curr)) // Solo emite si el valor es diferente
            )
            .subscribe(formData => {
                console.log('Formulario cambió:', formData);
                this._dipsUsuarioService.setCuenta(formData);
            });
    
    }

    ngOnDestroy(): void {

        // Datos invalidos
        if (this.datoGroup.invalid) {
            this._alerta.danger("Faltan datos obligatorios de la Empresa", "error", 6000, true)
        }  

        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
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

        console.log("FECHA FORM", DipsUtils.formatoFecha(this.dato.fiscal?.inicioActividad ? this.dato.fiscal.inicioActividad : null))
 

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
                inicioActividad: [DipsUtils.formatoFecha(this.dato.fiscal?.inicioActividad ? this.dato.fiscal.inicioActividad : null)],
                percepcion: [this.dato.fiscal?.percepcion ? this.dato.fiscal.percepcion : null],
                retencion: [this.dato.fiscal?.retencion ? this.dato.fiscal.retencion : null],
            })    
        })

    }

    onIvaChange(event: any) {
        console.log('IVA seleccionado:', event);
        
    }


}