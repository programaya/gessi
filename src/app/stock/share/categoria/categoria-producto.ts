import { CategoriaProducto } from "./categoria-stock.modelo";

//? PLANTILLAS
export const CATEGORIAS_PRODUCTOS: CategoriaProducto[] = [
  // 1 OFICINA
  { 
    id: "oficina",
    nombreMostrar: "🗂️ Oficina y Administración",
    subcategorias: [
          "Papelería",
          "Equipos de oficina",
          "Mobiliario de oficina",
          "Suministros impresión",
          "Organización y archivo"
        ],
    datos: {
      // gestionaStock: true,
      // esServicio: false,

    },
    plantilla: {
      pestañas: {
        // general: true,
      },
      campos: {
        // General
        general: {          
          // nombre: { visible: true, obligatorio: true },

        },
      },
    }  
  },
    
  // 2 LIMPIEZA
  { 
    id: "limpieza",
    nombreMostrar: "🧼 Limpieza e Higiene",
    subcategorias: [
          "Productos de limpieza",
          "Insumos sanitarios",
          "Equipos de limpieza",
          "Higiene personal",
          "Desinfección ",
          "Gestión de residuos"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 3 INDUSTRIA
  { 
    id: "industria",
    nombreMostrar: "🔧 Mantenimiento e Industria",
    subcategorias: [
          "Herramientas manuales",
          "Herramientas eléctricas",
          "Lubricantes y grasas",
          "Piezas de repuesto",
          "Equipos de medición",
          "Mantenimiento predictivo"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 4 TECNOLOGIA
  { 
    id: "tecnologia",
    nombreMostrar: "💻 Tecnología y Comunicaciones",
    subcategorias: [
          "Hardware",
          "Software",
          "Redes y conectividad",
          "Dispositivos móviles",
          "Soporte técnico",
          "Laptops y Notebooks",
          "Impresoras y escáneres",
          "Monitores y accesorios"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 5 FERRETERIA
  { 
    id: "ferreteria",
    nombreMostrar: "🏗️ Construcción y Ferretería",
    subcategorias: [
          "Materiales de construcción",
          "Fijaciones y anclajes",
          "Pinturas y acabados",
          "Plomería",
          "Electricidad",
          "Equipos de obra"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 6 QUIMICOS
  { 
    id: "quimicos",
    nombreMostrar: "🧪 Químicos y Laboratorio",
    subcategorias: [
          "Reactivos químicos",
          "Materiales de laboratorio",
          "Equipos de análisis",
          "Drogas"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 2 SALUD
  { 
    id: "salud",
    nombreMostrar: "🩺 Salud y Seguridad",
    subcategorias: [
          "Protección personal (EPP)",
          "Primeros auxilios",
          "Consultas médicas",
          "Medicamentos y productos",
          "Servicios médicos",
          "Señalización de seguridad",
          "Equipos médicos básicos",
          "Capacitación en seguridad",
          "Control de acceso"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 8 ALMACEN
  { 
    id: "almacen",
    nombreMostrar: "🚚 Logística y Almacén",
    subcategorias: [
          "Embalaje y packaging",
          "Estanterías y racks",
          "Etiquetado e identificación",
          "Gestión de inventario",
          "Equipos de carga",
          "Transportes y Fletes"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 9 COMIDA
  { 
    id: "comida",
    nombreMostrar: "🍽️ Gastronomía y Bebidas",
    subcategorias: [
          "Alimentos frescos",
          "Alimentos procesados",
          "Bebidas no alcohólicas",
          "Bebidas alcohólicas",
          "Productos de elaboración propia",
          "Insumos para producción alimentaria",
          "Snacks y golosinas",
          "Alimentos orgánicos o especiales",
          "Equipos de cocina",
          "Vajilla y utensilios",
          "Conservación de alimentos",
          "Servicios de catering"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 10 AGRO
  { 
    id: "agro",
    nombreMostrar: "🌱 Agricultura y Jardinería",
    subcategorias: [
          "Semillas y plantas",
          "Fertilizantes y abonos",
          "Herramientas de jardín",
          "Riego y sistemas de agua",
          "Protección de cultivos",
          "Maquinaria agrícola"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 11 ROPA
  { 
    id: "ropa",
    nombreMostrar: "👕 Ropa y Calzado",
    subcategorias: [
          "Ropa casual",
          "Ropa formal",
          "Ropa de trabajo / uniformes",
          "Calzado casual",
          "Calzado formal",
          "Calzado de seguridad",
          "Accesorios (cinturones, medias, guantes, etc.)",
          "Prendas de elaboración propia",
          "Ropa Deportiva",
          "Calzado Deportivo"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

  // 12 AUTOMOTOR
  { 
    id: "automotor",
    nombreMostrar: "🚗 Automotor y Repuestos",
    subcategorias: [
          "Repuestos mecánicos",
          "Repuestos eléctricos y electrónicos",
          "Neumáticos y ruedas",
          "Lubricantes y fluidos",
          "Accesorios para vehículos",
          "Herramientas automotrices",
          "Piezas de elaboración propia",
          "Servicios de mantenimiento y reparación"
        ],
    datos: {
    },
    plantilla: {
      pestañas: {
      },
      campos: {
        general: {          
        },
      },
    }  
  },

]  

