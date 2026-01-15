// app/emitir/detalle/factura-detalle.component.ts
import { Component, OnInit } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { NgIf, NgFor, CurrencyPipe, CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FactItemsService } from '../../services/items.service';

@Component({
  selector: 'app-factura-detalle',
  templateUrl: './factura-detalle.component.html',
  styleUrls: ['./factura-detalle.component.scss'],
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
    MatInputModule
  ],
})
export class FacturaDetalleComponent implements OnInit {
  displayedColumns: string[] = ['cantidad', 'descripcion', 'importeUnitario', 'importeTotal', 'acciones'];
  dataSource = new MatTableDataSource<any>([]);

  constructor(private itemsService: FactItemsService) { }

  ngOnInit(): void {
    console.log('FacturaDetalleComponent iniciado');
    // Aseguramos que el dataSource está inicializado
    this.dataSource.data = [];

    // Suscribirse a los cambios en los items
    this.itemsService.getItems().subscribe(items => {
      console.log('Items recibidos en detalle:', items);
      this.dataSource.data = [...items];
    });
  }

  eliminarItem(index: number): void {
    console.log('Eliminando item en índice:', index);
    this.itemsService.borraItem(index);
  }
}