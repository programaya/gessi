// tipo-producto.ts
import { TipoProducto } from "./tipo-stock.modelo";

//? PLANTILLAS
export const TIPOS_PRODUCTOS: TipoProducto[] = [
  // PRODUCTO
  { 
    id: "producto",
    nombreMostrar: "📦 Producto",
    datos: {
      gestionaStock: true,
      esServicio: false,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: false,
      esDigital: false,
      esPesoVariable: false,
    },
    plantilla: {
      pestañas: {
        general: true,
        precios: true,
        inventario: true,
        proveedores: true, // Opcional, dependiendo del producto
        comercializacion: true,
        impuestos: true,
        observaciones: true
      },
      campos: {
        // General
        general: {          
          nombre: { visible: true, obligatorio: true },
          descripcion: { visible: false, obligatorio: false },
          precioPublico: { visible: true, obligatorio: true },
          stock_actual: { visible: true, obligatorio: true },
          ean: { visible: true, obligatorio: true },
          unidad_medida: { visible: true, valorPredeterminado: "unidad" },
          iva_alicuota: { visible: true, valorPredeterminado: "21" },
          exento_de_iva: { visible: true, valorPredeterminado: false }
        },
        // Precios
        precios: {
          precio_venta: { visible: true, obligatorio: true },
          precio_costo: { visible: true, obligatorio  : false },
        }  
      },
    }  
  },
    
  // SERVICIO
  { 
    id: "servicio",
    nombreMostrar: "🛠️ Servicio",
    datos: {
      gestionaStock: false,
      esServicio: true,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: false,
      esDigital: false,
      esPesoVariable: false,
    },    
    plantilla: {
      pestañas: {
        general: true,
        precios: true,
        inventario: false,
        proveedores: true,
        comercializacion: true, // Descripción detallada, duración
        impuestos: true,
        observaciones: true
        // Inventarios, proveedores, fabricación no aplican por defecto
      },
      campos: {
        // General
        general: {          
          nombre: { visible: true, obligatorio: true },
          descripcion: { visible: true, obligatorio: true },
          precio_venta: { visible: true, obligatorio: true },
          // stock_actual, ean, unidad_medida no aplican
          iva_alicuota: { visible: true, valorPredeterminado: "21" },
          exento_de_iva: { visible: true, valorPredeterminado: false },
          duracion: { visible: true, obligatorio: false }, // Horas, días
          tipo_servicio: { visible: true, obligatorio: false }
        }
      }
    }  
  },

  // FABRICADO
  { 
    id: "fabricado",
    nombreMostrar: "🏭 Producto Fabricado",
    datos: {
      gestionaStock: true, // El producto terminado tiene stock
      esServicio: false,
      esFabricado: true,
      esMateriaPrima: false, // No es insumo, es el resultado
      requiereVencimiento: false,
      usaVariantes: false,
      esDigital: false,
      esPesoVariable: false,
    },
    plantilla: {
      pestañas: {
        general: true,
        precios: true,
        inventario: true,
        fabricacion: true, // Pestaña clave para fórmula
        comercializacion: true,
        impuestos: true,
        observaciones: true
      },
      campos: {
        // General
        general: {          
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
      }
    }  
  },

  // INSUMO
  { 
    id: "insumo",
    nombreMostrar: "🧱 Insumo / Materia Prima",
    datos: {
      gestionaStock: true, // Tiene stock interno
      esServicio: false,
      esFabricado: false, // No es fabricado aquí
      esMateriaPrima: true, // Es un insumo  NO SE VENDE
      requiereVencimiento: false, // Puede tener, opcional
      usaVariantes: false, // Puede tener, opcional
      esDigital: false,
      esPesoVariable: true, // Común en insumos
    }, 
    plantilla: {
      pestañas: {
        general: true,
        precios: false,  // Costo
        inventario: true,
        proveedores: true, // Muy importante
        comercializacion: false,  // No se vende al público
        impuestos: true, // Costo, no venta
        observaciones: true
      },
      campos: {
        // General
        general: {          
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
    }  
  }
];
