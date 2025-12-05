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

import { EditarNodoService } from './service/editar-nodo.service';
import { PdfGeneratorService } from '@serv/pdf-crear/pdf-editor.service'

// Componentes
import { ArbolEstructuraComponent } from './estructura/arbol-estructura.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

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
        // Suscribirse una sola vez para obtener el valor actual
        this.#editarNodo.estructura$.pipe(take(1)).subscribe(async (estructuraActual) => {
            if (estructuraActual) {
                await this.generarVistaPrevia(estructuraActual, this.modoDepuracion);
            }
        });
    }

    descargarPDF(): void {
        // this.#editarNodo.estructura$.pipe(take(1)).subscribe(async (estructuraActual) => {
        //     if (estructuraActual) {
        //               try {
        //     const pdfBytes = await this.#pdfGenerator.generar(estructuraActual, this.modoDepuracion);
        //     const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        //     const url = URL.createObjectURL(blob);
        //     const a = document.createElement('a');
        //     a.href = url;
        //     a.download = (estructuraActual.general?.nombre || 'documento') + '.pdf';
        //     document.body.appendChild(a);
        //     a.click();
        //     document.body.removeChild(a);
        //     URL.revokeObjectURL(url);
        // } catch (err) {
        //             console.error('Error descargando PDF:', err);
        //             this.error = 'Error al descargar el PDF';
        //         }
        //     }
        // });
    }

    toggleDebug(): void {
        this.modoDepuracion = !this.modoDepuracion;
        // Actualizar la vista previa con el nuevo modo de depuración
        this.#editarNodo.estructura$.pipe(take(1)).subscribe(async (estructuraActual) => {
            if (estructuraActual) {
                //               this.#pdfGenerator.modoDepuracion = this.modoDepuracion;
                await this.generarVistaPrevia(estructuraActual, this.modoDepuracion);
            }
        });
    }

    ajustarZoom(nivel: number): void {
        this.zoomLevel = nivel;
    }
}
