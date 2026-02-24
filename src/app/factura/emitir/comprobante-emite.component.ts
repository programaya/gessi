// facturas/emitir/comprobante-emite.component.ts
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
import { ComprobanteFormaComponent } from "./forma/comprobante-forma.component";
import { ComprobanteDetalleComponent } from "./detalle/comprobante-detalle.component";
import { ComprobanteProcesarComponent } from './procesar/comprobante-procesar.component';
import { ComprobanteEstadoService } from '../services/comprobante-estado.service';
import { Subscription } from 'rxjs';

// Constante de mapeo
import { TIPOS_COMPROBANTE, TipoComprobanteKey } from '../services/tipo-comprobante'

@Component({
  selector: 'app-comprobante-emite',
  templateUrl: './comprobante-emite.component.html',
  styleUrls: ['./comprobante-emite.component.scss'],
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
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,

    // Componentes propios
    ComprobanteFormaComponent,
    ComprobanteDetalleComponent,
    ComprobanteProcesarComponent
  ],
})
export class ComprobanteEmiteComponent implements OnInit, OnDestroy {

  #route = inject(ActivatedRoute);
  #comprobanteEstado = inject(ComprobanteEstadoService);
  #subscriptions = new Subscription();

  comprobante: string = '';


  constructor() { }

  ngOnInit(): void {
    // ✅ Escucha cambios reactivos en el parámetro 
    const routeSub = this.#route.paramMap.subscribe((params: any) => {

      const tipo = params.get('tipo') || '';
      this.#comprobanteEstado.setTipo(tipo);

      // ✅ Asigna nombre legible a variable local para la vista
      this.comprobante = this._getNombreComprobante(tipo);

    });

    this.#subscriptions.add(routeSub);
  }

  ngOnDestroy(): void {
    // ✅ Limpieza de suscripciones para evitar memory leaks
    this.#subscriptions.unsubscribe();
  }

  /**
   * Mapea código de comprobante a nombre legible
   * @param codigo - Código de una letra (F, C, D, O, P)
   * @returns Nombre descriptivo o el mismo código si no está mapeado
   */
  private _getNombreComprobante(codigo: string): string {
    return TIPOS_COMPROBANTE[codigo as TipoComprobanteKey] || codigo;
  }
}