// alert.service.ts
import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DipsAlertaComponent, DipsAlertaDato } from './dips-alerta.component';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  constructor(private dialog: MatDialog) {}

  open(data: DipsAlertaDato): void {
    this.dialog.open(DipsAlertaComponent, {
      data,
      width: '400px',
      maxWidth: '90vw',
      hasBackdrop: true,
      disableClose: !data.autoCloseTime, // permite cerrar manual si no hay autoClose
      closeOnNavigation: true
    });
  }

  // Atajos rápidos
  success(message: string, title?: string, autoCloseTime: number = 3000): void {
    this.open({
      message,
      title,
      icon: 'fas fa-check-circle',
      styleClass: 'success',
      autoCloseTime
    });
  }

  error(message: string, title: string = 'Error', autoCloseTime: number | null = null): void {
    this.open({
      message,
      title,
      icon: 'fas fa-times-circle',
      styleClass: 'error',
      autoCloseTime: autoCloseTime ?? undefined
    });
  }

  info(message: string, title?: string, autoCloseTime: number = 2500): void {
    this.open({
      message,
      title,
      icon: 'fas fa-info-circle',
      styleClass: 'info',
      autoCloseTime
    });
  }

  warning(message: string, title?: string, autoCloseTime: number = 4000): void {
    this.open({
      message,
      title,
      icon: 'fas fa-exclamation-triangle',
      styleClass: 'warning',
      autoCloseTime
    });
  }
}

// uso en un componente
// cualquier-componente.ts
import { Component } from '@angular/core';
import { AlertService } from './alert.service';

@Component({
  selector: 'app-home',
  template: `
    <button (click)="mostrarExito()">Mostrar Éxito</button>
    <button (click)="mostrarError()">Mostrar Error</button>
    <button (click)="mostrarInfo()">Mostrar Info (se cierra sola)</button>
  `
})
export class HomeComponent {
  constructor(private alertService: AlertService) {}

  mostrarExito(): void {
    this.alertService.success('¡Todo salió bien!', 'Éxito', 2000);
  }

  mostrarError(): void {
    this.alertService.error('No se pudo guardar.', 'Error crítico');
  }

  mostrarInfo(): void {
    this.alertService.info('Tu sesión está activa.', 'Información', 1500);
  }
}