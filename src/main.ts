/**
 * Responsabilidad: implementación de main dentro de src.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, appConfig);
