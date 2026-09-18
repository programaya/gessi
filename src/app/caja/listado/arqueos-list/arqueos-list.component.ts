import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
// Nota: Asegúrate de que el import sea 'Caja' (la interfaz) y no 'Cajas',
// o ajusta el nombre según tu archivo de modelo real.
import { Caja } from '@base/src/app/DBase/Modelos/caja.model';
import { CustomizerSettingsService } from '@base/src/app/perfil/customizer-settings/customizer-settings.service';
import { Router } from '@angular/router';
import { NgxIndexedDBService } from 'ngx-indexed-db';

@Component({
    selector: 'app-arqueos-list',
    standalone: true,
    imports: [
        MatCardModule,
        MatMenuModule,
        MatButtonModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatTooltipModule,
        DatePipe,
        DecimalPipe // Útil para formatear con separadores de miles y decimales
    ],
    templateUrl: './arqueos-list.component.html',
    styleUrls: ['./arqueos-list.component.scss']
})
export class ArqueosListComponent implements OnInit, AfterViewInit {

    #dbService = inject(NgxIndexedDBService);
    private router = inject(Router);

    // Se actualizan las columnas para mostrar los totales calculados
    displayedColumns: string[] = ['fechaApertura', 'fechaCierre', 'totales', 'gastos'];

    dataSource = new MatTableDataSource<Caja>();

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    constructor(
        public themeService: CustomizerSettingsService
    ) { }

    ngOnInit(): void {
        this.#dbService.getAll<Caja>('caja').subscribe(
            (cajas) => {
                // 1. Filtramos únicamente las cajas cerradas
                const cajasCerradas = cajas.filter(caja => caja.cerrada === true);

                // 2. Ordenamos en forma inversa (descendente) por fechaApertura
                cajasCerradas.sort((a, b) => {
                    const fechaA = a.fechaApertura ? new Date(a.fechaApertura).getTime() : 0;
                    const fechaB = b.fechaApertura ? new Date(b.fechaApertura).getTime() : 0;
                    return fechaB - fechaA; // Descendente: lo más reciente primero
                });

                // 3. Asignamos el array filtrado y ordenado a la tabla
                this.dataSource.data = cajasCerradas;

                // 4. Vinculamos paginación y ordenamiento
                this.dataSource.paginator = this.paginator;
                this.dataSource.sort = this.sort;

                // 5. Sincronizamos el estado visual del MatSort con el ordenamiento aplicado
                if (this.sort) {
                    this.sort.active = 'fechaApertura';
                    this.sort.direction = 'desc';
                }
            }
        );
    }

    ngAfterViewInit() {
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
    }

    // ========================================================================
    //* Funciones
    // ========================================================================

    /**
     * Calcula la suma de todos los valores numéricos dentro del objeto totales.
     */
    public calcularTotalTotales(totales: Caja['totales']): number {
        if (!totales) {
            return 0;
        }
        return Object.values(totales).reduce(
            (suma: number, valor: any) => suma + (Number(valor) || 0),
            0
        );
    }

    /**
     * Calcula la suma de los montos de todos los gastos en el array.
     */
    public calcularTotalGastos(gastos: Caja['gastos']): number {
        if (!gastos || !Array.isArray(gastos)) {
            return 0;
        }
        return gastos.reduce(
            (suma: number, gasto: any) => suma + (Number(gasto.monto) || 0),
            0
        );
    }

    public editarArqueo(id: string): void {
        this.router.navigate(['caja/arqueo', id]);
    }
}