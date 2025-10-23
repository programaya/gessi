Perfecto, entiendo claramente el modelo ahora. La clave es que:

1.  **Tipo de Producto** (`tipoProducto`) es un campo fijo, obligatorio y estructural (Producto, Servicio, Fabricación Propia, Insumos). Define la lógica base del artículo.
2.  **Categoría** (`categoria`) es opcional y definida por el usuario. Tiene un `tipoCategoria` (que puede mapearse a las plantillas que ya discutimos) y *modifica o extiende* el comportamiento definido por el `tipoProducto`, sin contradecirlo.

### Nueva Estructura de Plantillas

Dado esto, necesitamos dos conjuntos de plantillas:

#### 1. Plantillas de Tipo de Producto (Fijo)

Estas definen las reglas base y obligatorias.

```typescript
// archivo: tipos-producto-config.ts

interface ConfiguracionCampo {
  visible?: boolean;
  obligatorio?: boolean;
  editable?: boolean;
  valorPredeterminado?: any;
}

interface ConfiguracionPestana {
  visible?: boolean;
  // Otras configuraciones específicas de pestaña
}

interface PlantillaTipoProducto {
  id: string; // 'producto', 'servicio', 'fabricado', 'insumo'
  nombreMostrar: string;
  // Comportamiento base
  comportamiento: {
    gestionaStock: boolean;
    esServicio: boolean;
    esFabricado: boolean;
    esMateriaPrima: boolean; // Puede ser útil para 'insumo' o 'fabricado'
    requiereVencimiento: boolean;
    usaVariantes: boolean;
    esDigital: boolean;
    esPesoVariable: boolean;
    // ... otros flags base
  };
  pestañas: {
    [nombrePestana: string]: ConfiguracionPestana;
  };
  campos: {
    [nombreCampo: string]: ConfiguracionCampo;
  };
}

export const PLANTILLAS_TIPO_PRODUCTO: { [clave: string]: PlantillaTipoProducto } = {
  producto: { // Equivale a "Producto"
    id: "producto",
    nombreMostrar: "Producto Físico",
    comportamiento: {
      gestionaStock: true,
      esServicio: false,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: false,
      esDigital: false,
      esPesoVariable: false
    },
    pestañas: {
      basico: { visible: true },
      precios: { visible: true },
      inventario: { visible: true },
      proveedores: { visible: true }, // Opcional, dependiendo del producto
      comercializacion: { visible: true },
      impuestos: { visible: true },
      observaciones: { visible: true }
    },
    campos: {
      nombre: { visible: true, obligatorio: true },
      descripcion: { visible: true, obligatorio: false },
      precio_venta: { visible: true, obligatorio: true },
      stock_actual: { visible: true, obligatorio: true },
      ean: { visible: true, obligatorio: false },
      unidad_medida: { visible: true, valorPredeterminado: "unidad" },
      iva_alicuota: { visible: true, valorPredeterminado: "21" },
      exento_de_iva: { visible: true, valorPredeterminado: false }
    }
  },

  servicio: { // Equivale a "Servicio"
    id: "servicio",
    nombreMostrar: "Servicio",
    comportamiento: {
      gestionaStock: false,
      esServicio: true,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: false,
      esDigital: false,
      esPesoVariable: false
    },
    pestañas: {
      basico: { visible: true },
      precios: { visible: true },
      comercializacion: { visible: true }, // Descripción detallada, duración
      impuestos: { visible: true },
      observaciones: { visible: true }
      // Inventarios, proveedores, fabricación no aplican por defecto
    },
    campos: {
      nombre: { visible: true, obligatorio: true },
      descripcion: { visible: true, obligatorio: true },
      precio_venta: { visible: true, obligatorio: true },
      // stock_actual, ean, unidad_medida no aplican
      iva_alicuota: { visible: true, valorPredeterminado: "21" },
      exento_de_iva: { visible: true, valorPredeterminado: false },
      duracion: { visible: true, obligatorio: false }, // Horas, días
      tipo_servicio: { visible: true, obligatorio: false }
    }
  },

  fabricado: { // Equivale a "Fabricación Propia"
    id: "fabricado",
    nombreMostrar: "Producto Fabricado",
    comportamiento: {
      gestionaStock: true, // El producto terminado tiene stock
      esServicio: false,
      esFabricado: true,
      esMateriaPrima: false, // No es insumo, es el resultado
      requiereVencimiento: false,
      usaVariantes: false,
      esDigital: false,
      esPesoVariable: false
    },
    pestañas: {
      basico: { visible: true },
      precios: { visible: true },
      inventario: { visible: true },
      fabricacion: { visible: true }, // Pestaña clave para fórmula
      comercializacion: { visible: true },
      impuestos: { visible: true },
      observaciones: { visible: true }
    },
    campos: {
      nombre: { visible: true, obligatorio: true },
      descripcion: { visible: true, obligatorio: false },
      precio_venta: { visible: true, obligatorio: true },
      stock_actual: { visible: true, obligatorio: true },
      ean: { visible: true, obligatorio: false },
      unidad_medida: { visible: true, valorPredeterminado: "unidad" },
      iva_alicuota: { visible: true, valorPredeterminado: "21" },
      exento_de_iva: { visible: true, valorPredeterminado: false },
      formula_produccion: { visible: true, obligatorio: true } // Referencia a la receta
    }
  },

  insumo: { // Equivale a "Insumos"
    id: "insumo",
    nombreMostrar: "Insumo / Materia Prima",
    comportamiento: {
      gestionaStock: true, // Tiene stock interno
      esServicio: false,
      esFabricado: false, // No es fabricado aquí
      esMateriaPrima: true, // Es un insumo
      requiereVencimiento: false, // Puede tener, opcional
      usaVariantes: false, // Puede tener, opcional
      esDigital: false,
      esPesoVariable: true // Común en insumos
    },
    pestañas: {
      basico: { visible: true },
      precios: { visible: true }, // Costo
      inventario: { visible: true },
      proveedores: { visible: true }, // Muy importante
      comercializacion: { visible: false }, // No se vende al público
      impuestos: { visible: true }, // Costo, no venta
      observaciones: { visible: true }
    },
    campos: {
      nombre: { visible: true, obligatorio: true },
      descripcion: { visible: true, obligatorio: false },
      precio_costo: { visible: true, obligatorio: true }, // Más relevante que venta
      stock_actual: { visible: true, obligatorio: true },
      ean: { visible: true, obligatorio: false },
      unidad_medida: { visible: true, valorPredeterminado: "unidad" }, // o kg, litro
      iva_alicuota: { visible: true, valorPredeterminado: "21" }, // Para costo
      exento_de_iva: { visible: true, valorPredeterminado: false },
      proveedor: { visible: true, obligatorio: true },
      categoria_interna: { visible: true, obligatorio: true } // Para clasificación
    }
  }
};
```

#### 2. Plantillas de Tipo de Categoría (Para Elección del Usuario al Crear Categoría)

Estas *modifican* la base definida por el `tipoProducto`. Deben respetar las reglas del tipo base.

```typescript
// archivo: tipos-categoria-config.ts

interface ConfiguracionCampoCategoria extends ConfiguracionCampo {
  // Puede extenderse con reglas específicas de categoría si es necesario
}

interface ConfiguracionPestanaCategoria extends ConfiguracionPestana {
  // Puede extenderse con reglas específicas de categoría si es necesario
}

interface PlantillaTipoCategoria {
  id: string; // 'con_variantes', 'alimentos', 'tecnico', etc.
  nombreMostrar: string;
  tipoProductoAsociado: string; // 'producto', 'servicio', 'fabricado', 'insumo'. Limita donde se puede usar.
  pestañas?: {
    [nombrePestana: string]: ConfiguracionPestanaCategoria;
  };
  campos?: {
    [nombreCampo: string]: ConfiguracionCampoCategoria;
  };
  // Puede incluir lógica de modificación adicional si es compleja
}

export const PLANTILLAS_TIPO_CATEGORIA: { [clave: string]: PlantillaTipoCategoria } = {
  // Plantillas para 'producto'
  con_variantes: {
    id: "con_variantes",
    nombreMostrar: "Producto con Variantes",
    tipoProductoAsociado: "producto", // Solo para tipo 'producto'
    campos: {
      // Habilita campos específicos para variantes
      color: { visible: true, obligatorio: true },
      talla: { visible: true, obligatorio: true },
      material: { visible: true, obligatorio: false },
      // Puede ocultar o cambiar campos base
      ean: { visible: false }, // Puede ser por variante
    }
  },
  alimentos: {
    id: "alimentos",
    nombreMostrar: "Producto Alimenticio",
    tipoProductoAsociado: "producto",
    campos: {
      fecha_vencimiento: { visible: true, obligatorio: true },
      lote: { visible: true, obligatorio: false },
      iva_alicuota: { valorPredeterminado: "10.5" } // Modifica base
    }
  },
  tecnico: {
    id: "tecnico",
    nombreMostrar: "Producto Técnico",
    tipoProductoAsociado: "producto",
    campos: {
      marca: { visible: true, obligatorio: true },
      modelo: { visible: true, obligatorio: false },
      dimensiones: { visible: true, obligatorio: false },
      garantia: { visible: true, obligatorio: false, valorPredeterminado: 6 },
      peso: { visible: true, obligatorio: false }
    }
  },
  // Plantillas para 'servicio'
  mantenimiento: {
    id: "mantenimiento",
    nombreMostrar: "Servicio de Mantenimiento",
    tipoProductoAsociado: "servicio", // Solo para tipo 'servicio'
    campos: {
      duracion: { visible: true, obligatorio: true, valorPredeterminado: 2 }, // Horas
      tipo_servicio: { valorPredeterminado: "Mantenimiento" }
    }
  },
  // Plantillas para 'fabricado'
  electronico: {
    id: "electronico",
    nombreMostrar: "Producto Electrónico Fabricado",
    tipoProductoAsociado: "fabricado", // Solo para tipo 'fabricado'
    campos: {
      garantia: { visible: true, obligatorio: true, valorPredeterminado: 12 }, // Meses
      marca: { visible: true, obligatorio: true }, // Opcionalmente
      modelo: { visible: true, obligatorio: true }
    }
  },
  // Plantillas para 'insumo'
  quimico: {
    id: "quimico",
    nombreMostrar: "Insumo Químico",
    tipoProductoAsociado: "insumo", // Solo para tipo 'insumo'
    campos: {
      fecha_vencimiento: { visible: true, obligatorio: true },
      proveedor: { visible: true, obligatorio: true },
      categoria_interna: { valorPredeterminado: "Químicos" }
    }
  }
  // ... más plantillas según sea necesario
};
```

### Cómo se Aplica la Configuración Final

Cuando un usuario crea/edita un artículo:

1.  **Selecciona el `tipoProducto`** (Producto, Servicio, etc.). Se carga la **plantilla base** correspondiente de `PLANTILLAS_TIPO_PRODUCTO`. Esto define las reglas fundamentales.
2.  **Opcionalmente, selecciona una `categoria`**. Si la categoría tiene un `tipoCategoria` definido, se verifica que coincida con el `tipoProducto` seleccionado (por ejemplo, no se puede aplicar la plantilla `mantenimiento` a un artículo del tipo `producto`). Si coincide, se carga la **plantilla de categoría** de `PLANTILLAS_TIPO_CATEGORIA`.
3.  **Se fusionan las configuraciones**:
    *   Se comienza con la configuración de `PLANTILLAS_TIPO_PRODUCTO`.
    *   Se *mezcla* con la configuración de `PLANTILLAS_TIPO_CATEGORIA` (si aplica). La configuración de la categoría *modifica* la base. Por ejemplo, si la base dice `iva_alicuota.valorPredeterminado: "21"` y la categoría dice `iva_alicuota.valorPredeterminado: "10.5"`, el valor final será "10.5".
    *   Esta configuración resultante se usa para renderizar el formulario y gestionar la lógica del artículo.

Este modelo asegura que las reglas del `tipoProducto` base no se violen, mientras que la `categoria` (y su `tipoCategoria`) proporciona una capa de personalización específica y controlada.