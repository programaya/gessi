// app/services/campos-validacion.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CamposValidacionService {
  onKeyPressNumber(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    const charStr = String.fromCharCode(charCode);

    // Permitir: backspace, delete, tab, escape, enter, y números
    if ([8, 46, 9, 27, 13].includes(charCode)) {
      return true;
    }

    // Permitir solo números
    if (!charStr.match(/^[0-9]+$/)) {
      event.preventDefault();
      return false;
    }

    return true;
  }

  onKeyPressDecimal(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    const charStr = String.fromCharCode(charCode);

    // Permitir: backspace, delete, tab, escape, enter, números y punto decimal
    if ([8, 46, 9, 27, 13].includes(charCode)) {
      return true;
    }

    // Permitir solo números y un punto decimal
    if (!charStr.match(/^[0-9.]+$/)) {
      event.preventDefault();
      return false;
    }

    // Prevenir múltiples puntos decimales
    const target = event.target as HTMLInputElement;
    if (charStr === '.' && target.value.includes('.')) {
      event.preventDefault();
      return false;
    }

    return true;
  }
}