// import { Component, OnInit, ViewChild } from '@angular/core';
// import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { Component, ElementRef, inject, Inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser, NgIf, Location, CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { RouterLink } from '@angular/router';
import { FileUploadModule } from '@iplab/ngx-file-upload';
import { NgxEditorModule, Validators } from 'ngx-editor';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

export interface ItemFactura {
  cantidad: number;
  descripcion: string;
  importeUnitario: number;
  importeTotal: number;
}

@Component({
  selector: 'app-factura-forma',
  templateUrl: './factura-forma.component.html',
  styleUrls: ['./factura-forma.component.scss'],
  imports: [
    RouterLink, 
    ReactiveFormsModule, 
    FileUploadModule, 
    NgxEditorModule, 
    NgIf,
    
    // Material
    MatCardModule, 
    MatMenuModule, 
    MatButtonModule, 
    MatTableModule, 
    MatPaginatorModule, 
    MatSortModule,
    MatCheckboxModule, 
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatIcon,
    MatSort,
    ReactiveFormsModule, 
    FormsModule, 
    FormsModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatSelectModule, 
    MatDatepickerModule, 
    MatNativeDateModule, 
    CommonModule,
    MatIconModule
  ],
})
export class FacturaFormaComponent implements OnInit {

  // Elementos para usar con enter y posicionamiento de campo
  @ViewChild("cmpCodigo", {static: true}) cmpCodigo!: ElementRef;
  @ViewChild("cmpCantidad", {static: true}) cmpCantidad!: ElementRef;
  @ViewChild("cmpUnitario", {static: true}) cmpUnitario!: ElementRef;


  @ViewChild('formDirective') formDirective: any;

  facturaForm: FormGroup;
  displayedColumns: string[] = ['cantidad', 'descripcion', 'importeUnitario', 'importeTotal', 'acciones'];
  dataSource = new MatTableDataSource<ItemFactura>([]);

  total: number = 0;

  flagLectorBarra: boolean = true; // activa y desactiva el scanner
  flagScanner: boolean = true;   // el aparato no esta presente

  edicion: boolean = true;

  constructor(private fb: FormBuilder) {
    this.facturaForm = this.fb.group({
      codigo: ['', Validators.required],
      // cantidad: [1, [Validators.required, Validators.min(1)]],
      // importe: [0, [Validators.required, Validators.  .min(0.01)]]
      cantidad: [1, [Validators.required]],
      unitario: [0, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.calcularTotal();
  }

  /**
   * onEnter
   * @param campo 
   * @param event 
   * Acciones a realizar cuando se pulsa enter
   */
  onEnter(campo: any, event: any){

    // event.stopPropagation();
    // this.pantallaParametros();

    // // INGRESO
    // if (!this.edicion) {

    //   switch (campo) {
    //     case 'codigo':
    //       if (this.flagLectorBarra){  // lector de barras
    //         this.cmpCodigo.nativeElement.blur();
    //       } else {
    //         this.cmpCantidad.nativeElement.focus();

    //       }
    //       break;

    //     case 'cantidad':
    //       if (this.flagServicio) { // es un servicio
    //         this.cmpUnitario.nativeElement.focus();

    //       } else {  // es un producto
    //         this.procesaItem()
    //       }
    //       break;

    //     case 'unitario':
    //       this.procesaItem();

    //       break;

    //   }

    // // EDICION
    // } else {

    //   switch (campo) {
    //     case 'codigo':
    //       break;

    //     case 'cantidad':
    //       if (this.flagServicio) { // es un servicio
    //         this.cmpUnitario.nativeElement.focus();

    //       } else {  // es un producto
    //         this.procesaItem()
    //       }
    //       break;

    //     case 'unitario':
    //       this.procesaItem();

    //       break;

    //   }

  }

  // -----------------------------------------------------------------------------------------------------
  // @ funciones durante la Edicion
  // -----------------------------------------------------------------------------------------------------

  /**
   * toggleBarra
   * @param event
   * activa y desactiva el scanner del lector de barras 
   */
  toggleBarra(event: any){
    event.stopPropagation();

    this.flagLectorBarra = !this.flagLectorBarra;
    this.cmpCodigo.nativeElement.focus();
  }

  /**
   * cierraEditar
   * cierra la edicion sin modificar ningun renglon
   */
  cierraEditar(){

    // this._factItemsServ.setEditaItem(0);
    // this.edicion = false;
    
  }

  /** borraItem
   * elimina el item seleccionado en la edicion
   */
  borraItem(){

    // const posicion = this.posicionItem + 1;

    // this.confirmaBorrado = this._matDialog.open(DipsConfirmDialogComponent, {
    //   disableClose: false
    // } );

    // this.confirmaBorrado.componentInstance.confirmMessage = 'Está seguro que quiere borrar?';

    // this.confirmaBorrado.afterClosed().subscribe(respuesta => {
    //     if ( respuesta ) {

    //       this._factItemsServ.borraItem(posicion);
    //     }

    //     this.confirmaBorrado = null;
    //     this.cierraEditar();

    // });
    
  }



  // ============================================

  agregarItem(): void {
    if (this.facturaForm.invalid) return;

    const formValue = this.facturaForm.value;
    const cantidad = formValue.cantidad;
    const importe = formValue.importe;
    const importeTotal = cantidad * importe;

    const nuevoItem: ItemFactura = {
      cantidad,
      descripcion: formValue.descripcion,
      importeUnitario: importe,
      importeTotal
    };

    // Agregar al listado
    const data = this.dataSource.data;
    data.push(nuevoItem);
    this.dataSource.data = data;

    // Actualizar total
    this.calcularTotal();

    // Resetear formulario
    this.formDirective.resetForm();
    this.facturaForm.reset({
      cantidad: 1,
      importe: 0
    });
  }

  eliminarItem(index: number): void {
    const data = this.dataSource.data;
    data.splice(index, 1);
    this.dataSource.data = data;
    this.calcularTotal();
  }

  calcularTotal(): void {
    this.total = this.dataSource.data
      .reduce((acc, item) => acc + item.importeTotal, 0);
  }
}