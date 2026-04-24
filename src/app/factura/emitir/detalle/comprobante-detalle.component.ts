// app/factura/emitir/detalle/comprobante-detalle.component.ts
import { Component, OnInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { NgIf, NgFor, CurrencyPipe, CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CompItemsService } from '../../services/comprobante-items.service';
import { NgxWebTourModule } from '@abbasmgz/ngx-web-tour';

@Component({
  selector: 'app-comprobante-detalle',
  templateUrl: './comprobante-detalle.component.html',
  styleUrls: ['./comprobante-detalle.component.scss'],
  imports: [
    CommonModule,
    NgIf,
    NgFor,
    CurrencyPipe,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    NgxWebTourModule
  ],
})
export class ComprobanteDetalleComponent implements OnInit {
  displayedColumns: string[] = ['cantidad', 'descripcion', 'importeUnitario', 'importeTotal', 'acciones'];
  dataSource = new MatTableDataSource<any>([]);

  constructor(private itemsService: CompItemsService) { } // Asegúrate de inyectar FactItemsService

  ngOnInit(): void {
    console.log('FacturaDetalleComponent iniciado');
    this.dataSource.data = [];

    this.itemsService.getItems().subscribe(items => {
      console.log('Items recibidos en detalle:', items);
      this.dataSource.data = [...items];
    });
  }

  eliminarItem(index: number): void {
    console.log('Eliminando item en índice:', index);
    this.itemsService.borraItem(index);
  }

  // Nueva función para editar un item
  editarItem(index: number): void {
    console.log('Editando item en índice:', index);
    const items = this.itemsService.getItemsArray(); // Obtenemos el array actual
    if (index >= 0 && index < items.length) {
      const item = { ...items[index] }; // Copiamos el item para no mutar directamente el del servicio
      console.log('Item a editar emitido:', item, 'en índice:', index); // Log para verificar
      // Notificamos al componente de forma que debe editar este item
      // Pasamos el índice también para poder actualizarlo posteriormente
      this.itemsService.editarItemSubject.next({ item, index }); // Usamos el Subject del servicio
    } else {
      console.error('Índice de item fuera de rango para editar:', index);
    }
  }
}