Para plantear un sistema de vencimientos de planes con períodos de gracia en Angular 19, y que automáticamente degrade al plan gratuito si está vencido, te dejo una solución completa:

## 1. Modelo de Datos

```typescript
// models/plan.model.ts
export interface Plan {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  duracionDias: number;
  periodoGraciaDias: number;
  caracteristicas: string[];
  limiteUsuarios?: number;
  limiteAlmacenamiento?: number;
}

export interface Suscripcion {
  id: string;
  usuarioId: string;
  planId: string;
  fechaInicio: Date;
  fechaVencimiento: Date;
  fechaFinGracia?: Date;
  estado: 'activo' | 'gracia' | 'vencido' | 'cancelado';
  renovacionAutomatica: boolean;
}

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  suscripcion: Suscripcion;
  planActual: Plan;
}
```

## 2. Servicio de Gestión de Planes

```typescript
// services/plan.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { Plan, Suscripcion, Usuario } from '../models/plan.model';

@Injectable({
  providedIn: 'root'
})
export class PlanService {
  private planes: Plan[] = [
    {
      id: 'gratis',
      nombre: 'Gratis',
      descripcion: 'Plan básico gratuito',
      precio: 0,
      duracionDias: 0,
      periodoGraciaDias: 0,
      caracteristicas: ['5 usuarios', '1GB almacenamiento', 'Soporte básico']
    },
    {
      id: 'basico',
      nombre: 'Básico',
      descripcion: 'Plan para pequeños equipos',
      precio: 9.99,
      duracionDias: 30,
      periodoGraciaDias: 7,
      caracteristicas: ['20 usuarios', '10GB almacenamiento', 'Soporte prioritario']
    },
    {
      id: 'premium',
      nombre: 'Premium',
      descripcion: 'Plan para equipos grandes',
      precio: 29.99,
      duracionDias: 30,
      periodoGraciaDias: 14,
      caracteristicas: ['Usuarios ilimitados', '100GB almacenamiento', 'Soporte 24/7']
    }
  ];

  private usuarioSubject = new BehaviorSubject<Usuario>(this.getUsuarioInicial());
  public usuario$ = this.usuarioSubject.asObservable();

  constructor() {
    // Verificar vencimientos periódicamente
    interval(60000) // Cada minuto
      .pipe(startWith(0))
      .subscribe(() => this.verificarVencimientos());
  }

  getPlanes(): Plan[] {
    return this.planes;
  }

  getPlanById(id: string): Plan | undefined {
    return this.planes.find(plan => plan.id === id);
  }

  getUsuario(): Usuario {
    return this.usuarioSubject.value;
  }

  actualizarSuscripcion(nuevoPlanId: string): void {
    const usuario = this.getUsuario();
    const nuevoPlan = this.getPlanById(nuevoPlanId);
    
    if (!nuevoPlan) return;

    const fechaActual = new Date();
    const fechaVencimiento = new Date(fechaActual);
    fechaVencimiento.setDate(fechaActual.getDate() + nuevoPlan.duracionDias);

    const fechaFinGracia = new Date(fechaVencimiento);
    fechaFinGracia.setDate(fechaVencimiento.getDate() + nuevoPlan.periodoGraciaDias);

    const nuevaSuscripcion: Suscripcion = {
      id: `sus_${Date.now()}`,
      usuarioId: usuario.id,
      planId: nuevoPlanId,
      fechaInicio: fechaActual,
      fechaVencimiento: fechaVencimiento,
      fechaFinGracia: fechaFinGracia,
      estado: 'activo',
      renovacionAutomatica: false
    };

    const usuarioActualizado: Usuario = {
      ...usuario,
      suscripcion: nuevaSuscripcion,
      planActual: nuevoPlan
    };

    this.usuarioSubject.next(usuarioActualizado);
    this.guardarEnLocalStorage(usuarioActualizado);
  }

  verificarVencimientos(): void {
    const usuario = this.getUsuario();
    const fechaActual = new Date();
    
    if (this.estaVencido(usuario.suscripcion, fechaActual)) {
      this.degradarAPlanGratis(usuario);
    } else if (this.estaEnPeriodoGracia(usuario.suscripcion, fechaActual)) {
      this.actualizarEstadoAGracia(usuario);
    }
  }

  private estaVencido(suscripcion: Suscripcion, fechaActual: Date): boolean {
    if (suscripcion.planId === 'gratis') return false;
    
    const fechaFinGracia = suscripcion.fechaFinGracia || suscripcion.fechaVencimiento;
    return fechaActual > new Date(fechaFinGracia) && suscripcion.estado !== 'vencido';
  }

  private estaEnPeriodoGracia(suscripcion: Suscripcion, fechaActual: Date): boolean {
    if (suscripcion.planId === 'gratis') return false;
    
    const fechaVencimiento = new Date(suscripcion.fechaVencimiento);
    const fechaFinGracia = suscripcion.fechaFinGracia || 
      new Date(fechaVencimiento.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 días por defecto
    
    return fechaActual > fechaVencimiento && 
           fechaActual <= new Date(fechaFinGracia) && 
           suscripcion.estado !== 'gracia';
  }

  private actualizarEstadoAGracia(usuario: Usuario): void {
    const usuarioActualizado: Usuario = {
      ...usuario,
      suscripcion: {
        ...usuario.suscripcion,
        estado: 'gracia'
      }
    };
    
    this.usuarioSubject.next(usuarioActualizado);
    this.guardarEnLocalStorage(usuarioActualizado);
  }

  private degradarAPlanGratis(usuario: Usuario): void {
    const planGratis = this.getPlanById('gratis')!;
    
    const suscripcionDegradada: Suscripcion = {
      id: `sus_${Date.now()}`,
      usuarioId: usuario.id,
      planId: 'gratis',
      fechaInicio: new Date(),
      fechaVencimiento: new Date(0), // Nunca vence
      estado: 'activo',
      renovacionAutomatica: false
    };

    const usuarioDegradado: Usuario = {
      ...usuario,
      suscripcion: suscripcionDegradada,
      planActual: planGratis
    };

    this.usuarioSubject.next(usuarioDegradado);
    this.guardarEnLocalStorage(usuarioDegradado);
  }

  private getUsuarioInicial(): Usuario {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      try {
        const datos = JSON.parse(usuarioGuardado);
        // Convertir fechas
        datos.suscripcion.fechaInicio = new Date(datos.suscripcion.fechaInicio);
        datos.suscripcion.fechaVencimiento = new Date(datos.suscripcion.fechaVencimiento);
        if (datos.suscripcion.fechaFinGracia) {
          datos.suscripcion.fechaFinGracia = new Date(datos.suscripcion.fechaFinGracia);
        }
        return datos;
      } catch {
        // Si hay error, usar datos por defecto
      }
    }

    // Usuario por defecto con plan gratis
    const planGratis = this.getPlanById('gratis')!;
    return {
      id: 'user_1',
      nombre: 'Usuario Demo',
      email: 'demo@example.com',
      suscripcion: {
        id: 'sus_1',
        usuarioId: 'user_1',
        planId: 'gratis',
        fechaInicio: new Date(),
        fechaVencimiento: new Date(0),
        estado: 'activo',
        renovacionAutomatica: false
      },
      planActual: planGratis
    };
  }

  private guardarEnLocalStorage(usuario: Usuario): void {
    localStorage.setItem('usuario', JSON.stringify(usuario));
  }
}
```

## 3. Componente Principal

```typescript
// components/plan-manager/plan-manager.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { PlanService } from '../../services/plan.service';
import { Plan, Usuario } from '../../models/plan.model';

@Component({
  selector: 'app-plan-manager',
  templateUrl: './plan-manager.component.html',
  styleUrls: ['./plan-manager.component.css']
})
export class PlanManagerComponent implements OnInit, OnDestroy {
  usuario: Usuario | null = null;
  planes: Plan[] = [];
  private subscription: Subscription = new Subscription();

  constructor(private planService: PlanService) {}

  ngOnInit(): void {
    this.planes = this.planService.getPlanes();
    
    this.subscription.add(
      this.planService.usuario$.subscribe(usuario => {
        this.usuario = usuario;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  cambiarPlan(planId: string): void {
    this.planService.actualizarSuscripcion(planId);
  }

  obtenerDiasRestantes(): number {
    if (!this.usuario || this.usuario.suscripcion.planId === 'gratis') {
      return Infinity;
    }
    
    const fechaActual = new Date();
    const fechaVencimiento = new Date(this.usuario.suscripcion.fechaVencimiento);
    const diferencia = fechaVencimiento.getTime() - fechaActual.getTime();
    
    return Math.ceil(diferencia / (1000 * 60 * 60 * 24));
  }

  obtenerDiasGraciaRestantes(): number {
    if (!this.usuario || this.usuario.suscripcion.estado !== 'gracia') {
      return 0;
    }
    
    const fechaActual = new Date();
    const fechaFinGracia = this.usuario.suscripcion.fechaFinGracia || 
      new Date(this.usuario.suscripcion.fechaVencimiento.getTime() + (7 * 24 * 60 * 60 * 1000));
    
    const diferencia = fechaFinGracia.getTime() - fechaActual.getTime();
    return Math.ceil(diferencia / (1000 * 60 * 60 * 24));
  }

  getEstadoBadgeClass(): string {
    if (!this.usuario) return '';
    
    switch (this.usuario.suscripcion.estado) {
      case 'activo': return 'badge-success';
      case 'gracia': return 'badge-warning';
      case 'vencido': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }
}
```

## 4. Template HTML

```html
<!-- plan-manager.component.html -->
<div class="plan-manager">
  <div class="container">
    <h2>Gestión de Planes</h2>
    
    <!-- Información del usuario actual -->
    <div class="card mb-4" *ngIf="usuario">
      <div class="card-header">
        <h3>Plan Actual: {{ usuario.planActual.nombre }}</h3>
        <span class="badge" [ngClass]="getEstadoBadgeClass()">
          {{ usuario.suscripcion.estado | titlecase }}
        </span>
      </div>
      <div class="card-body">
        <p>{{ usuario.planActual.descripcion }}</p>
        
        <div *ngIf="usuario.suscripcion.planId !== 'gratis'">
          <p><strong>Fecha de vencimiento:</strong> {{ usuario.suscripcion.fechaVencimiento | date:'short' }}</p>
          
          <div *ngIf="usuario.suscripcion.estado === 'activo'">
            <p><strong>Días restantes:</strong> {{ obtenerDiasRestantes() }} días</p>
          </div>
          
          <div *ngIf="usuario.suscripcion.estado === 'gracia'">
            <div class="alert alert-warning">
              <p><strong>Período de gracia activo</strong></p>
              <p>Días de gracia restantes: {{ obtenerDiasGraciaRestantes() }} días</p>
              <p>Renueva tu plan antes de que termine el período de gracia.</p>
            </div>
          </div>
        </div>
        
        <ul class="list-unstyled">
          <li *ngFor="let caracteristica of usuario.planActual.caracteristicas">
            ✓ {{ caracteristica }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Lista de planes disponibles -->
    <h3>Planes Disponibles</h3>
    <div class="row">
      <div class="col-md-4 mb-3" *ngFor="let plan of planes">
        <div class="card h-100" 
             [ngClass]="{'border-primary': usuario?.planActual.id === plan.id}">
          <div class="card-header">
            <h4>{{ plan.nombre }}</h4>
            <p class="card-text">
              <span class="h5">${{ plan.precio }}</span>
              <span *ngIf="plan.duracionDias > 0">/ {{ plan.duracionDias }} días</span>
            </p>
          </div>
          <div class="card-body">
            <p class="card-text">{{ plan.descripcion }}</p>
            <ul class="list-unstyled">
              <li *ngFor="let caracteristica of plan.caracteristicas">
                ✓ {{ caracteristica }}
              </li>
            </ul>
            
            <div *ngIf="plan.periodoGraciaDias > 0" class="mt-2">
              <small class="text-muted">
                Período de gracia: {{ plan.periodoGraciaDias }} días
              </small>
            </div>
          </div>
          <div class="card-footer">
            <button class="btn btn-primary w-100"
                    [disabled]="usuario?.planActual.id === plan.id"
                    (click)="cambiarPlan(plan.id)">
              <span *ngIf="usuario?.planActual.id === plan.id">Plan Actual</span>
              <span *ngIf="usuario?.planActual.id !== plan.id">
                {{ plan.id === 'gratis' ? 'Seleccionar' : 'Cambiar a este plan' }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

## 5. Estilos CSS

```css
/* plan-manager.component.css */
.plan-manager {
  padding: 20px 0;
}

.card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.card.border-primary {
  border-width: 2px;
}

.badge-success {
  background-color: #28a745;
}

.badge-warning {
  background-color: #ffc107;
  color: #212529;
}

.badge-danger {
  background-color: #dc3545;
}

.alert-warning {
  border-left: 4px solid #ffc107;
}

.list-unstyled li {
  margin-bottom: 5px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```

## 6. Módulo

```typescript
// app.module.ts
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';

import { AppComponent } from './app.component';
import { PlanManagerComponent } from './components/plan-manager/plan-manager.component';

@NgModule({
  declarations: [
    AppComponent,
    PlanManagerComponent
  ],
  imports: [
    BrowserModule,
    CommonModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

## Características principales:

1. **Gestión automática de vencimientos**: Verifica periódicamente si los planes han vencido
2. **Períodos de gracia**: Permite un tiempo adicional antes de degradar al plan gratuito
3. **Degradación automática**: Vuelve automáticamente al plan gratuito cuando vence
4. **Persistencia**: Guarda el estado en localStorage
5. **Interfaz intuitiva**: Muestra claramente el estado actual y opciones disponibles
6. **Responsive**: Diseño adaptable a diferentes dispositivos

Esta solución proporciona una base sólida que puedes extender según tus necesidades específicas.