### 5. Uso en un componente

```typescript
// mi-componente.component.ts
import { Component, OnInit } from '@angular/core';
import { PermisoService } from '../services/permiso.service';
import { DatosPermisos } from '../utils/interfaces';

@Component({
  selector: 'app-mi-componente',
  standalone: true, // Angular 19
  template: `
    <p>Permiso Factura: {{ permisosObj.factura }}</p>
    <p>Permiso Stock: {{ permisosObj.stock }}</p>
    <p>Tiene Permiso Factura (directo): {{ tienePermisoFactura }}</p>
    <p>Tiene Permiso Stock (directo): {{ tienePermisoStock }}</p>
  `,
})
export class MiComponente implements OnInit {
  permisosUsuario: number = 3; // Por ejemplo, 1 (Factura) | 2 (Stock) = 3
  permisosObj: DatosPermisos = {} as DatosPermisos;
  tienePermisoFactura: boolean = false;
  tienePermisoStock: boolean = false;

  constructor(private permisoService: PermisoService) {}

  ngOnInit(): void {
    // Opción 1: Obtener el objeto de booleanos
    this.permisosObj = this.permisoService.getPermisosObj(this.permisosUsuario);

    // Opción 2: Usar métodos específicos
    this.tienePermisoFactura = this.permisoService.tienePermisoFactura(this.permisosUsuario);
    this.tienePermisoStock = this.permisoService.tienePermisoStock(this.permisosUsuario);

    // Opción 3: Usar el método genérico con nombre
    // const tienePermiso = this.permisoService.tienePermisoPorNombre(this.permisosUsuario, 'factura');
  }
}
```
