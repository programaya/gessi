// shared/tipos-config.ts

export interface ConfiguracionTipo {
  tipo: string;
  nombreMostrar: string;
  gestionaStock: boolean;
  esServicio: boolean;
  esFabricado: boolean;
  esMateriaPrima: boolean;
  requiereVencimiento: boolean;
  usaVariantes: boolean;
  pestañas: {
    general: boolean;
    precios: boolean;
    inventario: boolean;
    proveedores: boolean;
    fabricacion: boolean;
    comercializacion: boolean;
    impuestos: boolean;
    observaciones: boolean;
  };
}

export interface TipoProducto {
  nombre: string;
  plantilla: ConfiguracionTipo;
}

export const TIPOS_PRODUCTOS: TipoProducto[] = [
  {
    nombre: 'Producto',
    plantilla: {
      tipo: 'con_variantes',
      nombreMostrar: 'Ropa y calzado',
      gestionaStock: true,
      esServicio: false,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: true,
      pestañas: {
        general: true,
        precios: true,
        inventario: true,
        proveedores: false,
        fabricacion: false,
        comercializacion: true,
        impuestos: true,
        observaciones: true,
      },
    },
  },
  {
    nombre: 'Servicio',
    plantilla: {
      tipo: 'sin_variantes',
      nombreMostrar: 'Servicio Profesional',
      gestionaStock: false,
      esServicio: true,
      esFabricado: false,
      esMateriaPrima: false,
      requiereVencimiento: false,
      usaVariantes: false,
      pestañas: {
        general: true,
        precios: true,
        inventario: false,
        proveedores: false,
        fabricacion: false,
        comercializacion: false,
        impuestos: true,
        observaciones: true,
      },
    },
  },
  // ... otros tipos
];