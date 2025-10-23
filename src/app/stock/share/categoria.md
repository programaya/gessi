### Cuadro de Tipos de Categoría

| Tipo de Categoría (`id`) | Nombre a Mostrar (`nombreMostrar`) | Tipo de Producto Asociado (`tipoProductoAsociado`) | Descripción Breve (para el usuario) | Guía para el Usuario |
| :--- | :--- | :--- | :--- | :--- |
| `producto_basico` | Producto Básico | `producto` | Producto físico simple: nombre, precio, stock. Sin variantes ni atributos especiales. | **Usar para:** Artículos genéricos sin variantes ni características especiales (ej: un bolígrafo, una botella de agua). |
| `producto_con_variantes` | Producto con Variantes | `producto` | Producto con múltiples opciones (ej: ropa con color y talle). | **Usar para:** Ropa, calzado, accesorios donde la diferencia principal es el color, tamaño o material. |
| `producto_alimenticio` | Producto Alimenticio | `producto` | Producto con vencimiento, lote y posiblemente IVA reducido. | **Usar para:** Comidas, bebidas, productos de supermercado con fecha de vencimiento. |
| `producto_alimenticio_elaborado` | Producto Alimenticio Elaborado | `producto` | Producto alimenticio fabricado internamente. Puede permitir modificaciones de insumos en facturación. | **Usar para:** Platos preparados en un restaurante, comidas listas para consumir fabricadas internamente. |
| `producto_tecnico` | Producto Técnico | `producto` | Producto con atributos como marca, modelo, dimensiones y garantía. | **Usar para:** Electrodomésticos, herramientas, repuestos, artículos de ferretería. |
| `producto_combinado` | Producto Combinado / Kit | `producto` | Conjunto de otros productos vendido como uno solo. | **Usar para:** Kits de herramientas, combos de productos. |
| `producto_digital` | Producto Digital | `producto` | Licencia, clave de software o servicio descargable. No tiene stock físico. | **Usar para:** Licencias de software, membresías, cursos online. |
| `producto_peso_variable` | Producto por Peso | `producto` | Producto vendido por su peso (ej: frutas, verduras, metales). | **Usar para:** Frutas, verduras, carnicería, productos a granel. |
| `producto_no_vendible` | Artículo No Vendible | `producto` | Artículo para uso interno, no se vende al público. | **Usar para:** Envases, herramientas de taller, suministros de oficina. |
| `servicio_basico` | Servicio Básico | `servicio` | Servicio sin duración, recursos o atributos especiales definidos. | **Usar para:** Servicios simples, consultas generales. |
| `servicio_con_duracion` | Servicio con Duración | `servicio` | Servicio que se mide por tiempo (ej: horas de consultoría). | **Usar para:** Horas de trabajo, clases particulares, alquiler de equipos. |
| `servicio_con_recurso` | Servicio con Recurso | `servicio` | Servicio asociado a un recurso específico (ej: personal, máquina). | **Usar para:** Reparaciones, mantenimiento, servicios profesionales. |
| `fabricado_basico` | Producto Fabricado Básico | `fabricado` | Producto terminado simple, resultado de un proceso de fabricación. | **Usar para:** Productos manufacturados simples sin atributos técnicos complejos. |
| `fabricado_tecnico` | Producto Electrónico Fabricado | `fabricado` | Producto fabricado con atributos técnicos como marca, modelo, garantía. | **Usar para:** Equipos electrónicos, máquinas fabricadas internamente. |
| `insumo_basico` | Insumo Básico | `insumo` | Materia prima o insumo simple para producción. | **Usar para:** Materias primas genéricas usadas en fabricación o elaboración. |
| `insumo_quimico` | Insumo Químico | `insumo` | Insumo con vencimiento y posiblemente controles especiales. | **Usar para:** Productos químicos usados en laboratorios o procesos industriales. |
| `insumo_tecnico` | Insumo Técnico | `insumo` | Insumo con características técnicas como marca, modelo o dimensiones. | **Usar para:** Componentes electrónicos, piezas de repuesto para fabricación. |

---

### JSON de Plantillas de Categoría

```json
{
  "producto_basico": {
    "id": "producto_basico",
    "nombreMostrar": "Producto Básico",
    "tipoProductoAsociado": "producto",
    "pestañas": {},
    "campos": {
      "nombre": { "visible": true, "obligatorio": true },
      "descripcion": { "visible": true, "obligatorio": false },
      "precio_venta": { "visible": true, "obligatorio": true },
      "stock_actual": { "visible": true, "obligatorio": true },
      "ean": { "visible": true, "obligatorio": false },
      "unidad_medida": { "visible": true, "valorPredeterminado": "unidad" },
      "iva_alicuota": { "visible": true, "valorPredeterminado": "21" },
      "exento_de_iva": { "visible": true, "valorPredeterminado": false }
    }
  },
  "producto_con_variantes": {
    "id": "producto_con_variantes",
    "nombreMostrar": "Producto con Variantes",
    "tipoProductoAsociado": "producto",
    "pestañas": {
      "inventario": { "visible": true } // Pestaña para gestionar variantes
    },
    "campos": {
      "color": { "visible": true, "obligatorio": true },
      "talla": { "visible": true, "obligatorio": true },
      "material": { "visible": true, "obligatorio": false },
      "ean": { "visible": false } // Puede ser por variante
    }
  },
  "producto_alimenticio": {
    "id": "producto_alimenticio",
    "nombreMostrar": "Producto Alimenticio",
    "tipoProductoAsociado": "producto",
    "pestañas": {},
    "campos": {
      "fecha_vencimiento": { "visible": true, "obligatorio": true },
      "lote": { "visible": true, "obligatorio": false },
      "iva_alicuota": { "valorPredeterminado": "10.5" } // IVA reducido común
    }
  },
  "producto_alimenticio_elaborado": {
    "id": "producto_alimenticio_elaborado",
    "nombreMostrar": "Producto Alimenticio Elaborado",
    "tipoProductoAsociado": "producto",
    "pestañas": {
      "fabricacion": { "visible": true } // Pestaña para fórmula de producción
    },
    "campos": {
      "fecha_vencimiento": { "visible": true, "obligatorio": true },
      "lote": { "visible": true, "obligatorio": false },
      "iva_alicuota": { "valorPredeterminado": "10.5" },
      "permite_modificacion_insumos_factura": { "visible": true, "obligatorio": false, "editable": true, "valorPredeterminado": false } // Campo de configuración
    }
  },
  "producto_tecnico": {
    "id": "producto_tecnico",
    "nombreMostrar": "Producto Técnico",
    "tipoProductoAsociado": "producto",
    "pestañas": {},
    "campos": {
      "marca": { "visible": true, "obligatorio": true },
      "modelo": { "visible": true, "obligatorio": false },
      "dimensiones": { "visible": true, "obligatorio": false },
      "garantia": { "visible": true, "obligatorio": false, "valorPredeterminado": 6 },
      "peso": { "visible": true, "obligatorio": false }
    }
  },
  "producto_combinado": {
    "id": "producto_combinado",
    "nombreMostrar": "Producto Combinado / Kit",
    "tipoProductoAsociado": "producto",
    "pestañas": {
      "componentes": { "visible": true } // Pestaña para definir componentes
    },
    "campos": {
      "lista_componentes": { "visible": true, "obligatorio": true }
    }
  },
  "producto_digital": {
    "id": "producto_digital",
    "nombreMostrar": "Producto Digital",
    "tipoProductoAsociado": "producto",
    "pestañas": {
      "inventario": { "visible": true } // Control de claves o licencias
    },
    "campos": {
      "tipo_digital": { "visible": true, "obligatorio": true },
      "clave_producto": { "visible": true, "obligatorio": false }
    }
  },
  "producto_peso_variable": {
    "id": "producto_peso_variable",
    "nombreMostrar": "Producto por Peso",
    "tipoProductoAsociado": "producto",
    "pestañas": {},
    "campos": {
      "unidad_medida": { "valorPredeterminado": "kg" },
      "precio_por_unidad_medida": { "visible": true, "obligatorio": true }
    }
  },
  "producto_no_vendible": {
    "id": "producto_no_vendible",
    "nombreMostrar": "Artículo No Vendible",
    "tipoProductoAsociado": "producto",
    "pestañas": {
      "comercializacion": { "visible": false },
      "impuestos": { "visible": false }
    },
    "campos": {
      "ubicacion_interna": { "visible": true, "obligatorio": true },
      "responsable": { "visible": true, "obligatorio": false }
    }
  },
  "servicio_basico": {
    "id": "servicio_basico",
    "nombreMostrar": "Servicio Básico",
    "tipoProductoAsociado": "servicio",
    "pestañas": {
      "inventario": { "visible": false },
      "proveedores": { "visible": false },
      "fabricacion": { "visible": false }
    },
    "campos": {}
  },
  "servicio_con_duracion": {
    "id": "servicio_con_duracion",
    "nombreMostrar": "Servicio con Duración",
    "tipoProductoAsociado": "servicio",
    "pestañas": {
      "inventario": { "visible": false },
      "proveedores": { "visible": false },
      "fabricacion": { "visible": false }
    },
    "campos": {
      "duracion": { "visible": true, "obligatorio": true, "valorPredeterminado": 1 } // Horas
    }
  },
  "servicio_con_recurso": {
    "id": "servicio_con_recurso",
    "nombreMostrar": "Servicio con Recurso",
    "tipoProductoAsociado": "servicio",
    "pestañas": {
      "inventario": { "visible": false },
      "proveedores": { "visible": false },
      "fabricacion": { "visible": false }
    },
    "campos": {
      "recurso_asociado": { "visible": true, "obligatorio": true } // Personal, máquina, etc.
    }
  },
  "fabricado_basico": {
    "id": "fabricado_basico",
    "nombreMostrar": "Producto Fabricado Básico",
    "tipoProductoAsociado": "fabricado",
    "pestañas": {
      "fabricacion": { "visible": true }
    },
    "campos": {
      "formula_produccion": { "visible": true, "obligatorio": true }
    }
  },
  "fabricado_tecnico": {
    "id": "fabricado_tecnico",
    "nombreMostrar": "Producto Electrónico Fabricado",
    "tipoProductoAsociado": "fabricado",
    "pestañas": {
      "fabricacion": { "visible": true }
    },
    "campos": {
      "formula_produccion": { "visible": true, "obligatorio": true },
      "marca": { "visible": true, "obligatorio": true },
      "modelo": { "visible": true, "obligatorio": true },
      "garantia": { "visible": true, "obligatorio": true, "valorPredeterminado": 12 }
    }
  },
  "insumo_basico": {
    "id": "insumo_basico",
    "nombreMostrar": "Insumo Básico",
    "tipoProductoAsociado": "insumo",
    "pestañas": {
      "comercializacion": { "visible": false }
    },
    "campos": {
      "precio_costo": { "visible": true, "obligatorio": true },
      "proveedor": { "visible": true, "obligatorio": true }
    }
  },
  "insumo_quimico": {
    "id": "insumo_quimico",
    "nombreMostrar": "Insumo Químico",
    "tipoProductoAsociado": "insumo",
    "pestañas": {
      "comercializacion": { "visible": false }
    },
    "campos": {
      "precio_costo": { "visible": true, "obligatorio": true },
      "proveedor": { "visible": true, "obligatorio": true },
      "fecha_vencimiento": { "visible": true, "obligatorio": true },
      "categoria_interna": { "valorPredeterminado": "Químicos" }
    }
  },
  "insumo_tecnico": {
    "id": "insumo_tecnico",
    "nombreMostrar": "Insumo Técnico",
    "tipoProductoAsociado": "insumo",
    "pestañas": {
      "comercializacion": { "visible": false }
    },
    "campos": {
      "precio_costo": { "visible": true, "obligatorio": true },
      "proveedor": { "visible": true, "obligatorio": true },
      "marca": { "visible": true, "obligatorio": true },
      "modelo": { "visible": true, "obligatorio": false },
      "dimensiones": { "visible": true, "obligatorio": false }
    }
  }
}
```