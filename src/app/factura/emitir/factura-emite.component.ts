import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { FileUploadModule } from '@iplab/ngx-file-upload';
import { NgxEditorModule } from 'ngx-editor';
import { NgIf } from '@angular/common';

// Material - AGREGA MatDialogModule aquí
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';

// Componentes propios
import { FacturaFormaComponent } from "./forma/factura-forma.component";
import { FacturaDetalleComponent } from "./detalle/factura-detalle.component";
import { FacturarBotonComponent } from './facturar/facturar-boton.component';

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
    MatPaginatorModule,
    MatSortModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatIconModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,

    // Componentes propios
    FacturaFormaComponent,
    FacturaDetalleComponent,
    FacturarBotonComponent
  ],
})
export class FacturacionComponent implements OnInit {

  constructor() { }

  ngOnInit(): void { }
}