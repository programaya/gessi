import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
    selector: 'app-monto-inicial',
    imports: [MatCardModule],
    templateUrl: './monto-inicial.component.html',
    styleUrl: './monto-inicial.component.scss'
})
export class MontoInicialComponent {
    total = input<number>(0); // Solo lectura

    // Obtiene la parte entera formateada con puntos de miles
    getEnteros(): string {
        const valor = this.total();
        return Math.floor(valor).toLocaleString('es-AR');
    }

    // Obtiene exactamente los 2 dígitos decimales
    getDecimales(): string {
        const valor = this.total();
        return (valor % 1).toFixed(2).slice(2);
    }
}


//////////////////////////////////////////////////////////////////////////////////////


// import { Component, model } from '@angular/core';
// import { FormsModule } from '@angular/forms'; // Necesario para usar [(ngModel)]

// @Component({
//   selector: 'app-total-customers',
//   imports: [FormsModule],
//   template: `
//     <div class="card">
//       <label>Efectivo en Caja:</label>
//       <!-- El input modifica directamente el model, notificando al padre al instante -->
//       <input type="number" [(ngModel)]="efectivo" />
//     </div>
//   `
// })
// export class TotalCustomersComponent {
//   // Define un enlace bidireccional automático
//   efectivo = model<number>(0);
// }
