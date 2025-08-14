// alert.service.ts
import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DipsAlertaComponent, DipsAlertaDato } from './dips-alerta.component';

@Injectable({
  providedIn: 'root'
})
export class AlertaService {
  constructor(private dialog: MatDialog) {}

  open(data: DipsAlertaDato): void {
    this.dialog.open(DipsAlertaComponent, {
      data,
      // width: '400px',
      // maxWidth: '90vw',
      hasBackdrop: true,
      disableClose: !data.autoTiempo, // permite cerrar manual si no hay autoClose
      closeOnNavigation: true
    });
  }

  // Atajos rápidos
  success(mensaje: string, icon?: string, autoTiempo?: number): void {
    this.open({
      mensaje,
      icon,
      tipo: 'success',
      autoTiempo
    });
  }

  danger(mensaje: string, icon?: string, autoTiempo?: number): void {
    this.open({
      mensaje,
      icon,
      tipo: 'danger',
      autoTiempo
    });
  }

  warning(mensaje: string, icon?: string, autoTiempo?: number): void {
    this.open({
      mensaje,
      icon,
      tipo: 'warning',
      autoTiempo
    });
  }

  info(mensaje: string, icon?: string, autoTiempo?: number): void {
    this.open({
      mensaje,
      icon,
      tipo: 'info',
      autoTiempo
    });
  }

  light(mensaje: string, icon?: string, autoTiempo?: number): void {
    this.open({
      mensaje,
      icon,
      tipo: 'light',
      autoTiempo
    });
  }

  cerrar(): void {
    this.dialog.closeAll();
  }

}

//* uso en un componente
// cualquier-componente.ts
/**
import { Component } from '@angular/core';
import { AlertService } from './alert.service';

....


export class HomeComponent {
  constructor(private alertService: AlertService) {}

  mostrarExito(): void {
    this.alertService.success('¡Todo salió bien!', 'Éxito', 2000);
  }

  this.alertService.cerrar()
*/
