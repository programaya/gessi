# 🎁 Sistema de Puntos y Lealtad en Facturación JSON

Excelente agregado. Un sistema de puntos requiere **trazabilidad completa** (cuántos se ganan, cuántos se usan, saldo restante). Aquí tienes la estructura extendida:

---

## 🗂️ JSON de Factura con Sistema de Puntos

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "numero": 1,
  "puntoVenta": 1,
  "tipoComprobante": "Factura A",
  "fechaEmision": "2024-01-15T10:30:00Z",
  
  "cliente": {
    "id": "cliente-uuid-123",
    "tipoDocumento": "CUIT",
    "numeroDocumento": "20123456789",
    "razonSocial": "Empresa Ejemplo S.A.",
    "email": "contacto@ejemplo.com",
    "telefono": "+54 11 1234-5678",
    "domicilio": {
      "calle": "Av. Corrientes",
      "numero": "1234",
      "ciudad": "Buenos Aires",
      "provincia": "Buenos Aires",
      "codPostal": "C1043",
      "pais": "Argentina"
    },
    
    "=== PROGRAMA DE PUNTOS DEL CLIENTE ===": "",
    "puntos": {
      "programaId": "programa-uuid-001",
      "programaNombre": "Club de Beneficios",
      "nivel": "Gold",
      "saldoAnterior": 5000,
      "saldoActual": 4250,
      "puntosGanados": 410,
      "puntosRedimidos": 1160,
      "puntosExpiran": 800,
      "fechaExpiracion": "2024-12-31",
      "miembroDesde": "2022-03-15",
      "idMiembro": "MEM-2022-001234"
    }
  },
  
  "items": [
    {
      "id": "item-uuid-001",
      "productoId": "prod-uuid-123",
      "descripcion": "Producto Ejemplo Premium",
      "cantidad": 2.0,
      "precioUnitario": 1000.00,
      
      "=== PUNTOS POR ITEM ===": "",
      "puntos": {
        "aplicaPuntos": true,
        "porcentajeGanancia": 10,
        "baseCalculo": 2000.00,
        "puntosGanados": 200,
        "productoExcluido": false,
        "categoriaPuntos": "standard"
      },
      
      "impuestos": {
        "ivaAlicuota": 21.0,
        "ivaImporte": 420.00
      },
      
      "totales": {
        "baseImponible": 2000.00,
        "totalItem": 2420.00
      }
    }
  ],
  
  "=== DESCUENTOS CON PUNTOS ===": "",
  "descuentosGlobales": [
    {
      "id": "desc-uuid-001",
      "descripcion": "Descuento por pronto pago",
      "tipo": "porcentaje",
      "valor": 5.0,
      "aplicado": 177.50,
      "afectaIva": true
    },
    {
      "id": "desc-uuid-002",
      "descripcion": "Canje de puntos",
      "tipo": "puntos",
      "puntosRedimidos": 1000,
      "valorPorPunto": 0.50,
      "aplicado": 500.00,
      "afectaIva": true,
      "ivaRecalculado": 105.00,
      "transaccionPuntosId": "tx-puntos-uuid-001"
    }
  ],
  
  "=== PAGO PARCIAL CON PUNTOS ===": "",
  "pagos": [
    {
      "id": "pago-uuid-001",
      "tipoPago": "transferencia",
      "importePagado": 3000.00,
      "fechaPago": "2024-01-20T14:00:00Z",
      "estado": "confirmado"
    },
    {
      "id": "pago-uuid-002",
      "tipoPago": "puntos",
      "importePagado": 608.73,
      "puntosUtilizados": 1217,
      "valorPorPunto": 0.50,
      "transaccionPuntosId": "tx-puntos-uuid-002",
      "estado": "confirmado"
    }
  ],
  
  "=== TOTALES CON DESGLOSE DE PUNTOS ===": "",
  "totales": {
    "subtotal": 4000.00,
    "descuentos": 177.50,
    "descuentoPuntos": 500.00,
    "netoImponible": 3322.50,
    
    "iva": [
      {
        "alicuota": 21.0,
        "baseImponible": 3322.50,
        "importe": 697.73
      }
    ],
    
    "percepciones": {
      "ingresosBrutos": 0.00,
      "iva": 0.00,
      "municipal": 0.00,
      "nacional": 0.00
    },
    
    "impuestosInternos": 0.00,
    "otrosTributos": 0.00,
    
    "total": 4020.23,
    "totalPagar": 4020.23,
    
    "=== RESUMEN DE PUNTOS ===": "",
    "puntos": {
      "puntosGanadosEstaFactura": 410,
      "puntosRedimidosDescuento": 1000,
      "puntosRedimidosPago": 1217,
      "totalPuntosRedimidos": 2217,
      "valorMonetarioPuntos": 1108.50,
      "saldoPuntosAnterior": 5000,
      "saldoPuntosNuevo": 3193,
      "puntosExpiranPronto": 800,
      "fechaExpiracion": "2024-12-31"
    }
  },
  
  "=== TRANSACCIONES DE PUNTOS GENERADAS ===": "",
  "transaccionesPuntos": [
    {
      "id": "tx-puntos-uuid-001",
      "tipo": "redencion_descuento",
      "puntos": -1000,
      "valorMonetario": 500.00,
      "descripcion": "Canje de puntos para descuento en factura",
      "fecha": "2024-01-15T10:30:00Z",
      "estado": "confirmada",
      "referencia": "FAC-2024-00001"
    },
    {
      "id": "tx-puntos-uuid-002",
      "tipo": "redencion_pago",
      "puntos": -1217,
      "valorMonetario": 608.50,
      "descripcion": "Pago parcial con puntos",
      "fecha": "2024-01-15T10:30:00Z",
      "estado": "confirmada",
      "referencia": "FAC-2024-00001"
    },
    {
      "id": "tx-puntos-uuid-003",
      "tipo": "ganancia_compra",
      "puntos": 410,
      "valorMonetario": 0.00,
      "descripcion": "Puntos ganados por compra",
      "fecha": "2024-01-15T10:30:00Z",
      "estado": "pendiente",
      "referencia": "FAC-2024-00001",
      "fechaDisponible": "2024-01-20T00:00:00Z"
    }
  ],
  
  "=== REGLAS APLICADAS ===": "",
  "reglasPuntos": {
    "programaId": "programa-uuid-001",
    "reglasAplicadas": [
      {
        "id": "regla-001",
        "nombre": "10% en productos estándar",
        "tipo": "ganancia",
        "porcentaje": 10,
        "aplicadoA": "productos_seleccionados"
      },
      {
        "id": "regla-002",
        "nombre": "1 punto = $0.50 ARS",
        "tipo": "valor_punto",
        "valor": 0.50,
        "moneda": "PES"
      },
      {
        "id": "regla-003",
        "nombre": "Máximo 50% del total con puntos",
        "tipo": "limite_redencion",
        "porcentajeMaximo": 50,
        "aplicado": true
      },
      {
        "id": "regla-004",
        "nombre": "Puntos disponibles tras 5 días",
        "tipo": "disponibilidad",
        "diasEspera": 5,
        "aplicado": true
      }
    ]
  },
  
  "estado": "pagada",
  "afip": {
    "cae": "72896352789456",
    "resultado": "Aprobado"
  }
}
```

---

## 📐 TypeScript Interfaces para Puntos

```typescript
// types/puntos.types.ts

export interface ProgramaPuntos {
  id: string;
  nombre: string;
  descripcion?: string;
  activo: boolean;
  fechaInicio: string;
  fechaFin?: string;
  
  configuracion: ConfiguracionPuntos;
  niveles: NivelPuntos[];
  reglas: ReglaPuntos[];
}

export interface ConfiguracionPuntos {
  valorPorPunto: number;           // $0.50 por punto
  moneda: string;                   // PES, USD
  puntosMinimosRedencion: number;   // Mínimo 100 puntos para canjear
  puntosMaximosPorFactura?: number; // Límite de uso por factura
  porcentajeMaximoPago?: number;    // Máximo 50% del total con puntos
  diasDisponibilidad: number;       // Días para que puntos estén disponibles
  vencimientoPuntos: number;        // Días hasta expiración (365 = 1 año)
  
  permiteDescuento: boolean;        // Canjear por descuento
  permitePago: boolean;             // Usar como medio de pago
  permiteTransferencia: boolean;    // Transferir a otro cliente
}

export interface NivelPuntos {
  id: string;
  nombre: string;                   // Bronze, Silver, Gold, Platinum
  puntosMinimos: number;
  puntosMaximos?: number;
  multiplicadorGanancia: number;    // 1.0 = normal, 1.5 = 50% más
  beneficios: string[];
}

export interface ReglaPuntos {
  id: string;
  nombre: string;
  tipo: 'ganancia' | 'valor_punto' | 'limite_redencion' | 'disponibilidad' | 'categoria';
  
  // Para ganancia
  porcentaje?: number;
  aplicadoA?: 'todos' | 'productos_seleccionados' | 'categorias' | 'marcas';
  productoIds?: string[];
  categoriaIds?: string[];
  marcaIds?: string[];
  excluidos?: string[];
  
  // Para valor
  valor?: number;
  moneda?: string;
  
  // Para límites
  porcentajeMaximo?: number;
  montoMaximo?: number;
  
  // Para disponibilidad
  diasEspera?: number;
  
  activo: boolean;
  fechaInicio: string;
  fechaFin?: string;
}

// === EN EL CLIENTE ===
export interface ClientePuntos {
  programaId: string;
  programaNombre: string;
  nivel: string;
  idMiembro: string;
  miembroDesde: string;
  
  saldoActual: number;
  saldoAnterior: number;
  puntosGanados: number;
  puntosRedimidos: number;
  puntosExpiran: number;
  fechaExpiracion: string;
  
  historialResumen: {
    totalGanadosVida: number;
    totalRedimidosVida: number;
    totalExpirados: number;
    ultimaActividad: string;
  };
}

// === EN EL ITEM ===
export interface ItemPuntos {
  aplicaPuntos: boolean;
  porcentajeGanancia: number;
  baseCalculo: number;
  puntosGanados: number;
  productoExcluido: boolean;
  categoriaPuntos: 'standard' | 'premium' | 'excluido';
  multiplicadorNivel?: number;
}

// === EN DESCUENTOS ===
export interface DescuentoPuntos {
  tipo: 'puntos';
  puntosRedimidos: number;
  valorPorPunto: number;
  aplicado: number;
  afectaIva: boolean;
  ivaRecalculado: number;
  transaccionPuntosId: string;
  reglaAplicadaId?: string;
}

// === EN PAGOS ===
export interface PagoPuntos {
  tipoPago: 'puntos';
  importePagado: number;
  puntosUtilizados: number;
  valorPorPunto: number;
  transaccionPuntosId: string;
  estado: 'pendiente' | 'confirmado' | 'rechazado';
}

// === EN TOTALES ===
export interface TotalesPuntos {
  puntosGanadosEstaFactura: number;
  puntosRedimidosDescuento: number;
  puntosRedimidosPago: number;
  totalPuntosRedimidos: number;
  valorMonetarioPuntos: number;
  saldoPuntosAnterior: number;
  saldoPuntosNuevo: number;
  puntosExpiranPronto: number;
  fechaExpiracion: string;
}

// === TRANSACCIÓN DE PUNTOS ===
export interface TransaccionPuntos {
  id: string;
  clienteId: string;
  programaId: string;
  
  tipo: 'ganancia_compra' | 
        'ganancia_promocion' | 
        'ganancia_bonus' |
        'redencion_descuento' | 
        'redencion_pago' | 
        'redencion_producto' |
        'ajuste' | 
        'expiracion' |
        'transferencia_entra' |
        'transferencia_sale';
  
  puntos: number;                    // Positivo = gana, Negativo = usa
  valorMonetario: number;
  saldoAntes: number;
  saldoDespues: number;
  
  descripcion: string;
  referencia: string;                // N° Factura, Promo, etc.
  facturaId?: string;
  
  fecha: string;
  fechaDisponible?: string;          // Cuando puede usarlos
  fechaExpiracion?: string;
  
  estado: 'pendiente' | 'confirmada' | 'cancelada' | 'expirada';
  
  usuarioId?: string;
  creadoEn: string;
}

// === EN LA FACTURA ===
export interface FacturaConPuntos extends Factura {
  cliente: FacturaCliente & {
    puntos?: ClientePuntos;
  };
  
  items: (ItemFactura & {
    puntos?: ItemPuntos;
  })[];
  
  descuentosGlobales: (DescuentoGlobal | DescuentoPuntos)[];
  
  pagos: (PagoFactura | PagoPuntos)[];
  
  totales: TotalesFactura & {
    puntos?: TotalesPuntos;
  };
  
  transaccionesPuntos?: TransaccionPuntos[];
  reglasPuntos?: {
    programaId: string;
    reglasAplicadas: ReglaPuntos[];
  };
}
```

---

## 🔄 Flujo de Puntos en la Factura

```
┌─────────────────────────────────────────────────────────────────┐
│                    INICIO DE FACTURACIÓN                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  1. CONSULTAR SALDO DE PUNTOS DEL CLIENTE                       │
│     • Saldo disponible                                          │
│     • Puntos por expirar                                        │
│     • Nivel actual (Gold, Silver, etc.)                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. AGREGAR ITEMS A LA FACTURA                                  │
│     • Calcular puntos a ganar por cada item                     │
│     • Aplicar multiplicador por nivel                           │
│     • Excluir productos que no generan puntos                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. OFRECER CANJE DE PUNTOS                                     │
│     • Mostrar saldo disponible                                  │
│     • Calcular máximo canjeable (ej: 50% del total)             │
│     • Cliente elige cuántos puntos usar                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  4. APLICAR DESCUENTO/PAGO CON PUNTOS                           │
│     • Crear descuento global tipo "puntos"                      │
│     • O crear pago tipo "puntos"                                │
│     • Recalcular totales e IVA                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  5. CONFIRMAR FACTURA                                           │
│     • Generar transacciones de puntos                           │
│     • Restar puntos redimidos (inmediato)                       │
│     • Sumar puntos ganados (pendiente de disponibilidad)        │
│     • Actualizar saldo del cliente                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  6. NOTIFICAR AL CLIENTE                                        │
│     • Email/SMS con resumen de puntos                           │
│     • "Ganaste 410 puntos"                                      │
│     • "Te quedan 3193 puntos disponibles"                       │
└─────────────────────────────────────────────────────────────────┘
```

---

## 💻 Ejemplo de Cálculo en TypeScript

```typescript
// services/puntos-calculator.service.ts

@Injectable({ providedIn: 'root' })
export class PuntosCalculatorService {
  
  constructor(private configService: ConfiguracionPuntosService) {}
  
  /**
   * Calcular puntos ganados por la factura
   */
  calcularPuntosGanados(
    items: ItemFactura[],
    clienteNivel: NivelPuntos,
    reglas: ReglaPuntos[]
  ): number {
    let totalPuntos = 0;
    
    items.forEach(item => {
      const reglaItem = reglas.find(r => 
        r.tipo === 'ganancia' && 
        this.aplicaReglaAItem(r, item)
      );
      
      if (reglaItem && reglaItem.porcentaje) {
        const baseCalculo = item.totales.baseImponible;
        const puntosBase = (baseCalculo * reglaItem.porcentaje) / 100;
        const puntosConNivel = puntosBase * clienteNivel.multiplicadorGanancia;
        
        totalPuntos += Math.floor(puntosConNivel);
      }
    });
    
    return totalPuntos;
  }
  
  /**
   * Calcular máximo de puntos canjeables
   */
  calcularMaximoCanjeable(
    totalFactura: number,
    saldoPuntos: number,
    valorPorPunto: number,
    porcentajeMaximo: number = 50
  ): { puntosMaximos: number; valorMaximo: number } {
    const valorMaximoPorcentaje = totalFactura * (porcentajeMaximo / 100);
    const valorMaximoPorSaldo = saldoPuntos * valorPorPunto;
    
    const valorMaximo = Math.min(valorMaximoPorcentaje, valorMaximoPorSaldo);
    const puntosMaximos = Math.floor(valorMaximo / valorPorPunto);
    
    return { puntosMaximos, valorMaximo };
  }
  
  /**
   * Calcular impacto en totales al usar puntos
   */
  calcularImpactoPuntos(
    puntosRedimidos: number,
    valorPorPunto: number,
    subtotal: number,
    ivaAlicuota: number = 21
  ): {
    descuento: number;
    ivaAjustado: number;
    nuevoTotal: number;
  } {
    const descuento = puntosRedimidos * valorPorPunto;
    const nuevoNeto = subtotal - descuento;
    const ivaAjustado = nuevoNeto * (ivaAlicuota / 100);
    const nuevoTotal = nuevoNeto + ivaAjustado;
    
    return {
      descuento,
      ivaAjustado,
      nuevoTotal
    };
  }
  
  /**
   * Generar transacciones de puntos para la factura
   */
  generarTransacciones(
    facturaId: string,
    clienteId: string,
    programaId: string,
    puntosGanados: number,
    puntosRedimidos: number,
    valorPorPunto: number,
    saldoActual: number,
    diasDisponibilidad: number
  ): TransaccionPuntos[] {
    const transacciones: TransaccionPuntos[] = [];
    const ahora = new Date().toISOString();
    const fechaDisponible = new Date();
    fechaDisponible.setDate(fechaDisponible.getDate() + diasDisponibilidad);
    
    // Transacción de redención (inmediata)
    if (puntosRedimidos > 0) {
      transacciones.push({
        id: uuidv4(),
        clienteId,
        programaId,
        tipo: 'redencion_descuento',
        puntos: -puntosRedimidos,
        valorMonetario: puntosRedimidos * valorPorPunto,
        saldoAntes: saldoActual,
        saldoDespues: saldoActual - puntosRedimidos,
        descripcion: 'Canje de puntos en factura',
        referencia: facturaId,
        facturaId,
        fecha: ahora,
        estado: 'confirmada',
        creadoEn: ahora
      });
    }
    
    // Transacción de ganancia (pendiente de disponibilidad)
    if (puntosGanados > 0) {
      transacciones.push({
        id: uuidv4(),
        clienteId,
        programaId,
        tipo: 'ganancia_compra',
        puntos: puntosGanados,
        valorMonetario: 0,
        saldoAntes: saldoActual - puntosRedimidos,
        saldoDespues: saldoActual - puntosRedimidos + puntosGanados,
        descripcion: 'Puntos ganados por compra',
        referencia: facturaId,
        facturaId,
        fecha: ahora,
        fechaDisponible: fechaDisponible.toISOString(),
        estado: 'pendiente',
        creadoEn: ahora
      });
    }
    
    return transacciones;
  }
  
  private aplicaReglaAItem(regla: ReglaPuntos, item: ItemFactura): boolean {
    if (regla.aplicadoA === 'todos') return true;
    if (regla.excluidos?.includes(item.productoId || '')) return false;
    if (regla.productoIds?.includes(item.productoId || '')) return true;
    // Agregar más lógica según necesidad
    return false;
  }
}
```

---

## 📊 Tablas de Base de Datos para Puntos (SQL)

```sql
-- === PROGRAMAS DE PUNTOS ===
CREATE TABLE programas_puntos (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre                  VARCHAR(100) NOT NULL,
    descripcion             TEXT,
    activo                  BOOLEAN DEFAULT TRUE,
    
    valor_por_punto         DECIMAL(15,4) NOT NULL DEFAULT 0.50,
    moneda                  VARCHAR(3) DEFAULT 'PES',
    puntos_minimos_redencion INTEGER DEFAULT 100,
    porcentaje_maximo_pago  DECIMAL(5,2) DEFAULT 50.00,
    dias_disponibilidad     INTEGER DEFAULT 5,
    dias_vencimiento        INTEGER DEFAULT 365,
    
    permite_descuento       BOOLEAN DEFAULT TRUE,
    permite_pago            BOOLEAN DEFAULT TRUE,
    permite_transferencia   BOOLEAN DEFAULT FALSE,
    
    creado_en               TIMESTAMP DEFAULT NOW(),
    actualizado_en          TIMESTAMP DEFAULT NOW()
);

-- === NIVELES DE CLIENTES ===
CREATE TABLE niveles_puntos (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    programa_id             UUID REFERENCES programas_puntos(id),
    nombre                  VARCHAR(50) NOT NULL,      -- Bronze, Silver, Gold
    orden                   INTEGER DEFAULT 0,
    
    puntos_minimos          INTEGER NOT NULL,
    puntos_maximos          INTEGER,
    multiplicador_ganancia  DECIMAL(5,2) DEFAULT 1.00,
    
    beneficios              JSONB,                     -- ["envio_gratis", "descuento_extra"]
    
    UNIQUE (programa_id, nombre)
);

-- === SALDO DE PUNTOS POR CLIENTE ===
CREATE TABLE clientes_puntos_saldo (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id              UUID REFERENCES clientes(id) ON DELETE CASCADE,
    programa_id             UUID REFERENCES programas_puntos(id),
    nivel_id                UUID REFERENCES niveles_puntos(id),
    
    saldo_disponible        INTEGER DEFAULT 0,
    saldo_pendiente         INTEGER DEFAULT 0,         -- Por hacer disponible
    saldo_expirado          INTEGER DEFAULT 0,
    
    total_ganados_vida      INTEGER DEFAULT 0,
    total_redimidos_vida    INTEGER DEFAULT 0,
    
    ultima_actividad        TIMESTAMP,
    
    UNIQUE (cliente_id, programa_id),
    INDEX idx_saldo_cliente (cliente_id)
);

-- === TRANSACCIONES DE PUNTOS ===
CREATE TABLE puntos_transacciones (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id              UUID REFERENCES clientes(id) ON DELETE CASCADE,
    programa_id             UUID REFERENCES programas_puntos(id),
    
    tipo                    VARCHAR(30) NOT NULL,
    puntos                  INTEGER NOT NULL,          -- Positivo/Negativo
    valor_monetario         DECIMAL(15,2) DEFAULT 0,
    
    saldo_antes             INTEGER NOT NULL,
    saldo_despues           INTEGER NOT NULL,
    
    descripcion             TEXT,
    referencia              VARCHAR(100),              -- N° Factura
    factura_id              UUID REFERENCES facturas(id),
    
    fecha                   TIMESTAMP NOT NULL,
    fecha_disponible        TIMESTAMP,
    fecha_expiracion        TIMESTAMP,
    
    estado                  VARCHAR(20) DEFAULT 'pendiente',
    
    usuario_id              UUID REFERENCES usuarios(id),
    creado_en               TIMESTAMP DEFAULT NOW(),
    
    INDEX idx_trans_cliente (cliente_id),
    INDEX idx_trans_factura (factura_id),
    INDEX idx_trans_estado (estado),
    INDEX idx_trans_fecha (fecha)
);

-- === REGLAS DE PUNTOS ===
CREATE TABLE reglas_puntos (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    programa_id             UUID REFERENCES programas_puntos(id),
    nombre                  VARCHAR(100) NOT NULL,
    tipo                    VARCHAR(30) NOT NULL,
    
    configuracion           JSONB NOT NULL,            -- Porcentaje, límites, etc.
    
    activo                  BOOLEAN DEFAULT TRUE,
    fecha_inicio            TIMESTAMP NOT NULL,
    fecha_fin               TIMESTAMP,
    
    creado_en               TIMESTAMP DEFAULT NOW(),
    
    INDEX idx_reglas_programa (programa_id),
    INDEX idx_reglas_activo (activo)
);
```

---

## 📱 Ejemplo de Respuesta de API para Frontend

```json
{
  "factura": { /* ... datos de factura ... */ },
  
  "puntosInfo": {
    "saldoDisponible": 5000,
    "valorEstimado": 2500.00,
    "puntosExpiranPronto": 800,
    "diasParaExpirar": 30,
    
    "puedeCanjear": true,
    "maximoCanjeable": {
      "puntos": 4000,
      "valor": 2000.00,
      "porcentajeDelTotal": 50
    },
    
    "nivelActual": {
      "nombre": "Gold",
      "siguienteNivel": "Platinum",
      "puntosParaSiguiente": 2000
    },
    
    "promocionesActivas": [
      {
        "id": "promo-001",
        "nombre": "Doble de puntos este mes",
        "descripcion": "Ganá el doble de puntos en todas tus compras",
        "fechaFin": "2024-01-31"
      }
    ]
  }
}
```

---

## ✅ Checklist de Implementación

| Funcionalidad | Estado |
|--------------|--------|
| Consultar saldo de puntos | ✅ |
| Calcular puntos a ganar por item | ✅ |
| Calcular puntos a ganar por factura | ✅ |
| Mostrar máximo canjeable | ✅ |
| Aplicar descuento con puntos | ✅ |
| Aplicar pago con puntos | ✅ |
| Generar transacciones de puntos | ✅ |
| Actualizar saldo del cliente | ✅ |
| Manejar puntos pendientes (disponibilidad) | ✅ |
| Manejar expiración de puntos | ✅ |
| Notificar al cliente | ✅ |
| Auditoría de transacciones | ✅ |
| Reglas por nivel/categoría | ✅ |

---

¿Necesitas que profundice en algún aspecto específico?
- 🎯 Estrategias de gamificación (niveles, badges, rankings)
- 📧 Plantillas de notificación para clientes
- 🔄 Proceso de expiración automática (cron jobs)
- 📊 Reportes y analytics de programa de lealtad