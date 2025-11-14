// tipo-producto.ts
import { B } from "@angular/cdk/keycodes";
import { TipoProducto } from "./tipo-stock.modelo";

//? PLANTILLAS
export const TIPOS_PRODUCTOS: TipoProducto[] = [
  //? PRODUCTO  *****************************************************
  { 
    id: "producto",
    nombreMostrar: "📦 Producto",
    datos: {
      gestionaStock:        true,
      esServicio:           false,
      esFabricado:          false,
      esMateriaPrima:       false,
      inactivo:             false,
      eanBalanza:           false,
      balanzaUnid:          false,
      pesoGr:               false,
      enDolares:            false,
      mayorista:            false, 
      actualizaPrecio:      true,
      stockNegativo:        false,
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
          sku: { visible: true, obligatorio: true },
          ean: { visible: true, obligatorio: false },
        },
        // Precios
        precios: {
          publicoConDescuento :  { visible: true, disable: true, soloLectura: true, obligatorio: false },
          costoProducto :  { visible: true, disable: true, soloLectura: true, obligatorio: false },
          costoAdicional:  { visible: true, disable: true, soloLectura: true, obligatorio: false },
          //costoTotal:      { disable: false, soloLectura: false, obligatorio: false },
          costoPromedio:   { disable: true, soloLectura: true, obligatorio: false },
        },
        // Inventario
        stock: {
          // stock:      { visible: true, obligatorio: false },
          // stkMinimo:  { visible: true, obligatorio: false },
        },
        // Impuestos
        imp: {
          iva:      { visible: true, obligatorio: true },
        }  
      },
    }  
  },
    
  //? SERVICIO ******************************************************
  { 
    id: "servicio",
    nombreMostrar: "🛠️ Servicio",
    datos: {
      gestionaStock:        false,
      esServicio:           true,
      esFabricado:          false,
      esMateriaPrima:       false,
      inactivo:             false,
      eanBalanza:           false,
      balanzaUnid:          false,
      pesoGr:               false,
      enDolares:            false,
      mayorista:            false, 
      actualizaPrecio:      false,
      stockNegativo:        false,
    },    
    plantilla: {
      pestañas: {
        general:          true,
        precios:          true,
        inventario:       false,
        proveedores:      true,
        comercializacion: true, // Descripción detallada, duración
        impuestos:        true,
        observaciones:    true,
      },
      campos: {
        // General
        general: {          
          nombre: { visible: true, obligatorio: true },          
          sku: { visible: false },
          ean: { visible: true, }, // Un servicio puede tener un EAN para facturación rápida
          eanBalanza: { visible: false }, 
          balanzaUnid: { visible: false }, 
          pesoGr: { visible: false }, 
        },
        // Precios
        precios: {
          precioPublico: { visible: true, obligatorio: true },
          publicoConDescuento :  { visible: true, disable: true, soloLectura: true, obligatorio: false },
          mayorista: { visible: false, valorPredeterminado: false },
          precioxMayor: { visible: false, valorPredeterminado: null },
          margenxMayor: { visible: false, valorPredeterminado: null },
          minimoxMayor: { visible: false, valorPredeterminado: null },
          // costos
          costoProducto :  { visible: false, valorPredeterminado: null },
          costoAdicional:  { visible: false, valorPredeterminado: null },
          //costoTotal:      { disable: false, soloLectura: false, obligatorio: false },
          costoPromedio:   { visible: false, valorPredeterminado: null },

        },
        // Inventario
        stock: {
          // stock:      { visible: true, obligatorio: false },
          // stkMinimo:  { visible: true, obligatorio: false },
        },
        // Impuestos
        imp: {
          iva:      { visible: true, obligatorio: true },
        }  
      }
    }  
  },

  //? FABRICADO *****************************************************
  { 
    id: "fabricado",
    nombreMostrar: "🏭 Producto Fabricado",
    datos: {
      gestionaStock:        true,
      esServicio:           false,
      esFabricado:          true,
      esMateriaPrima:       false,
      inactivo:             false,
      eanBalanza:           false,
      balanzaUnid:          false,
      pesoGr:               false,
      enDolares:            false,
      mayorista:            false, 
      actualizaPrecio:      false,
      stockNegativo:        false,
    },
    plantilla: {
      pestañas: {
        general:          true,
        precios:          true,
        inventario:       true,
        fabricacion:      true, // Pestaña clave para fórmula
        comercializacion: true,
        impuestos:        true,
        observaciones:    true,
      },
      campos: {
        // General
        general: {          
          nombre: { visible: true, obligatorio: true },
          sku: { visible: true, obligatorio: true },
          ean: { visible: true, obligatorio: false },
          descripcion: { visible: true, obligatorio: false },
        },
        // Precios
        precios: {
            precioPublico: { visible: true, obligatorio: true },
            publicoConDescuento :  { visible: true, disable: true, soloLectura: true, obligatorio: false },
            costoProducto :  { visible: true, disable: true, soloLectura: true, obligatorio: false },
            costoAdicional:  { visible: true, disable: true, soloLectura: true, obligatorio: false },
            costoTotal:      { visible: true, disable: false, soloLectura: false, obligatorio: false },
          },
        // Inventario
        stock: {
          unidCompra: { visible: false, obligatorio: false }
        },
        // Impuestos
        imp: {
          iva:      { visible: true, obligatorio: true },
        }  
      }
    }  
  },

  //? INSUMO ********************************************************
  { 
    id: "insumo",
    nombreMostrar: "🧱 Insumo / Materia Prima",
    datos: {
      gestionaStock:        true,
      esServicio:           false,
      esFabricado:          false,
      esMateriaPrima:       true,
      inactivo:             false,
      eanBalanza:           false,
      balanzaUnid:          false,
      pesoGr:               false,
      enDolares:            false,
      mayorista:            false, 
      actualizaPrecio:      false,
      stockNegativo:        false,
    }, 
    plantilla: {
      pestañas: {
        general:          true,
        precios:          true,  // Costo
        inventario:       true,
        proveedores:      true, // Muy importante
        comercializacion: false,  // No se vende al público
        impuestos:        true, // Costo, no venta
        observaciones:    true,
      },
      campos: {
        // General
        general: {          
          nombre: { visible: true, obligatorio: true },
          sku: { visible: true, obligatorio: true },
          ean: { visible: true, obligatorio: false },
          descripcion: { visible: true, obligatorio: false },
        },
        // Precios
        precios: {
            precioPublico: { visible: false, obligatorio: false },
            mayorista: { visible: false, obligatorio: false },    
            costoProducto :  { visible: true, disable: true, soloLectura: true, obligatorio: false },
            costoAdicional:  { visible: true, disable: true, soloLectura: true, obligatorio: false },

        },
        // Inventario
        stock: {


          // stock:      { visible: true, obligatorio: false },
          // stkMinimo:  { visible: true, obligatorio: false },
        },
        // Impuestos
        imp: {
          alicuoivataIva:      { visible: true, obligatorio: true },
        }  
      }
    }  
  }
];
