/** Verifica el rechazo de SKU repetidos al avanzar desde la correspondencia. */
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatStepper } from '@angular/material/stepper';
import { CsvService } from '../csv.service';
import { AsistenteCsvComponent } from './asistente-csv.component';
import { ImportacionProductosService } from '../productos/importacion-productos.service';

describe('AsistenteCsvComponent', () => {
    it('abre la confirmación de la modalidad elegida sin importar hasta aceptar', async () => {
        const dialogo = { open: jasmine.createSpy('open'), closeAll: jasmine.createSpy('closeAll') } as unknown as MatDialog;
        const importar = jasmine.createSpy('importar').and.resolveTo([]);
        const componente = new AsistenteCsvComponent({ leerFilas: async () => [{ linea: 1, valores: [] }] } as unknown as CsvService, dialogo, { detectChanges: () => {} } as ChangeDetectorRef, { importar } as unknown as ImportacionProductosService);
        componente.archivo = new File([''], 'productos.csv');
        componente.confirmacionLista = true;
        componente.stepper = { next: jasmine.createSpy('next') } as unknown as MatStepper;
        componente.abrirAvisoProceso('existentes');
        expect(dialogo.open).toHaveBeenCalled();
        expect(importar).not.toHaveBeenCalled();
        await componente.procesarImportacion();
        expect(importar.calls.mostRecent().args[4]).toBe('existentes');
        expect(componente.stepper.next).toHaveBeenCalled();
        componente.abrirAvisoProceso('todos');
        expect(dialogo.open).toHaveBeenCalledTimes(1);
    });

    it('descarta el archivo duplicado y vuelve al primer paso', async () => {
        const filas = [
            { linea: 1, valores: ['SKU', 'Nombre'] },
            { linea: 2, valores: [' A ', 'Uno'] },
            { linea: 3, valores: ['A', 'Dos'] }
        ];
        const dialogo = { open: jasmine.createSpy('open') } as unknown as MatDialog;
        const csv = { leerFilas: async () => filas } as unknown as CsvService;
        const componente = new AsistenteCsvComponent(csv, dialogo, {} as ChangeDetectorRef, {} as ImportacionProductosService);
        componente.stepper = { reset: jasmine.createSpy('reset'), next: jasmine.createSpy('next') } as unknown as MatStepper;
        componente.tipoImportacion = 'productos';
        componente.archivo = new File([''], 'productos.csv');
        componente.requeridos = ['sku', 'nombre'];
        componente.columnas = [{ nombre: 'SKU', campo: 'sku' }, { nombre: 'Nombre', campo: 'nombre' }];
        await componente.avanzarColumnas();
        expect(componente.archivo).toBeNull();
        expect(componente.columnas).toEqual([]);
        expect(componente.stepper.reset).toHaveBeenCalled();
        expect(componente.stepper.next).not.toHaveBeenCalled();
        expect(dialogo.open).toHaveBeenCalled();
    });

    it('permite avanzar con SKU únicos y vacíos', async () => {
        const csv = { leerFilas: async () => [
            { linea: 1, valores: ['SKU', 'Nombre'] },
            { linea: 2, valores: ['A', 'Uno'] },
            { linea: 3, valores: ['', 'Dos'] },
            { linea: 4, valores: ['', 'Tres'] },
            { linea: 5, valores: ['B', 'Cuatro'] }
        ] } as unknown as CsvService;
        const componente = new AsistenteCsvComponent(csv, {} as MatDialog, { detectChanges: () => {} } as ChangeDetectorRef, {} as ImportacionProductosService);
        componente.stepper = { next: jasmine.createSpy('next') } as unknown as MatStepper;
        componente.tipoImportacion = 'productos';
        componente.archivo = new File([''], 'productos.csv');
        componente.requeridos = ['sku', 'nombre'];
        componente.columnas = [{ nombre: 'SKU', campo: 'sku' }, { nombre: 'Nombre', campo: 'nombre' }];
        await componente.avanzarColumnas();
        expect(componente.skuValido).toBeTrue();
        expect(componente.stepper.next).toHaveBeenCalled();
    });
});
