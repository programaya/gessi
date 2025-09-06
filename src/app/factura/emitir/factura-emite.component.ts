// import { Component, OnInit, ViewChild } from '@angular/core';
// import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';

import { Component, inject, Inject, OnInit, PLATFORM_ID, ViewChild } from '@angular/core';
import { isPlatformBrowser, NgIf, Location } from '@angular/common';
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
import { MatIcon } from '@angular/material/icon';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

import { FacturaFormaComponent } from "./forma/factura-forma.component";
import { FacturaDetalleComponent } from "./detalle/factura-detalle.component";


export interface ItemFactura {
  cantidad: number;
  descripcion: string;
  importeUnitario: number;
  importeTotal: number;
}

@Component({
  selector: 'app-factura',
  templateUrl: './factura-emite.component.html',
  styleUrls: ['./factura-emite.component.scss'],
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
    MatIcon,
    FacturaFormaComponent,
    FacturaDetalleComponent
  ],
})
export class FacturacionComponent implements OnInit {
  @ViewChild('formDirective') formDirective: any;

  facturaForm: FormGroup;
  displayedColumns: string[] = ['cantidad', 'descripcion', 'importeUnitario', 'importeTotal', 'acciones'];
  dataSource = new MatTableDataSource<ItemFactura>([]);

  total: number = 0;

  constructor(private fb: FormBuilder) {
    this.facturaForm = this.fb.group({
      descripcion: ['', Validators.required],
      // cantidad: [1, [Validators.required, Validators.min(1)]],
      // importe: [0, [Validators.required, Validators.  .min(0.01)]]
      cantidad: [1, [Validators.required]],
      importe: [0, [Validators.required]]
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