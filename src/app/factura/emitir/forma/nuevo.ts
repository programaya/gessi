import { Component } from '@angular/core';
import { ArcaService } from 'path/to/arca.service'; // Ajustar ruta
import { SolicitudConsultaPadronA13, DatosFiscales } from 'path/to/modelos'; // Ajustar ruta si es necesario
import { ArcaCredentials } from 'path/to/modelos'; // Ajustar ruta

@Component({
    selector: 'app-mi-componente',
    templateUrl: './mi-componente.component.html',
    styleUrls: ['./mi-componente.component.css']
})
export class MiComponente {
    constructor(private arcaService: ArcaService) { }

    async buscarDatosFiscales(tipoDoc: number, nroDoc: string | number) {
        const solicitud: SolicitudConsultaPadronA13 = { tipoDocumento: tipoDoc, nroDocumento: nroDoc };
        // Usar credenciales relevantes (las mismas que para WSFE, necesarias para WSAA)
        const credenciales: ArcaCredentials = {
            /* Tus credenciales de AFIP (certUrl, keyUrl, cuit, puntoVenta, pathCuenta) */
        };

        this.arcaService.obtenerDatosFiscales(credenciales, solicitud).subscribe({
            next: (respuesta) => {
                if (respuesta.success && respuesta.datosFiscales) {
                    console.log('Datos fiscales obtenidos:', respuesta.datosFiscales);
                    // Procesa los datos recibidos (p.ej., rellena un formulario)
                } else {
                    console.error('Error en la respuesta:', respuesta.error, respuesta.details);
                }
            },
            error: (error) => {
                console.error('Error al llamar a la función:', error);
            }
        });
    }
}