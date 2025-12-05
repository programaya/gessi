// json-default.model.ts
import { StandardFonts } from 'pdf-lib';
import { TipoTronco, TroncoGeneral, TroncoTabla } from './json-estructura.model' // Ajusta la ruta según tu estructura

// Estructura de datos inicial con la nueva forma
export const estructuraConfiguracion: { [key in TipoTronco]: (TroncoGeneral | TroncoTabla) } = {
  general: {
    id: "general",
    nombre: "General",
    tipo: "general",
    tamanoPapel: 'A4',
    orientacion: 'normal',
    fuente: 'Courier',
    tamanoFuente: 12,
    color: '#000000',
    alturaEncabezado: 50,
    alturaPie: 30,
    elementos: [
    ]
  },
  tabla: {
    id: "tabla",
    nombre: "Tabla",
    tipo: "tabla",
    x: 0,
    y: 100,
    ancho: 500,
    alto: 300,
    alturaFila: 25,
    alturaCabecera: 30,
    headerColor: '#f0f0f0',
    bordeGrosor: 1,
    bordeColor: '#000000',
    colorRelleno: '#FFFFFF',
    cellPadding: 5,
    maxRowsPerPage: 20,
    columnas: [
    ]
  }
};

// // Estructura de datos inicial con la nueva forma
// export const estructuraConfiguracion: { [key in TipoTronco]: (TroncoGeneral | TroncoTabla) } = {
//   general: {
//     id: "general", // <-- Agregado
//     nombre: "General", // <-- Agregado
//     tipo: "general",
//     tamanoPapel: 'A4',
//     orientacion: 'normal',
//     fuente: StandardFonts.Helvetica,
//     tamanoFuente: 12,
//     color: '#000000',
//     alturaEncabezado: 50,
//     alturaPie: 30,
//     elementos: [
//       {
//         id: "elem_texto_1", // <-- Ya estaba
//         nombre: "Título Principal", // <-- Ya estaba
//         tipo: 'texto',
//         x: 10,
//         y: 20,
//         dato: 'Hola Mundo',
//         fuente: StandardFonts.Helvetica,
//         tamanoFuente: 14,
//         color: '#000000',
//       },
//       {
//         id: "elem_rect_1", // <-- Ya estaba
//         nombre: "Marco Superior", // <-- Ya estaba
//         tipo: 'rectangulo',
//         x: 5,
//         y: 5,
//         ancho: 200,
//         alto: 30,
//         bordeGrosor: 1,
//         bordeColor: '#000000',
//         colorRelleno: '#FFFFFF',
//         opacidadRelleno: 1,
//         opacidadBorde: 1,
//       }
//     ]
//   },
//   tabla: {
//     id: "tabla", // <-- Agregado
//     nombre: "Tabla", // <-- Agregado
//     tipo: "tabla",
//     x: 0,
//     y: 100,
//     ancho: 500,
//     alto: 300,
//     alturaFila: 25,
//     alturaCabecera: 30,
//     headerColor: '#f0f0f0',
//     bordeGrosor: 1,
//     bordeColor: '#000000',
//     colorRelleno: '#FFFFFF',
//     cellPadding: 5,
//     maxRowsPerPage: 20,
//     columnas: [
//       {
//         id: "col_nombre", // <-- Agregado
//         orden: 0,
//         nombre: "Nombre", // <-- Ya estaba
//         titulo: "Nombre", // <-- Ya estaba
//         x: 0,
//         ancho: 150,
//         fuente: StandardFonts.Helvetica,
//         tamanoFuente: 10,
//         color: '#000000',
//         elemento: [
//           {
//             id: "elem_col_nombre_text", // <-- Ya estaba
//             nombre: "Texto Cabecera Nombre", // <-- Ya estaba
//             tipo: 'texto',
//             x: 5,
//             y: 5,
//             dato: 'Nombre',
//             fuente: StandardFonts.Helvetica,
//             tamanoFuente: 10,
//             color: '#000000',
//           }
//         ],
//         multiline: false
//       },
//       {
//         id: "col_precio", // <-- Agregado
//         orden: 1,
//         nombre: "Precio", // <-- Ya estaba
//         titulo: "Precio", // <-- Ya estaba
//         x: 150,
//         ancho: 100,
//         fuente: StandardFonts.Helvetica,
//         tamanoFuente: 10,
//         color: '#000000',
//         elemento: [
//           {
//             id: "elem_col_precio_num", // <-- Ya estaba
//             nombre: "Número Cabecera Precio", // <-- Ya estaba
//             tipo: 'numero',
//             x: 5,
//             y: 5,
//             dato: '0',
//             fuente: StandardFonts.Helvetica,
//             tamanoFuente: 10,
//             color: '#000000',
//             margenDerecho: 5,
//             decimales: 2,
//           }
//         ],
//         multiline: false
//       }
//     ]
//   }
// };