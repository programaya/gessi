/** Comprueba que el filtrado y el orden se aplican antes de paginar. */
import { of } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ProductoService } from '@dbIx/producto.service';
import { CsvService } from '../../csv.service';
import { ValidacionProductosComponent } from './validacion-productos.component';

describe('ValidacionProductosComponent', () => {
    it('en confirmación muestra las filas incluidas con lápiz y abre su consulta', async () => {
        await TestBed.configureTestingModule({
            imports: [ValidacionProductosComponent],
            providers: [
                provideNoopAnimations(),
                { provide: ProductoService, useValue: { getAllProductos: () => of([]) } },
                { provide: CsvService, useValue: { leerFilas: async () => [
                    { linea: 1, valores: ['sku', 'nombre'] },
                    { linea: 2, valores: ['A', 'Incluido'] },
                    { linea: 3, valores: ['B', 'Excluido'] }
                ] } }
            ]
        }).compileComponents();
        const fixture = TestBed.createComponent(ValidacionProductosComponent);
        const dialogo = fixture.debugElement.injector.get(MatDialog);
        const abrir = spyOn(dialogo, 'open').and.callThrough();
        fixture.componentRef.setInput('archivo', new File([''], 'productos.csv'));
        fixture.componentRef.setInput('separador', ',');
        fixture.componentRef.setInput('columnas', [{ nombre: 'sku', campo: 'sku' }, { nombre: 'nombre', campo: 'nombre' }]);
        fixture.componentRef.setInput('filasSeleccionadas', new Set([3]));
        fixture.componentRef.setInput('confirmacion', true);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        const cuerpo: HTMLElement = fixture.nativeElement;
        expect(cuerpo.querySelector('tbody')?.textContent).toContain('Incluido');
        expect(cuerpo.querySelector('tbody')?.textContent).not.toContain('Excluido');
        expect(cuerpo.querySelector('tbody input[type="checkbox"]')).toBeNull();
        const lapiz = cuerpo.querySelector<HTMLButtonElement>('button[aria-label="Ver datos de la fila 2"]');
        expect(lapiz).not.toBeNull();
        lapiz?.click();
        expect(abrir).toHaveBeenCalled();
        expect(fixture.componentInstance.valorCsv('nombre')).toBe('Incluido');
        dialogo.closeAll();
        fixture.destroy();
    });

    it('ordena todas las filas filtradas y vuelve a la primera página al cambiar filtro', () => {
        const component = new ValidacionProductosComponent(new CsvService(), { getAllProductos: () => of([]) } as unknown as ProductoService, {} as MatDialog);
        component.filas = [
            { linea: 2, sku: 'B', nombre: 'B', precio: '10', estado: 'nuevo', skuExistente: false, observacion: '' },
            { linea: 3, sku: 'A', nombre: 'A', precio: '2', estado: 'revisar', skuExistente: true, observacion: 'Cantidad de columnas incorrecta' },
            { linea: 4, sku: 'C', nombre: 'C', precio: '3', estado: 'nuevo', skuExistente: false, observacion: '' }
        ];
        expect(component.contar('existente')).toBe(1);
        component.seleccionarFiltro('existente');
        expect(component.filasFiltradas[0].estado).toBe('revisar');
        component.tamanioPagina = 1;
        component.seleccionarFiltro('todos');
        component.cambiarOrden({ active: 'sku', direction: 'asc' });
        expect(component.filasVisibles[0].sku).toBe('A');
        component.cambiarPagina({ pageIndex: 2, pageSize: 1, length: 3 });
        expect(component.filasVisibles[0].sku).toBe('C');
        component.seleccionarFiltro('nuevo');
        expect(component.pagina).toBe(0);
        expect(component.filasFiltradas.length).toBe(2);
        expect(component.filasVisibles[0].sku).toBe('B');
        component.seleccionarFila(2, true);
        component.seleccionarFiltro('paraImportar');
        expect(component.filasFiltradas.map(fila => fila.linea)).toEqual([3, 4]);
        component.seleccionarFila(4, true);
        expect(component.filasFiltradas.map(fila => fila.linea)).toEqual([3]);
        component.seleccionarFila(2, false);
        expect(component.filasFiltradas.map(fila => fila.linea)).toEqual([3, 2]);
    });
});
