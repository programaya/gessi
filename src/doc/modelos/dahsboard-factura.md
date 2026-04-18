# 🗄️ Estrategia de Almacenamiento y Analytics para Facturas JSON

Excelente pregunta. Cuando trabajas con documentos JSON grandes en memoria, necesitas una **estrategia en capas** para equilibrar performance, persistencia y analytics.

---

## 📊 Estrategia de Retención en Memoria (Caching Tier)

### Niveles de Cache Recomendados

```typescript
// services/cache-strategy.service.ts

export interface CacheConfig {
  // === NIVEL 1: MEMORIA ACTIVA (RAM) ===
  activeTTL: number;              // 15-30 minutos para factura en edición
  maxActiveItems: number;         // Máx 5-10 facturas activas
  activeLRU: boolean;             // Usar Least Recently Used
  
  // === NIVEL 2: MEMORIA RECIENTE ===
  recentTTL: number;              // 24 horas para facturas del día
  maxRecentItems: number;         // Máx 100-500 documentos
  
  // === NIVEL 3: PERSISTENCIA LOCAL ===
  localRetentionDays: number;     // 30-90 días según almacenamiento disponible
  compressAfterDays: number;      // Comprimir después de 7 días
  
  // === NIVEL 4: ARCHIVO/HISTÓRICO ===
  archiveAfterDays: number;       // Mover a archivo después de 90 días
  deleteAfterDays: number;        // Eliminar localmente después de 365 días
}

export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  activeTTL: 30 * 60 * 1000,           // 30 minutos
  maxActiveItems: 5,
  activeLRU: true,
  
  recentTTL: 24 * 60 * 60 * 1000,      // 24 horas
  maxRecentItems: 200,
  
  localRetentionDays: 90,
  compressAfterDays: 7,
  
  archiveAfterDays: 90,
  deleteAfterDays: 365
};
```

### Implementación de Cache por Niveles

```typescript
// services/factura-cache.service.ts

@Injectable({ providedIn: 'root' })
export class FacturaCacheService {
  
  // Nivel 1: Memoria activa (Map con LRU)
  private activeCache = new Map<string, {
    data: any,
    lastAccess: number,
    type: 'presupuesto' | 'pedido' | 'factura' | 'envio'
  }>();
  
  // Nivel 2: IndexedDB para persistencia local
  private db: IDBPDatabase<FacturaDBSchema>;
  
  constructor(
    private config: CacheConfig = DEFAULT_CACHE_CONFIG,
    private compressor: CompressionService,
    private analytics: AnalyticsSyncService
  ) {
    this.initDatabase();
    this.startCleanupInterval();
  }
  
  /**
   * Guardar factura en cache (sigue la estrategia de niveles)
   */
  async save(factura: any): Promise<void> {
    const id = factura.id;
    const now = Date.now();
    
    // === NIVEL 1: Memoria Activa ===
    if (factura.estado === 'borrador' || factura.estado === 'pendiente') {
      // Mantener en RAM si está en edición
      this.activeCache.set(id, {
        data: factura,
        lastAccess: now,
        type: factura.tipoDocumento
      });
      this.enforceActiveLimit();
      return;
    }
    
    // === NIVEL 2: IndexedDB (Reciente) ===
    if (this.isRecent(factura.fechaEmision)) {
      await this.saveToIndexedDB(id, factura, 'recent');
      // Remover de memoria activa si existe
      this.activeCache.delete(id);
      return;
    }
    
    // === NIVEL 3: Persistencia comprimida ===
    if (this.shouldCompress(factura.fechaEmision)) {
      const compressed = await this.compressor.compress(factura);
      await this.saveToIndexedDB(id, compressed, 'compressed');
      return;
    }
    
    // === NIVEL 4: Archivo/Backup externo ===
    if (this.shouldArchive(factura.fechaEmision)) {
      await this.archiveToStorage(id, factura);
      await this.deleteFromLocal(id);
      return;
    }
  }
  
  /**
   * Obtener factura (busca en todos los niveles)
   */
  async get(id: string): Promise<any | null> {
    // Nivel 1: Memoria activa
    const active = this.activeCache.get(id);
    if (active) {
      active.lastAccess = Date.now();
      return active.data;
    }
    
    // Nivel 2-3: IndexedDB
    const persisted = await this.getFromIndexedDB(id);
    if (persisted) {
      // Promover a memoria activa si es reciente
      if (this.isRecent(persisted.fechaEmision)) {
        this.activeCache.set(id, {
          data: persisted,
          lastAccess: Date.now(),
          type: persisted.tipoDocumento
        });
      }
      return persisted;
    }
    
    // Nivel 4: Intentar restaurar desde archivo
    const archived = await this.restoreFromArchive(id);
    if (archived) {
      await this.saveToIndexedDB(id, archived, 'recent');
      return archived;
    }
    
    return null;
  }
  
  /**
   * Limpieza automática periódica
   */
  private startCleanupInterval(): void {
    // Ejecutar cada hora
    setInterval(async () => {
      await this.cleanupExpired();
      await this.syncAnalytics();
    }, 60 * 60 * 1000);
  }
  
  private async cleanupExpired(): Promise<void> {
    const now = Date.now();
    const cutoffRecent = now - this.config.recentTTL;
    const cutoffLocal = now - (this.config.localRetentionDays * 24 * 60 * 60 * 1000);
    
    // Limpiar memoria activa por TTL y LRU
    for (const [id, entry] of this.activeCache) {
      if (now - entry.lastAccess > this.config.activeTTL) {
        // Persistir antes de remover si es necesario
        if (entry.type !== 'borrador') {
          await this.saveToIndexedDB(id, entry.data, 'recent');
        }
        this.activeCache.delete(id);
      }
    }
    this.enforceActiveLimit();
    
    // Limpiar IndexedDB por fecha
    await this.deleteFromIndexedDBBefore(cutoffLocal);
  }
}
```

---

## 🗄️ Bases de Datos JSON para Analytics y Dashboard

### Opción 1: **MongoDB** (Recomendada para JSON nativo)

```json
// Colección: facturas_analytics (documentos pre-agregados)
{
  "_id": "analytics-2024-01-15",
  "fecha": "2024-01-15",
  "periodo": "diario",
  
  "resumen": {
    "totalFacturas": 156,
    "totalVentas": 4520000.00,
    "ticketPromedio": 28974.36,
    "clientesUnicos": 89,
    "nuevosClientes": 12
  },
  
  "porCanal": {
    "tienda_online": { "facturas": 98, "ventas": 2890000.00 },
    "marketplace": { "facturas": 34, "ventas": 980000.00 },
    "pos": { "facturas": 24, "ventas": 650000.00 }
  },
  
  "porProducto": [
    {
      "productoId": "prod-123",
      "sku": "SKU-001",
      "descripcion": "Producto Ejemplo",
      "cantidadVendida": 45,
      "ingresos": 125000.00,
      "margen": 0.35
    }
  ],
  
  "porMetodoPago": {
    "tarjeta_credito": { "count": 67, "monto": 2100000.00 },
    "transferencia": { "count": 23, "monto": 890000.00 },
    "efectivo": { "count": 45, "monto": 1200000.00 },
    "puntos": { "count": 21, "monto": 330000.00 }
  },
  
  "metricasPuntos": {
    "puntosGanados": 12500,
    "puntosRedimidos": 4200,
    "valorMonetarioRedimido": 2100.00,
    "clientesConPuntos": 67
  },
  
  "createdAt": "2024-01-16T00:05:00Z",
  "updatedAt": "2024-01-16T00:05:00Z"
}
```

**Ventajas de MongoDB:**
- ✅ Nativo JSON/BSON
- ✅ Consultas complejas con agregaciones
- ✅ Escalabilidad horizontal
- ✅ Índices en campos anidados
- ✅ Cambios en schema sin migraciones

---

### Opción 2: **PostgreSQL con JSONB** (Mejor para integridad + flexibilidad)

```sql
-- Tabla: analytics_facturas_diarias
CREATE TABLE analytics_facturas_diarias (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha DATE NOT NULL UNIQUE,
    
    -- Métricas pre-calculadas en columnas normales (para queries rápidas)
    total_facturas INTEGER DEFAULT 0,
    total_ventas DECIMAL(15,2) DEFAULT 0,
    ticket_promedio DECIMAL(10,2),
    clientes_unicos INTEGER,
    
    -- Datos detallados en JSONB (flexibilidad para dashboard)
    detalle JSONB NOT NULL DEFAULT '{}',
    
    -- Metadatos
    periodo VARCHAR(20) DEFAULT 'diario', -- diario, semanal, mensual
    creado_en TIMESTAMP DEFAULT NOW(),
    actualizado_en TIMESTAMP DEFAULT NOW(),
    
    -- Índices para performance
    INDEX idx_analytics_fecha (fecha),
    INDEX idx_analytics_periodo (periodo),
    GIN INDEX idx_analytics_detalle (detalle)  -- Índice GIN para JSONB
);

-- Ejemplo de inserción
INSERT INTO analytics_facturas_diarias (fecha, total_facturas, total_ventas, detalle)
VALUES (
  '2024-01-15',
  156,
  4520000.00,
  '{
    "porCanal": {
      "tienda_online": {"facturas": 98, "ventas": 2890000.00},
      "marketplace": {"facturas": 34, "ventas": 980000.00}
    },
    "topProductos": [
      {"sku": "SKU-001", "ventas": 125000.00, "cantidad": 45}
    ],
    "metricasPuntos": {
      "ganados": 12500,
      "redimidos": 4200
    }
  }'::jsonb
);

-- Query para dashboard: ventas por canal en últimos 30 días
SELECT 
  fecha,
  detalle->'porCanal'->'tienda_online'->>'ventas' as ventas_online,
  detalle->'porCanal'->'marketplace'->>'ventas' as ventas_marketplace
FROM analytics_facturas_diarias
WHERE fecha >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY fecha;
```

**Ventajas de PostgreSQL + JSONB:**
- ✅ Integridad relacional + flexibilidad JSON
- ✅ Consultas SQL + operadores JSONB
- ✅ Transacciones ACID
- ✅ Backup/replicación maduros
- ✅ Ideal si ya usas PostgreSQL

---

### Opción 3: **Firebase/Firestore** (Para apps móviles/web en tiempo real)

```typescript
// Estructura de colección Firestore

// Colección: analytics/daily/2024-01-15
{
  "fecha": "2024-01-15",
  "resumen": {
    "totalFacturas": 156,
    "totalVentas": 4520000.00,
    "ticketPromedio": 28974.36
  },
  "porCanal": {
    "tienda_online": { "facturas": 98, "ventas": 2890000.00 },
    "marketplace": { "facturas": 34, "ventas": 980000.00 }
  },
  "topProductos": [
    { "sku": "SKU-001", "ventas": 125000.00, "cantidad": 45 }
  ],
  "metricasPuntos": {
    "ganados": 12500,
    "redimidos": 4200
  },
  "createdAt": Timestamp,
  "updatedAt": Timestamp
}

// Colección: analytics/realtime/metrics
// Para dashboard en tiempo real (actualización cada 5 min)
{
  "timestamp": "2024-01-15T14:30:00Z",
  "ventasHoy": 1250000.00,
  "facturasHoy": 45,
  "clientesActivos": 12,
  "carritosAbandonados": 8,
  "conversionRate": 0.15
}
```

**Ventajas de Firestore:**
- ✅ Sincronización en tiempo real
- ✅ Offline-first nativo
- ✅ Escalado automático
- ✅ Integración fácil con Angular/React

---

## 📈 Estructura JSON para Dashboard (Datos Pre-Agregados)

### Resumen Ejecutivo (Para cards del dashboard)

```json
{
  "dashboardSummary": {
    "periodo": {
      "desde": "2024-01-01",
      "hasta": "2024-01-31",
      "tipo": "mensual"
    },
    "kpi": {
      "ventasTotales": 45200000.00,
      "variacionVsMesAnterior": 12.5,
      "facturasEmitidas": 1256,
      "ticketPromedio": 35987.26,
      "clientesActivos": 456,
      "nuevosClientes": 89,
      "tasaConversion": 0.23
    },
    "puntos": {
      "emitidos": 125000,
      "redimidos": 45000,
      "valorRedimido": 22500.00,
      "participacionEnVentas": 0.05
    }
  }
}
```

### Ventas por Canal (Para gráfico de barras)

```json
{
  "ventasPorCanal": {
    "labels": ["Tienda Online", "Marketplace", "POS", "WhatsApp"],
    "datasets": [
      {
        "label": "Ventas ($)",
        "data": [28900000, 9800000, 5200000, 1300000],
        "backgroundColor": ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"]
      },
      {
        "label": "Facturas",
        "data": [678, 234, 189, 155],
        "yAxisID": "facturas"
      }
    ]
  }
}
```

### Evolución Temporal (Para gráfico de línea)

```json
{
  "evolucionVentas": {
    "periodo": "diario",
    "labels": ["01/01", "02/01", "03/01", "...", "31/01"],
    "datasets": [
      {
        "label": "Ventas Diarias",
        "data": [125000, 189000, 156000, "...", 234000],
        "borderColor": "#3B82F6",
        "tension": 0.4
      },
      {
        "label": "Promedio Móvil 7 días",
        "data": [null, null, null, 145000, "...", 198000],
        "borderColor": "#94A3B8",
        "borderDash": [5, 5]
      }
    ]
  }
}
```

### Top Productos (Para tabla/ranking)

```json
{
  "topProductos": {
    "periodo": "mensual",
    "items": [
      {
        "rank": 1,
        "productoId": "prod-123",
        "sku": "SKU-001",
        "descripcion": "Producto Ejemplo Premium",
        "categoria": "Electrónica",
        "cantidadVendida": 456,
        "ingresos": 1250000.00,
        "margen": 0.35,
        "variacionVsMesAnterior": 15.2
      },
      {
        "rank": 2,
        "productoId": "prod-456",
        "sku": "SKU-002",
        "descripcion": "Servicio Profesional",
        "categoria": "Servicios",
        "cantidadVendida": 89,
        "ingresos": 890000.00,
        "margen": 0.72,
        "variacionVsMesAnterior": -3.1
      }
    ],
    "metadata": {
      "totalProductos": 1250,
      "productosConVentas": 234,
      "fechaActualizacion": "2024-02-01T00:05:00Z"
    }
  }
}
```

---

## 🔄 Servicio de Sincronización de Analytics

```typescript
// services/analytics-sync.service.ts

@Injectable({ providedIn: 'root' })
export class AnalyticsSyncService {
  
  constructor(
    private http: HttpClient,
    private localCache: FacturaCacheService,
    private config: AnalyticsConfig
  ) {}
  
  /**
   * Agregar evento para analytics (cola local)
   */
  async trackEvent(event: AnalyticsEvent): Promise<void> {
    const queuedEvent = {
      ...event,
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      synced: false,
      retries: 0
    };
    
    // Guardar en IndexedDB local (cola de salida)
    await this.saveToQueue(queuedEvent);
    
    // Intentar sincronizar inmediatamente si hay conexión
    if (navigator.onLine) {
      await this.flushQueue();
    }
  }
  
  /**
   * Procesar facturas para generar agregados diarios
   */
  async processDailyAggregates(fecha: Date): Promise<AnalyticsAggregate> {
    const startOfDay = new Date(fecha);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(fecha);
    endOfDay.setHours(23, 59, 59, 999);
    
    // Obtener facturas del día desde almacenamiento local/remoto
    const facturas = await this.getFacturasByDateRange(startOfDay, endOfDay);
    
    // Calcular agregados
    const aggregate: AnalyticsAggregate = {
      fecha: fecha.toISOString().split('T')[0],
      periodo: 'diario',
      resumen: this.calcularResumen(facturas),
      porCanal: this.agruparPorCanal(facturas),
      porProducto: this.agruparPorProducto(facturas),
      porMetodoPago: this.agruparPorPago(facturas),
      metricasPuntos: this.calcularMetricasPuntos(facturas),
      createdAt: new Date().toISOString()
    };
    
    // Guardar en base de analytics
    await this.saveAggregate(aggregate);
    
    // Notificar dashboard si está conectado
    this.notifyDashboardUpdate(aggregate);
    
    return aggregate;
  }
  
  /**
   * Sincronización en background (Service Worker / Background Sync)
   */
  async backgroundSync(): Promise<SyncResult> {
    const pendingEvents = await this.getPendingEvents();
    
    if (pendingEvents.length === 0) {
      return { success: true, synced: 0, message: 'No hay eventos pendientes' };
    }
    
    try {
      const response = await this.http.post(
        `${this.config.apiUrl}/analytics/batch`,
        { events: pendingEvents },
        { headers: { 'Content-Type': 'application/json' } }
      ).toPromise();
      
      // Marcar como sincronizados
      await this.markAsSynced(pendingEvents.map(e => e.id));
      
      return { 
        success: true, 
        synced: pendingEvents.length,
        message: `Sincronizados ${pendingEvents.length} eventos`
      };
      
    } catch (error) {
      // Incrementar reintentos
      await this.incrementRetries(pendingEvents.map(e => e.id));
      
      return { 
        success: false, 
        synced: 0,
        error: error.message,
        message: 'Error de sincronización, reintentando luego'
      };
    }
  }
}
```

---

## 📋 Matriz de Decisión: ¿Qué base de datos elegir?

| Criterio | MongoDB | PostgreSQL+JSONB | Firebase/Firestore | IndexedDB (Local) |
|----------|---------|-----------------|-------------------|------------------|
| **Formato Nativo** | ✅ BSON/JSON | ✅ JSONB | ✅ JSON | ✅ JSON |
| **Consultas Complejas** | ✅ Excelente | ✅ Excelente | ⚠️ Limitado | ⚠️ Básico |
| **Tiempo Real** | ⚠️ Con Change Streams | ⚠️ Con LISTEN/NOTIFY | ✅ Nativo | ❌ Local only |
| **Offline-First** | ❌ | ❌ | ✅ Excelente | ✅ Nativo |
| **Escalabilidad** | ✅ Horizontal | ⚠️ Vertical/Read replicas | ✅ Automática | ❌ Device-only |
| **Integridad Datos** | ⚠️ Schema-less | ✅ ACID + FKs | ⚠️ Eventual consistency | ⚠️ Transacciones básicas |
| **Costo** | $$ (self-hosted) | $ (open source) | $$ (pay per use) | ✅ Gratis |
| **Ideal Para** | Analytics pesado | Sistema híbrido | Apps móviles/web | Cache local |

---

## 🎯 Recomendación Final por Caso de Uso

### Para tu caso (App Angular + JSON + Dashboard):

```
┌─────────────────────────────────────────────────────────────────┐
│  ARQUITECTURA RECOMENDADA                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  [Dispositivo Cliente]                                          │
│  ├── Memoria RAM: Facturas activas (< 30 min)                   │
│  ├── IndexedDB: Facturas recientes (< 90 días)                  │
│  ├── Compression: Documentos antiguos comprimidos               │
│  └── Background Sync: Envío asíncrono a servidor                │
│                                                                  │
│  [Servidor Backend]                                             │
│  ├── PostgreSQL + JSONB: Datos transaccionales + analytics      │
│  ├── Redis: Cache de queries frecuentes del dashboard           │
│  ├── MongoDB (opcional): Agregados pesados si crece mucho       │
│  └── Object Storage: Archivos PDF/JSON históricos (> 1 año)     │
│                                                                  │
│  [Dashboard]                                                    │
│  ├── API GraphQL/REST: Consultas pre-agregadas                  │
│  ├── WebSockets: Actualizaciones en tiempo real                 │
│  └── Materialized Views: Refresh cada 5-15 min según necesidad  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Configuración sugerida de retención:

```typescript
export const RETENCION_RECOMENDADA = {
  // En dispositivo (almacenamiento limitado)
  dispositivo: {
    memoriaActiva: '30 minutos',      // Facturas en edición
    indexedDBReciente: '90 días',     // Acceso rápido
    comprimido: '180 días',           // Acceso bajo demanda
    eliminarLocal: '365 días'         // Después de archivar
  },
  
  // En servidor (analytics)
  servidor: {
    datosDetallados: '24 meses',      // Para drill-down
    agregadosDiarios: '5+ años',      // Para tendencias
    agregadosMensuales: 'Indefinido', // Para reportes históricos
    logsAuditoria: '7 años'           // Requisito fiscal
  }
};
```

---

## 🚀 Bonus: Script de Migración de JSON a Analytics

```typescript
// scripts/migrate-to-analytics.ts

/**
 * Migrar facturas JSON locales a estructura de analytics
 */
async function migrateFacturasToAnalytics(
  facturas: any[],
  periodo: 'diario' | 'semanal' | 'mensual'
): Promise<AnalyticsAggregate> {
  
  const grouped = groupBy(facturas, f => {
    const date = new Date(f.fechaEmision);
    if (periodo === 'diario') return date.toISOString().split('T')[0];
    if (periodo === 'semanal') return getWeekIdentifier(date);
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}`;
  });
  
  const aggregates = [];
  
  for (const [periodoKey, facturasPeriodo] of Object.entries(grouped)) {
    const aggregate = {
      periodo: periodoKey,
      tipo: periodo,
      
      resumen: {
        totalFacturas: facturasPeriodo.length,
        totalVentas: sum(facturasPeriodo, f => f.totales?.total || 0),
        ticketPromedio: avg(facturasPeriodo, f => f.totales?.total || 0),
        clientesUnicos: new Set(facturasPeriodo.map(f => f.cliente?.id)).size
      },
      
      porCanal: aggregateBy(facturasPeriodo, f => f.canal?.tipo),
      porProducto: aggregateProductos(facturasPeriodo),
      porMetodoPago: aggregateBy(facturasPeriodo, f => f.pagos?.[0]?.metodo),
      
      metricasPuntos: {
        ganados: sum(facturasPeriodo, f => f.totales?.puntos?.puntosGanados || 0),
        redimidos: sum(facturasPeriodo, f => f.totales?.puntos?.puntosRedimidos || 0)
      },
      
      metadata: {
        processedAt: new Date().toISOString(),
        sourceCount: facturasPeriodo.length
      }
    };
    
    aggregates.push(aggregate);
  }
  
  return aggregates;
}
```

---

¿Necesitas que profundice en algún aspecto específico?
- 🔧 Configuración de IndexedDB con Dexie.js para el cache local
- 📊 Queries de agregación optimizadas para MongoDB/PostgreSQL
- 🔄 Estrategias de sincronización offline/online con conflict resolution
- 🎨 Estructura JSON específica para librerías de gráficos (Chart.js, ApexCharts, etc.)