/** Comprueba la lectura común de encabezados CSV y sus errores. */
import { CsvService } from './csv.service';

describe('CsvService', () => {
    const servicio = new CsvService();

    it('lee encabezados entrecomillados con coma y BOM', async () => {
        const archivo = new File(['\ufeffsku,"nombre, comercial","precio ""final"""\n1,ejemplo,100'], 'productos.csv');
        expect(await servicio.leerEncabezados(archivo, ',')).toEqual(['sku', 'nombre, comercial', 'precio "final"']);
    });

    it('respeta el separador seleccionado y rechaza encabezados vacíos', async () => {
        const archivo = new File(['sku;nombre;precio'], 'productos.csv');
        expect(await servicio.leerEncabezados(archivo, ';')).toEqual(['sku', 'nombre', 'precio']);
        await expectAsync(servicio.leerEncabezados(new File(['sku;;nombre'], 'mal.csv'), ';')).toBeRejected();
    });

    it('lee registros con saltos de línea y separadores entrecomillados', async () => {
        const archivo = new File(['sku,nombre\r\n001,"uno,\r\ndos"\r\n002,otro\r\n'], 'productos.csv');
        expect(await servicio.leerFilas(archivo, ',')).toEqual([
            { linea: 1, valores: ['sku', 'nombre'] },
            { linea: 2, valores: ['001', 'uno,\r\ndos'] },
            { linea: 4, valores: ['002', 'otro'] }
        ]);
    });

    it('rechaza comillas sin cerrar', async () => {
        await expectAsync(servicio.leerFilas(new File(['sku,nombre\n1,"incompleto'], 'mal.csv'), ',')).toBeRejected();
    });
});
