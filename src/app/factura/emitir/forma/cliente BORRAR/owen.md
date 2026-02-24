Sí, es posible incorporar Owen (balanzas comerciales y sistemas POS) en una aplicación Angular. Existen varias opciones de integración dependiendo del modelo específico de Owen que necesites conectar:

## APIs y Métodos de Integración Disponibles

### 1. **API REST de Owen**
Algunos modelos modernos de Owen ofrecen APIs REST para:
- Lectura de peso en tiempo real
- Configuración de productos
- Gestión de PLUs (Price Look-Up)
- Impresión de etiquetas

### 2. **Comunicación Serial/WebSerial API**
Para balanzas con puerto serial:
```typescript
// Ejemplo usando Web Serial API
async connectOwenScale() {
  try {
    const port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });
    
    const reader = port.readable.getReader();
    // Procesar datos del peso
  } catch (error) {
    console.error('Error conectando balanza:', error);
  }
}
```

### 3. **WebSocket para Comunicación en Tiempo Real**
Ideal para aplicaciones web que necesitan peso instantáneo:

```typescript
@Injectable({
  providedIn: 'root'
})
export class OwenScaleService {
  private socket: WebSocket;
  private weightSubject = new BehaviorSubject<number>(0);
  
  connect(endpoint: string) {
    this.socket = new WebSocket(endpoint);
    
    this.socket.onmessage = (event) => {
      const weight = parseFloat(event.data);
      this.weightSubject.next(weight);
    };
  }
  
  getWeight(): Observable<number> {
    return this.weightSubject.asObservable();
  }
}
```

## Implementación Recomendada para tu Arquitectura

Dado que trabajas con una arquitectura orientada a servicios, te recomiendo crear un servicio específico:

```typescript
// owen-scale.service.ts
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OwenScaleService {
  private isConnected = false;
  private currentWeight = new BehaviorSubject<number>(0);
  private connectionStatus = new BehaviorSubject<boolean>(false);
  
  constructor() {}
  
  async initialize(config: OwenConfig): Promise<boolean> {
    // Lógica de conexión según el método elegido
    // Serial, WebSocket, o HTTP
    return this.isConnected;
  }
  
  getCurrentWeight(): Observable<number> {
    return this.currentWeight.asObservable();
  }
  
  getConnectionStatus(): Observable<boolean> {
    return this.connectionStatus.asObservable();
  }
  
  tare(): void {
    // Enviar comando de tara a la balanza
  }
  
  printLabel(productData: ProductLabelData): void {
    // Enviar datos para impresión de etiqueta
  }
}
```

## Consideraciones Importantes

1. **Compatibilidad del Navegador**: Web Serial API solo funciona en Chrome/Edge
2. **Permisos**: Necesitarás solicitar permisos para acceder al puerto serial
3. **Fallback**: Implementa alternativas para navegadores sin soporte
4. **Seguridad**: Valida todos los datos recibidos de la balanza

## Integración con tu Sistema Actual

Puedes integrar este servicio con tus componentes existentes:

```typescript
// En tu componente de facturación
constructor(
  private owenService: OwenScaleService,
  private facturacionService: FacturacionService
) {}

ngOnInit() {
  this.owenService.getCurrentWeight().subscribe(weight => {
    if (this.eanBalanza) {
      this.updateProductWeight(weight);
    }
  });
}
```

¿Qué modelo específico de Owen estás utilizando? Esto me permitirá darte una guía más precisa sobre la API y protocolo de comunicación adecuados.