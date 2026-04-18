# 🛒 Sistema JSON Completo para E-Commerce
## (Presupuestos → Pedidos → Facturas → Envíos)

Excelente. Vamos a crear un **sistema unificado de documentos comerciales** en JSON que cubra todo el ciclo de venta e-commerce, manteniendo la trazabilidad completa entre documentos relacionados.

---

## 📋 Diagrama del Flujo de Documentos

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│ PRESUPUESTO │ ───► │   PEDIDO    │ ───► │  FACTURA    │ ───► │    ENVÍO    │
│   (Quote)   │      │  (Order)    │      │  (Invoice)  │      │ (Shipping)  │
└─────────────┘      └─────────────┘      └─────────────┘      └─────────────┘
       │                    │                    │                    │
       │                    │                    │                    │
       ▼                    ▼                    ▼                    ▼
  • Cotización         • Confirmación       • Fiscal             • Logística
  • Validez            • Pago               • CAE                • Tracking
  • Descuentos         • Envío              • AFIP               • Entrega
  • Cliente            • Facturación        • Contable           • Devoluciones
```

---

## 🗂️ ESTRUCTURA JSON MAESTRA

### 1. Presupuesto (Quote/Cotización)

```json
{
  "id": "presupuesto-uuid-001",
  "tipoDocumento": "presupuesto",
  "numero": 1001,
  "codigoInterno": "PRES-2024-001001",
  "fechaEmision": "2024-01-15T10:30:00Z",
  "fechaValidez": "2024-02-15T23:59:59Z",
  "estado": "pendiente",
  
  "=== CANAL DE VENTA ===": "",
  "canal": {
    "tipo": "ecommerce",
    "origen": "tienda_online",
    "website": "https://tienda.ejemplo.com",
    "sessionId": "sess-abc123",
    "utmSource": "google",
    "utmMedium": "cpc",
    "utmCampaign": "verano2024",
    "dispositivo": "desktop",
    "navegador": "Chrome 120",
    "ipCliente": "192.168.1.100"
  },
  
  "=== CLIENTE ===": "",
  "cliente": {
    "id": "cliente-uuid-123",
    "tipoDocumento": "CUIT",
    "numeroDocumento": "20123456789",
    "razonSocial": "Empresa Ejemplo S.A.",
    "nombreFantasia": "Ejemplo Store",
    "condicionIva": "Responsable Inscripto",
    "email": "contacto@ejemplo.com",
    "telefono": "+54 11 1234-5678",
    "esClienteNuevo": false,
    "fechaRegistro": "2022-03-15T00:00:00Z",
    "totalComprasPrevias": 15,
    "montoTotalComprasPrevias": 1250000.00,
    
    "puntos": {
      "programaId": "programa-uuid-001",
      "nivel": "Gold",
      "saldoActual": 5000,
      "idMiembro": "MEM-2022-001234"
    }
  },
  
  "=== DIRECCIONES ===": "",
  "direccionFacturacion": {
    "tipo": "fiscal",
    "calle": "Av. Corrientes",
    "numero": "1234",
    "piso": "5",
    "departamento": "B",
    "ciudad": "Buenos Aires",
    "provincia": "Buenos Aires",
    "codPostal": "C1043",
    "pais": "Argentina",
    "latitud": -34.6037,
    "longitud": -58.3816
  },
  
  "direccionEnvio": {
    "tipo": "envio",
    "etiqueta": "Oficina",
    "calle": "Av. Santa Fe",
    "numero": "2500",
    "piso": "3",
    "departamento": "A",
    "ciudad": "Buenos Aires",
    "provincia": "Buenos Aires",
    "codPostal": "C1425",
    "pais": "Argentina",
    "latitud": -34.5956,
    "longitud": -58.4033,
    "instrucciones": "Timbre 3A. Dejar en recepción.",
    "esDomicilioAlternativo": true
  },
  
  "=== ITEMS DEL PRESUPUESTO ===": "",
  "items": [
    {
      "id": "item-uuid-001",
      "productoId": "prod-uuid-123",
      "sku": "SKU-001",
      "codigoBarras": "7791234567890",
      "descripcion": "Producto Ejemplo Premium",
      "descripcionCorta": "Producto Premium",
      "categoria": "Electrónica",
      "subcategoria": "Audio",
      "marca": "AudioTech",
      "modelo": "AT-500",
      
      "cantidad": 2.0,
      "unidadMedida": "unidad",
      
      "precios": {
        "lista": 1200.00,
        "unitario": 1000.00,
        "costo": 600.00,
        "moneda": "PES"
      },
      
      "descuento": {
        "tipo": "porcentaje",
        "valor": 10.0,
        "aplicado": 200.00,
        "motivo": "Descuento por volumen",
        "codigoPromocion": null
      },
      
      "stock": {
        "disponible": 150,
        "reservado": 10,
        "enTransito": 50,
        "deposito": "deposito-central-01",
        "fechaDisponibilidad": null
      },
      
      "variantes": {
        "color": "Negro",
        "talle": "M",
        "peso": "500g",
        "dimensiones": "20x15x10 cm"
      },
      
      "imagenes": [
        "https://cdn.ejemplo.com/prod-001-1.jpg",
        "https://cdn.ejemplo.com/prod-001-2.jpg"
      ],
      
      "puntos": {
        "aplicaPuntos": true,
        "porcentajeGanancia": 10,
        "puntosGanados": 200
      },
      
      "impuestos": {
        "ivaAlicuota": 21.0,
        "ivaImporte": 420.00,
        "impuestosInternos": 0.00
      },
      
      "totales": {
        "baseImponible": 2000.00,
        "totalItem": 2420.00
      },
      
      "personalizacion": {
        "grabado": "Empresa Ejemplo",
        "mensaje": "Gracias por tu compra"
      },
      
      "orden": 1
    }
  ],
  
  "=== ENVÍO Y LOGÍSTICA ===": "",
  "envio": {
    "metodo": "standard",
    "transportista": "correo-argentino",
    "servicio": "Encomienda Clásica",
    "costo": 2500.00,
    "gratis": false,
    "gratisPor": "monto_minimo",
    "montoMinimoGratis": 50000.00,
    "tiempoEstimado": {
      "min": 3,
      "max": 5,
      "unidad": "dias_habiles"
    },
    "fechaEstimadaEntrega": "2024-01-20",
    "tracking": null,
    "seguro": {
      "incluido": true,
      "valorAsegurado": 5000.00,
      "costo": 150.00
    },
    "retiroEnTienda": {
      "disponible": true,
      "sucursal": "sucursal-centro",
      "direccion": "Av. Corrientes 1234",
      "horario": "Lun-Vie 9-18hs",
      "costo": 0.00
    }
  },
  
  "=== PAGOS ===": "",
  "pagos": [
    {
      "id": "pago-uuid-001",
      "metodo": "tarjeta_credito",
      "procesador": "mercadopago",
      "cuotas": 3,
      "sinInteres": true,
      "importe": 2420.00,
      "estado": "pendiente",
      "linkPago": "https://mpago.la/abc123",
      "vencimientoLink": "2024-01-16T10:30:00Z"
    }
  ],
  
  "=== DESCUENTOS GLOBALES ===": "",
  "descuentosGlobales": [
    {
      "id": "desc-uuid-001",
      "descripcion": "Descuento por primera compra",
      "tipo": "porcentaje",
      "valor": 5.0,
      "aplicado": 121.00,
      "codigoPromocion": "PRIMERACOMPRA",
      "afectaIva": true
    }
  ],
  
  "=== TOTALES ===": "",
  "totales": {
    "subtotal": 4000.00,
    "descuentos": 321.00,
    "netoImponible": 3679.00,
    
    "iva": [
      {
        "alicuota": 21.0,
        "baseImponible": 3679.00,
        "importe": 772.59
      }
    ],
    
    "percepciones": {
      "ingresosBrutos": 0.00,
      "iva": 0.00,
      "municipal": 0.00
    },
    
    "impuestosInternos": 0.00,
    "envio": 2500.00,
    "seguro": 150.00,
    "otros": 0.00,
    
    "totalProductos": 4451.59,
    "totalGeneral": 7101.59,
    
    "puntos": {
      "puntosGanadosEstaCompra": 410,
      "puntosRedimidos": 0,
      "valorMonetarioPuntos": 0.00
    }
  },
  
  "=== COMERCIO ELECTRÓNICO ===": "",
  "ecommerce": {
    "carritoId": "cart-abc123",
    "checkoutId": "checkout-xyz789",
    "abandonoRecuperado": false,
    "cuponAplicado": "PRIMERACOMPRA",
    "giftCard": {
      "aplicado": false,
      "codigo": null,
      "monto": 0.00
    },
    "programaLealtad": {
      "puntosUsar": 0,
      "puntosGanar": 410
    },
    "suscripcion": {
      "esSuscripcion": false,
      "frecuencia": null,
      "proximaEntrega": null
    },
    "regalo": {
      "esRegalo": false,
      "mensajeRegalo": null,
      "ocultarPrecios": false
    }
  },
  
  "=== NOTAS Y COMUNICACIÓN ===": "",
  "notas": {
    "cliente": "Por favor entregar en horario de mañana",
    "internas": "Cliente VIP - Prioridad alta",
    "packaging": "Incluir tarjeta de agradecimiento"
  },
  
  "=== AUDITORÍA ===": "",
  "auditoria": {
    "creadoPor": "cliente",
    "creadoEn": "2024-01-15T10:30:00Z",
    "actualizadoEn": "2024-01-15T10:30:00Z",
    "ip": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "historial": [
      {
        "accion": "creado",
        "fecha": "2024-01-15T10:30:00Z",
        "usuario": "cliente-uuid-123",
        "detalle": "Presupuesto generado desde carrito"
      }
    ]
  },
  
  "=== DOCUMENTOS RELACIONADOS ===": "",
  "relacionados": {
    "pedidoId": null,
    "facturaId": null,
    "envioId": null,
    "presupuestoAnterior": null,
    "cotizacionReferencia": null
  }
}
```

---

### 2. Pedido (Order)

```json
{
  "id": "pedido-uuid-001",
  "tipoDocumento": "pedido",
  "numero": 5001,
  "codigoInterno": "PED-2024-005001",
  "fechaEmision": "2024-01-15T11:00:00Z",
  "fechaConfirmacion": "2024-01-15T11:05:00Z",
  "estado": "confirmado",
  
  "=== REFERENCIA AL PRESUPUESTO ===": "",
  "origen": {
    "tipo": "presupuesto",
    "id": "presupuesto-uuid-001",
    "numero": 1001,
    "fechaConversion": "2024-01-15T11:00:00Z"
  },
  
  "=== CANAL DE VENTA ===": "",
  "canal": {
    "tipo": "ecommerce",
    "origen": "tienda_online",
    "website": "https://tienda.ejemplo.com",
    "sessionId": "sess-abc123",
    "utmSource": "google",
    "utmMedium": "cpc",
    "utmCampaign": "verano2024",
    "dispositivo": "desktop",
    "marketplace": null
  },
  
  "=== CLIENTE ===": "",
  "cliente": {
    "id": "cliente-uuid-123",
    "tipoDocumento": "CUIT",
    "numeroDocumento": "20123456789",
    "razonSocial": "Empresa Ejemplo S.A.",
    "email": "contacto@ejemplo.com",
    "telefono": "+54 11 1234-5678",
    "esClienteNuevo": false,
    "fechaRegistro": "2022-03-15T00:00:00Z",
    "totalComprasPrevias": 15,
    "montoTotalComprasPrevias": 1250000.00,
    "segmento": "VIP",
    "lifetimeValue": 1250000.00,
    
    "puntos": {
      "programaId": "programa-uuid-001",
      "nivel": "Gold",
      "saldoAntesCompra": 5000,
      "saldoDespuesCompra": 4590,
      "puntosGanados": 410,
      "puntosRedimidos": 820
    }
  },
  
  "=== DIRECCIONES ===": "",
  "direccionFacturacion": {
    "calle": "Av. Corrientes",
    "numero": "1234",
    "piso": "5",
    "departamento": "B",
    "ciudad": "Buenos Aires",
    "provincia": "Buenos Aires",
    "codPostal": "C1043",
    "pais": "Argentina"
  },
  
  "direccionEnvio": {
    "calle": "Av. Santa Fe",
    "numero": "2500",
    "piso": "3",
    "departamento": "A",
    "ciudad": "Buenos Aires",
    "provincia": "Buenos Aires",
    "codPostal": "C1425",
    "pais": "Argentina",
    "instrucciones": "Timbre 3A. Dejar en recepción.",
    "coordenadas": {
      "latitud": -34.5956,
      "longitud": -58.4033
    },
    "zonaReparto": "zona-1",
    "tiempoEstimadoEntrega": "2024-01-20T18:00:00Z"
  },
  
  "=== ITEMS DEL PEDIDO ===": "",
  "items": [
    {
      "id": "item-uuid-001",
      "productoId": "prod-uuid-123",
      "sku": "SKU-001",
      "descripcion": "Producto Ejemplo Premium",
      "cantidad": 2.0,
      "unidadMedida": "unidad",
      
      "precios": {
        "lista": 1200.00,
        "unitario": 1000.00,
        "costo": 600.00,
        "moneda": "PES"
      },
      
      "descuento": {
        "tipo": "porcentaje",
        "valor": 10.0,
        "aplicado": 200.00
      },
      
      "stock": {
        "reservado": true,
        "deposito": "deposito-central-01",
        "ubicacion": "pasillo-A-estante-3",
        "fechaReserva": "2024-01-15T11:00:00Z",
        "fechaExpiracionReserva": "2024-01-17T11:00:00Z"
      },
      
      "variantes": {
        "color": "Negro",
        "talle": "M"
      },
      
      "personalizacion": {
        "grabado": "Empresa Ejemplo",
        "mensaje": "Gracias por tu compra"
      },
      
      "fulfillment": {
        "estado": "pendiente",
        "deposito": "deposito-central-01",
        "fechaPicking": null,
        "fechaPacking": null,
        "fechaDespacho": null,
        "trackingInterno": null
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
  
  "=== ENVÍO ===": "",
  "envio": {
    "metodo": "standard",
    "transportista": "correo-argentino",
    "servicio": "Encomienda Clásica",
    "costo": 2500.00,
    "gratis": false,
    "tiempoEstimado": {
      "min": 3,
      "max": 5,
      "unidad": "dias_habiles"
    },
    "fechaEstimadaEntrega": "2024-01-20",
    "fechaLimiteEntrega": "2024-01-22",
    "seguro": {
      "incluido": true,
      "valorAsegurado": 5000.00,
      "costo": 150.00
    },
    "retiroEnTienda": {
      "disponible": false
    },
    "estado": "pendiente_preparacion",
    "guias": []
  },
  
  "=== PAGOS ===": "",
  "pagos": [
    {
      "id": "pago-uuid-001",
      "metodo": "tarjeta_credito",
      "procesador": "mercadopago",
      "tarjeta": {
        "tipo": "credito",
        "marca": "visa",
        "ultimos4Digitos": "4242",
        "cuotas": 3,
        "sinInteres": true
      },
      "importe": 2420.00,
      "moneda": "PES",
      "estado": "aprobado",
      "fechaAprobacion": "2024-01-15T11:02:00Z",
      "transactionId": "txn-mp-abc123",
      "authorizationCode": "AUTH-789456",
      "detalle": {
        "subtotal": 2420.00,
        "interes": 0.00,
        "total": 2420.00
      }
    },
    {
      "id": "pago-uuid-002",
      "metodo": "puntos",
      "importe": 410.00,
      "puntosUtilizados": 820,
      "valorPorPunto": 0.50,
      "estado": "confirmado",
      "transaccionPuntosId": "tx-puntos-uuid-001"
    }
  ],
  
  "=== ESTADO DEL PEDIDO (WORKFLOW) ===": "",
  "workflow": {
    "estadoActual": "confirmado",
    "estados": [
      {
        "estado": "creado",
        "fecha": "2024-01-15T11:00:00Z",
        "usuario": "sistema",
        "detalle": "Pedido creado desde presupuesto"
      },
      {
        "estado": "pago_aprobado",
        "fecha": "2024-01-15T11:02:00Z",
        "usuario": "mercadopago",
        "detalle": "Pago aprobado por procesador"
      },
      {
        "estado": "confirmado",
        "fecha": "2024-01-15T11:05:00Z",
        "usuario": "admin-uuid-001",
        "detalle": "Pedido confirmado manualmente"
      }
    ],
    "siguienteEstado": "en_preparacion",
    "puedeCancelar": true,
    "puedeModificar": false,
    "fechaLimiteCancelacion": "2024-01-15T18:00:00Z"
  },
  
  "=== TOTALES ===": "",
  "totales": {
    "subtotal": 4000.00,
    "descuentos": 321.00,
    "netoImponible": 3679.00,
    
    "iva": [
      {
        "alicuota": 21.0,
        "baseImponible": 3679.00,
        "importe": 772.59
      }
    ],
    
    "envio": 2500.00,
    "seguro": 150.00,
    
    "totalProductos": 4451.59,
    "totalGeneral": 7101.59,
    "totalPagado": 7101.59,
    "totalPendiente": 0.00,
    
    "puntos": {
      "puntosGanados": 410,
      "puntosRedimidos": 820,
      "valorMonetarioPuntos": 410.00
    }
  },
  
  "=== COMERCIO ELECTRÓNICO ===": "",
  "ecommerce": {
    "carritoId": "cart-abc123",
    "checkoutId": "checkout-xyz789",
    "cuponAplicado": "PRIMERACOMPRA",
    "giftCard": {
      "aplicado": false,
      "codigo": null,
      "monto": 0.00
    },
    "suscripcion": {
      "esSuscripcion": false,
      "frecuencia": null,
      "proximaEntrega": null
    },
    "regalo": {
      "esRegalo": false,
      "mensajeRegalo": null,
      "ocultarPrecios": false
    },
    "pickup": {
      "esPickup": false,
      "ubicacion": null,
      "fechaRetiro": null
    }
  },
  
  "=== FACTURACIÓN ===": "",
  "facturacion": {
    "facturar": true,
    "tipoComprobante": "Factura A",
    "fechaFacturacion": null,
    "facturaId": null,
    "cae": null,
    "observaciones": "Facturar al confirmar envío"
  },
  
  "=== NOTAS ===": "",
  "notas": {
    "cliente": "Por favor entregar en horario de mañana",
    "internas": "Cliente VIP - Prioridad alta",
    "packaging": "Incluir tarjeta de agradecimiento",
    "logistica": "Frágil - Manejar con cuidado"
  },
  
  "=== DOCUMENTOS RELACIONADOS ===": "",
  "relacionados": {
    "presupuestoId": "presupuesto-uuid-001",
    "facturaId": null,
    "remitoId": null,
    "envioId": null,
    "devolucionId": null,
    "pedidoOriginal": null,
    "pedidoReemplazo": null
  },
  
  "=== AUDITORÍA ===": "",
  "auditoria": {
    "creadoPor": "cliente-uuid-123",
    "creadoEn": "2024-01-15T11:00:00Z",
    "actualizadoEn": "2024-01-15T11:05:00Z",
    "ip": "192.168.1.100",
    "historial": []
  }
}
```

---

### 3. Factura (Invoice) - Con Datos E-Commerce

```json
{
  "id": "factura-uuid-001",
  "tipoDocumento": "factura",
  "numero": 1,
  "puntoVenta": 1,
  "codigoInterno": "FAC-2024-000001",
  "fechaEmision": "2024-01-15T12:00:00Z",
  "estado": "emitida",
  
  "=== REFERENCIA AL PEDIDO ===": "",
  "origen": {
    "tipo": "pedido",
    "id": "pedido-uuid-001",
    "numero": 5001,
    "fechaConversion": "2024-01-15T12:00:00Z"
  },
  
  "=== DATOS FISCALES ===": "",
  "tipoComprobante": "Factura A",
  "codigoComprobanteAfip": 1,
  "concepto": 1,
  
  "cliente": {
    "id": "cliente-uuid-123",
    "tipoDocumento": "CUIT",
    "numeroDocumento": "20123456789",
    "razonSocial": "Empresa Ejemplo S.A.",
    "condicionIva": "Responsable Inscripto",
    "domicilio": {
      "calle": "Av. Corrientes",
      "numero": "1234",
      "ciudad": "Buenos Aires",
      "provincia": "Buenos Aires",
      "codPostal": "C1043",
      "pais": "Argentina"
    }
  },
  
  "items": [],
  "totales": {},
  
  "=== AFIP ===": "",
  "afip": {
    "cae": "72896352789456",
    "caeVencimiento": "2024-01-25",
    "resultado": "Aprobado",
    "fechaProceso": "20240115",
    "xmlRespuesta": {},
    "pdfUrl": "https://storage.ejemplo.com/facturas/fac-001.pdf"
  },
  
  "=== E-COMMERCE ===": "",
  "ecommerce": {
    "pedidoId": "pedido-uuid-001",
    "presupuestoId": "presupuesto-uuid-001",
    "canal": "tienda_online",
    "marketplace": null,
    "envioId": null
  },
  
  "=== PAGOS ===": "",
  "pagos": [],
  
  "=== DOCUMENTOS RELACIONADOS ===": "",
  "relacionados": {
    "pedidoId": "pedido-uuid-001",
    "presupuestoId": "presupuesto-uuid-001",
    "remitoId": null,
    "envioId": null
  }
}
```

---

### 4. Envío/Despacho (Shipping)

```json
{
  "id": "envio-uuid-001",
  "tipoDocumento": "envio",
  "numero": 3001,
  "codigoInterno": "ENV-2024-003001",
  "fechaCreacion": "2024-01-15T14:00:00Z",
  "fechaDespacho": "2024-01-16T09:00:00Z",
  "estado": "en_transito",
  
  "=== REFERENCIAS ===": "",
  "origen": {
    "pedidoId": "pedido-uuid-001",
    "facturaId": "factura-uuid-001",
    "remitoId": "remito-uuid-001"
  },
  
  "=== CLIENTE ===": "",
  "cliente": {
    "id": "cliente-uuid-123",
    "nombre": "Empresa Ejemplo S.A.",
    "telefono": "+54 11 1234-5678",
    "email": "contacto@ejemplo.com"
  },
  
  "=== DIRECCIÓN DE ENTREGA ===": "",
  "direccionEnvio": {
    "calle": "Av. Santa Fe",
    "numero": "2500",
    "piso": "3",
    "departamento": "A",
    "ciudad": "Buenos Aires",
    "provincia": "Buenos Aires",
    "codPostal": "C1425",
    "pais": "Argentina",
    "instrucciones": "Timbre 3A. Dejar en recepción.",
    "coordenadas": {
      "latitud": -34.5956,
      "longitud": -58.4033
    },
    "puntoReferencia": "Esquina con Uruguay"
  },
  
  "=== ITEMS A ENVIAR ===": "",
  "items": [
    {
      "id": "item-envio-001",
      "productoId": "prod-uuid-123",
      "sku": "SKU-001",
      "descripcion": "Producto Ejemplo Premium",
      "cantidad": 2.0,
      "variantes": {
        "color": "Negro",
        "talle": "M"
      },
      "peso": 1.0,
      "dimensiones": {
        "largo": 20,
        "ancho": 15,
        "alto": 10,
        "unidad": "cm"
      },
      "valorDeclarado": 2420.00
    }
  ],
  
  "=== TRANSPORTE ===": "",
  "transporte": {
    "transportista": {
      "id": "transportista-001",
      "nombre": "Correo Argentino",
      "cuit": "30-12345678-9",
      "telefono": "+54 11 4000-5000"
    },
    "servicio": "Encomienda Clásica",
    "tipoEntrega": "domicilio",
    "costo": 2500.00,
    "seguro": {
      "incluido": true,
      "valorAsegurado": 5000.00,
      "poliza": "POL-123456"
    }
  },
  
  "=== TRACKING ===": "",
  "tracking": {
    "numero": "CA123456789AR",
    "url": "https://tracking.correoargentino.com.ar/CA123456789AR",
    "qrCode": "https://api.ejemplo.com/qr/envio-uuid-001",
    "eventos": [
      {
        "fecha": "2024-01-16T09:00:00Z",
        "estado": "despachado",
        "ubicacion": "Centro de Distribución Buenos Aires",
        "descripcion": "Pedido despachado hacia destino"
      },
      {
        "fecha": "2024-01-16T15:30:00Z",
        "estado": "en_transito",
        "ubicacion": "Centro de Distribución Zona Norte",
        "descripcion": "En tránsito hacia sucursal destino"
      },
      {
        "fecha": "2024-01-17T08:00:00Z",
        "estado": "en_reparto",
        "ubicacion": "Sucursal Belgrano",
        "descripcion": "Salió para entrega",
        "repartidor": {
          "nombre": "Juan Pérez",
          "telefono": "+54 9 11 1234-5678"
        }
      }
    ],
    "estadoActual": "en_reparto",
    "fechaEstimadaEntrega": "2024-01-17T18:00:00Z"
  },
  
  "=== ENTREGA ===": "",
  "entrega": {
    "fechaEstimada": "2024-01-17T18:00:00Z",
    "fechaReal": null,
    "recibidoPor": null,
    "documentoRecibido": null,
    "firmaDigital": null,
    "fotoEntrega": null,
    "incidencias": [],
    "intentosEntrega": 0,
    "maximoIntentos": 3
  },
  
  "=== PACKAGING ===": "",
  "packaging": {
    "cajas": [
      {
        "numero": 1,
        "tipo": "caja_chica",
        "peso": 1.2,
        "dimensiones": {
          "largo": 25,
          "ancho": 20,
          "alto": 15,
          "unidad": "cm"
        },
        "contenido": ["item-envio-001"]
      }
    ],
    "pesoTotal": 1.2,
    "volumenTotal": 7500,
    "instrucciones": "Frágil - Este lado arriba"
  },
  
  "=== DEVOLUCIONES ===": "",
  "devolucion": {
    "politica": {
      "diasPermitidos": 30,
      "fechaLimite": "2024-02-16",
      "costoDevolucion": "gratis",
      "condiciones": "Producto sin usar, con embalaje original"
    },
    "solicitada": false,
    "autorizada": null,
    "motivo": null
  },
  
  "=== WORKFLOW ===": "",
  "workflow": {
    "estadoActual": "en_transito",
    "estados": [
      {
        "estado": "creado",
        "fecha": "2024-01-15T14:00:00Z",
        "detalle": "Envío creado desde pedido"
      },
      {
        "estado": "en_preparacion",
        "fecha": "2024-01-15T16:00:00Z",
        "detalle": "Iniciado picking en depósito"
      },
      {
        "estado": "preparado",
        "fecha": "2024-01-16T08:00:00Z",
        "detalle": "Packing completado"
      },
      {
        "estado": "despachado",
        "fecha": "2024-01-16T09:00:00Z",
        "detalle": "Entregado a transportista"
      },
      {
        "estado": "en_transito",
        "fecha": "2024-01-16T15:30:00Z",
        "detalle": "En tránsito"
      }
    ]
  },
  
  "=== NOTIFICACIONES ===": "",
  "notificaciones": {
    "email": {
      "confirmacion": {
        "enviado": true,
        "fecha": "2024-01-15T14:05:00Z"
      },
      "despacho": {
        "enviado": true,
        "fecha": "2024-01-16T09:05:00Z"
      },
      "entrega": {
        "enviado": false
      }
    },
    "sms": {
      "despacho": {
        "enviado": true,
        "fecha": "2024-01-16T09:05:00Z"
      }
    },
    "whatsapp": {
      "tracking": {
        "enviado": false
      }
    }
  },
  
  "=== DOCUMENTOS RELACIONADOS ===": "",
  "relacionados": {
    "pedidoId": "pedido-uuid-001",
    "facturaId": "factura-uuid-001",
    "remitoId": "remito-uuid-001",
    "guiaRemision": null,
    "ordenCarga": "OC-2024-001"
  },
  
  "=== AUDITORÍA ===": "",
  "auditoria": {
    "creadoPor": "sistema",
    "creadoEn": "2024-01-15T14:00:00Z",
    "actualizadoEn": "2024-01-16T15:30:00Z"
  }
}
```

---

## 📐 TypeScript Interfaces Unificadas

```typescript
// types/comercio.types.ts

export type TipoDocumentoComercial = 
  | 'presupuesto' 
  | 'pedido' 
  | 'factura' 
  | 'remito' 
  | 'envio' 
  | 'nota_credito' 
  | 'nota_debito';

export type EstadoPresupuesto = 
  | 'borrador' 
  | 'pendiente' 
  | 'enviado' 
  | 'visto' 
  | 'aceptado' 
  | 'rechazado' 
  | 'expirado' 
  | 'convertido';

export type EstadoPedido = 
  | 'creado' 
  | 'pago_pendiente' 
  | 'pago_aprobado' 
  | 'pago_rechazado' 
  | 'confirmado' 
  | 'en_preparacion' 
  | 'preparado' 
  | 'despachado' 
  | 'en_transito' 
  | 'entregado' 
  | 'fallido' 
  | 'cancelado' 
  | 'devuelto';

export type EstadoEnvio = 
  | 'pendiente' 
  | 'en_preparacion' 
  | 'preparado' 
  | 'despachado' 
  | 'en_transito' 
  | 'en_reparto' 
  | 'entregado' 
  | 'fallido' 
  | 'devuelto';

export interface DocumentoComercial {
  id: string;
  tipoDocumento: TipoDocumentoComercial;
  numero: number;
  codigoInterno: string;
  fechaEmision: string;
  estado: string;
  
  canal: CanalVenta;
  cliente: ClienteDocumento;
  items: ItemDocumento[];
  totales: TotalesDocumento;
  
  direccionFacturacion?: Direccion;
  direccionEnvio?: Direccion;
  
  pagos?: PagoDocumento[];
  descuentosGlobales?: DescuentoGlobal[];
  
  relacionados: DocumentosRelacionados;
  auditoria: AuditoriaDocumento;
}

export interface CanalVenta {
  tipo: 'ecommerce' | 'pos' | 'marketplace' | 'telefono' | 'whatsapp';
  origen: string;
  website?: string;
  sessionId?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  dispositivo?: 'desktop' | 'mobile' | 'tablet';
  marketplace?: 'mercadolibre' | 'amazon' | 'tiendanube';
}

export interface EcommerceData {
  carritoId: string;
  checkoutId: string;
  cuponAplicado?: string;
  giftCard?: {
    aplicado: boolean;
    codigo?: string;
    monto: number;
  };
  suscripcion?: {
    esSuscripcion: boolean;
    frecuencia?: 'semanal' | 'mensual' | 'trimestral';
    proximaEntrega?: string;
  };
  regalo?: {
    esRegalo: boolean;
    mensajeRegalo?: string;
    ocultarPrecios: boolean;
  };
}

export interface TrackingEnvio {
  numero: string;
  url: string;
  qrCode?: string;
  eventos: TrackingEvento[];
  estadoActual: string;
  fechaEstimadaEntrega?: string;
}

export interface TrackingEvento {
  fecha: string;
  estado: string;
  ubicacion?: string;
  descripcion: string;
  repartidor?: {
    nombre: string;
    telefono: string;
  };
}
```

---

## 🔄 Flujo de Conversión entre Documentos

```typescript
// services/documento-converter.service.ts

@Injectable({ providedIn: 'root' })
export class DocumentoConverterService {
  
  /**
   * Convertir Presupuesto → Pedido
   */
  convertirPresupuestoAPedido(presupuesto: any, pagoInfo: any): any {
    return {
      ...this.copiarDatosBase(presupuesto),
      tipoDocumento: 'pedido',
      numero: this.generarNumeroPedido(),
      estado: 'creado',
      origen: {
        tipo: 'presupuesto',
        id: presupuesto.id,
        numero: presupuesto.numero,
        fechaConversion: new Date().toISOString()
      },
      workflow: {
        estadoActual: 'creado',
        estados: [{
          estado: 'creado',
          fecha: new Date().toISOString(),
          usuario: 'sistema',
          detalle: 'Pedido creado desde presupuesto'
        }]
      },
      pagos: [pagoInfo],
      relacionados: {
        ...presupuesto.relacionados,
        presupuestoId: presupuesto.id
      }
    };
  }
  
  /**
   * Convertir Pedido → Factura
   */
  convertirPedidoAFactura(pedido: any, datosAfip: any): any {
    return {
      ...this.copiarDatosBase(pedido),
      tipoDocumento: 'factura',
      numero: this.generarNumeroFactura(),
      puntoVenta: 1,
      estado: 'emitida',
      origen: {
        tipo: 'pedido',
        id: pedido.id,
        numero: pedido.numero,
        fechaConversion: new Date().toISOString()
      },
      afip: datosAfip,
      relacionados: {
        ...pedido.relacionados,
        pedidoId: pedido.id
      }
    };
  }
  
  /**
   * Convertir Pedido → Envío
   */
  convertirPedidoAEnvio(pedido: any, transportistaInfo: any): any {
    return {
      id: uuidv4(),
      tipoDocumento: 'envio',
      numero: this.generarNumeroEnvio(),
      estado: 'en_preparacion',
      origen: {
        pedidoId: pedido.id,
        facturaId: pedido.relacionados.facturaId,
        remitoId: null
      },
      cliente: this.extraerDatosCliente(pedido.cliente),
      direccionEnvio: pedido.direccionEnvio,
      items: this.extraerItemsEnvio(pedido.items),
      transporte: transportistaInfo,
      workflow: {
        estadoActual: 'en_preparacion',
        estados: [{
          estado: 'creado',
          fecha: new Date().toISOString(),
          detalle: 'Envío creado desde pedido'
        }]
      },
      relacionados: {
        pedidoId: pedido.id,
        facturaId: pedido.relacionados.facturaId
      }
    };
  }
  
  private copiarDatosBase(doc: any): any {
    return {
      cliente: doc.cliente,
      items: doc.items,
      totales: doc.totales,
      direccionFacturacion: doc.direccionFacturacion,
      direccionEnvio: doc.direccionEnvio,
      descuentosGlobales: doc.descuentosGlobales,
      ecommerce: doc.ecommerce
    };
  }
}
```

---

## ✅ Checklist de Implementación E-Commerce

| Módulo | Campos Clave | Prioridad |
|--------|-------------|-----------|
| **Presupuesto** | Validez, descuentos, canal, UTM | Alta |
| **Pedido** | Workflow, pagos, stock reservado, fulfillment | Crítica |
| **Factura** | AFIP, CAE, relación con pedido | Crítica |
| **Envío** | Tracking, transportista, entregas, incidencias | Alta |
| **Puntos** | Ganancia, redención, saldo, transacciones | Media |
| **E-Commerce** | Carrito, checkout, cupones, gift cards | Alta |
| **Notificaciones** | Email, SMS, WhatsApp por estado | Media |
| **Auditoría** | Historial completo de cambios | Alta |

---

¿Necesitas que profundice en algún aspecto específico?
- 🔄 Webhooks para notificar cambios de estado a sistemas externos
- 📊 Dashboard de métricas de conversión (presupuesto → pedido → factura)
- 🎯 Reglas de negocio para validaciones entre documentos
- 📦 Integración con marketplaces (MercadoLibre, Amazon, etc.)