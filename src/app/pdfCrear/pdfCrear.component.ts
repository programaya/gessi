// pdfCrear.component.ts

import { Component, inject, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../perfil/customizer-settings/customizer-settings.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { take } from 'rxjs/operators'; // Importar el operador take

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

// Componentes
import { ArbolEstructuraComponent } from './estructura/arbol-estructura.component';

// Servicios
import { EditarNodoService } from './service/editar-nodo.service';
import { PdfGeneratorService } from '@base/src/app/common/service/pdf/pdf-crear/pdf-editor.service';
import { JsonFileService } from '@base/src/app/common/service/pdf/pdf-crear/json-file/json-file.service';

@Component({
    selector: 'app-pdf-crear',
    standalone: true,
    imports: [
        RouterLink,
        CommonModule,
        // Material
        MatCardModule,
        MatMenuModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatTabsModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatSlideToggleModule,
        // Componentes
        ArbolEstructuraComponent,
    ],
    templateUrl: './pdfCrear.component.html',
    styleUrls: ['./pdfCrear.component.scss']
})
export class PDFCrearComponent implements OnInit, OnDestroy {

    #editarNodo = inject(EditarNodoService);
    #pdfGenerator = inject(PdfGeneratorService);
    #jsonFileService = inject(JsonFileService); // Inyectar el servicio
    sanitizer = inject(DomSanitizer);

    // Variables para la vista previa
    pdfSrc: SafeResourceUrl | null = null;
    cargando = false;
    error: string | null = null;
    nombreArchivoActual: string | null = null;
    modoDepuracion = false;
    zoomLevel = 1;

    constructor(
        public themeService: CustomizerSettingsService
    ) { }

    ngOnInit(): void {
        this.#editarNodo.estructura$.subscribe(async (nuevaEstructura) => {
            console.log('Nueva estructura recibida:', nuevaEstructura);
            if (nuevaEstructura) {
                await this.generarVistaPrevia(nuevaEstructura, this.modoDepuracion);
            }
        });
    }

    ngOnDestroy(): void {
        // Limpiar el blob URL si existe
        if (this.pdfSrc) {
            URL.revokeObjectURL(this.pdfSrc as string);
        }
    }

    async generarVistaPrevia(estructura: any, modoDepuracion: boolean): Promise<void> {
        if (!estructura) return;

        this.cargando = true;
        this.error = null;

        try {
            // Generar el blob del PDF
            const blob = await this.#pdfGenerator.getPreviewBlob(estructura, modoDepuracion);

            // Crear un objeto URL seguro para el iframe
            const blobUrl = URL.createObjectURL(blob);
            this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);

            // Actualizar el nombre del archivo si está disponible en la estructura
            this.nombreArchivoActual = estructura.general?.nombre || 'Sin nombre';

        } catch (err) {
            console.error('Error generando vista previa:', err);
            this.error = 'Error al generar la vista previa: ' + (err as Error).message;
            this.pdfSrc = null;
        } finally {
            this.cargando = false;
        }
    }

    actualizarVistaPrevia(): void {
        this.#editarNodo.estructura$.pipe(take(1)).subscribe(async (estructuraActual) => {
            if (estructuraActual) {
                await this.generarVistaPrevia(estructuraActual, this.modoDepuracion);
            }
        });
    }

    descargarPDF(): void {
        // Implementación pendiente
    }

    toggleDebug(): void {
        this.modoDepuracion = !this.modoDepuracion;
        this.#editarNodo.estructura$.pipe(take(1)).subscribe(async (estructuraActual) => {
            if (estructuraActual) {
                await this.generarVistaPrevia(estructuraActual, this.modoDepuracion);
            }
        });
    }

    ajustarZoom(nivel: number): void {
        this.zoomLevel = nivel;
    }

    // --- Métodos nuevos para guardar y cargar archivos JSON ---

    guardarJson(): void {
        const estructuraActual = this.#editarNodo.getEstructura();
        if (estructuraActual) {
            const jsonString = JSON.stringify(estructuraActual, null, 2);
            const nombreArchivo = this.nombreArchivoActual || 'estructura';
            this.#jsonFileService.saveJsonToFile(jsonString, nombreArchivo);
        } else {
            alert('No hay estructura para guardar.');
        }
    }

    onFileSelected(event: any): void {
        const file: File = event.target.files[0];
        if (file && file.type === 'application/json') {
            this.#jsonFileService.readJsonFromFile(file)
                .then((jsonData) => {
                    // Aquí usamos el método setEstructura del servicio
                    this.#editarNodo.setEstructura(jsonData);
                    this.nombreArchivoActual = file.name.replace('.json', '');
                    console.log('Archivo JSON cargado y estructura actualizada:', jsonData);
                })
                .catch((error) => {
                    console.error('Error al leer el archivo JSON:', error);
                    alert('Error al leer el archivo JSON.');
                });
        } else {
            alert('Por favor, selecciona un archivo .json válido.');
        }
        // Reiniciar el input file para permitir volver a seleccionar el mismo archivo
        event.target.value = '';
    }
}