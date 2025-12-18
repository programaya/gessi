// --- INTERFACES Y ESTRUCTURA (mismas que antes) ---
export interface ParametrosObjeto {
    [campo: string]: any;
}

export interface NodoInterno {
    id: string;
    nombre: string;
    parametros: ParametrosObjeto;
    elementos?: NodoInterno[];
    tipo?: string; // Añadido para distinguir tipos de elementos
}

export interface TroncoPrincipal {
    id: string;
    nombre: string;
    tipo: string;
    parametros: ParametrosObjeto;
    elementos?: NodoInterno[];
    columnas?: NodoInterno[];
}

export type NodoArbol = TroncoPrincipal | NodoInterno;

export const estructuraConfiguracion: { [key: string]: TroncoPrincipal } = {
    GENERAL: {
        id: "general",
        nombre: "General",
        tipo: "trunk",
        parametros: {
            tituloDocumento: "Mi Documento",
            mostrarCabecera: true
        },
        elementos: [
            {
                id: "elem_texto_1",
                nombre: "Título Principal",
                parametros: {
                    x: 10,
                    y: 20,
                    texto: "Hola Mundo"
                },
                tipo: 'elementotexto'
            },
            {
                id: "elem_rect_1",
                nombre: "Marco Superior",
                parametros: {
                    x: 5,
                    y: 5,
                    ancho: 200,
                    alto: 30
                },
                tipo: 'elementorectangulo'
            }
        ]
    },
    TABLA: {
        id: "tabla",
        nombre: "Tabla",
        tipo: "trunk",
        parametros: {
            anchoTabla: 500,
            mostrarBorde: true
        },
        columnas: [
            {
                id: "col_nombre",
                nombre: "Nombre",
                parametros: {
                    ancho: 150,
                    alineacion: "left"
                },
                elementos: [
                    {
                        id: "elem_col_nombre_text",
                        nombre: "Texto Cabecera Nombre",
                        parametros: {
                            x: 5,
                            y: 5,
                            texto: "Nombre",
                            estilo: "bold"
                        },
                        tipo: 'elementotexto'
                    }
                ]
            },
            {
                id: "col_precio",
                nombre: "Precio",
                parametros: {
                    ancho: 100,
                    formatoMoneda: "$0.00"
                },
                elementos: [
                    {
                        id: "elem_col_precio_text",
                        nombre: "Texto Cabecera Precio",
                        parametros: {
                            x: 5,
                            y: 5,
                            valor: 0,
                            formato: "#,##0.00"
                        },
                        tipo: 'elementonumero'
                    }
                ]
            }
        ]
    }
};