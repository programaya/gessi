import { Component, 
    ViewChildren, 
    QueryList, 
    OnInit, 
    OnDestroy, 
    inject, 
    Inject, 
    PLATFORM_ID } from '@angular/core';

import { map, Observable, startWith } from 'rxjs';
import { isPlatformBrowser, NgIf, Location } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

// Material
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';

import { RouterLink, ActivatedRoute } from '@angular/router';
import { FileUploadModule, FileUploadValidators } from '@iplab/ngx-file-upload';
import { NgxEditorModule, Editor, Toolbar, Validators } from 'ngx-editor';

//Datos
import { Producto  } from '@dbTabla/producto.model'
import { ProductoService } from '@dbIx/producto.service'
import { SyncService } from '@dbSync/sync.service'
import { faker } from '@faker-js/faker';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { ProductosFormService } from '../productos.form.service';

@Component({
selector: 'app-tab-gral-product',
standalone: true,
imports: [
   RouterLink, 
   ReactiveFormsModule, 
   FileUploadModule, 
   NgxEditorModule, 
   NgIf,
   
   // Material
   MatTabsModule,
   MatCardModule, 
   // MatMenuModule, 
   MatButtonModule, 
   FormsModule, 
   MatFormFieldModule, 
   // MatInputModule, 
   MatSelectModule, 
   // MatDatepickerModule, 
   // MatNativeDateModule, 

],
templateUrl: './productos-form-gral.component.html',
styleUrl: './productos-form-gral.component.scss'
})

export class ProductosFormGralComponent {

//@ViewChildren('tabForm') tabForms!: QueryList<any>;
//allFormsValid$!: Observable<boolean>;


//variables
// id: any
// datoNuevo: Boolean = true
// tituloVentana: any

datoGroup!: FormGroup
datos: any


//private _unsubscribeAll: Subject<any>;

//#dbService = inject(NgxIndexedDBService);
#formService = inject(ProductosFormService)

constructor(
   //@Inject(PLATFORM_ID) private platformId: Object,
   // private _route: ActivatedRoute,
   // private _productoDB: ProductoService,
   // private _syncService: SyncService,
//      private _dbService: NgxIndexedDBService,
   private _formBuilder: FormBuilder,
//       private _location: Location
) {

   //this._unsubscribeAll = new Subject();

   this.datos = this.#formService.getProducto()

   console.log("DATOS en GENERAL", this.datos)
   console.log("TIPO en GENERAL", this.datos.tipo)


}

// -----------------------------------------------------------------------------------------------------
//* Ciclo de Vida
// -----------------------------------------------------------------------------------------------------

ngOnInit(): void {

   this.inicializaForm();

   this.construyeForm();

   this.datoGroup.valueChanges.subscribe(value => {
         console.log("cambio en form GRAL", value);

      // this.dataService.updateData({ tab2: value });
     });

   // asigna valor de id
   //this.id = this._route.snapshot.params['id']

//    console.log("ingreso form", this.id)

   // if (isPlatformBrowser(this.platformId)) {
   //     // Initialize the editor only in the browser
   //     //this.editor = new Editor();
   // }

   //this.inicializaForm();

   //Traer datos


       // Observar el estado de todos los formularios
   // this.allFormsValid$ = this.tabForms.changes.pipe(
   //         startWith(this.tabForms),
   //         map(forms => forms.toArray()),
   //         map(formComponents => formComponents.every((comp: any) => comp.form.valid))
   //     );


}

ngOnDestroy(): void {
   // if (isPlatformBrowser(this.platformId) && this.editor) {
   //     this.editor.destroy();
   // }

   // Unsubscribe from all subscriptions
   // this._unsubscribeAll.next();
   // this._unsubscribeAll.complete();
}

// -----------------------------------------------------------------------------------------------------
//* Metodos
// -----------------------------------------------------------------------------------------------------

inicializaForm(){

   this.datoGroup = new FormGroup({
      tipo: new FormControl(),
 
   });

}

construyeForm(){

   if (this.datoGroup){
      this.datoGroup.reset();
   }

   this.datoGroup = this._formBuilder.group({
      tipo: [this.datos.tipo || '', Validators.required]
   });

}


// -----------------------------------------------------------------------------------------------------
//* Alta Baja y Modificacion
// -----------------------------------------------------------------------------------------------------

// onSave() {
//     if (this.allFormsValid$) {
//     console.log('Guardando datos...');
//     // Aquí puedes tomar los datos de cada formulario o del servicio
//     }
// }


}