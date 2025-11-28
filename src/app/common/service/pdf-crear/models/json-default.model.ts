import { EstructuraJSON } from './json-estructura.model'

export const jsonDefault = 
    `{
      "general": {
        "nombre": "Informe de Movimientos",
        "tamanoPapel": "A4",
        "orientacion": "normal",
        "fuente": "Helvetica",
        "tamanoFuente": 12,
        "color": "#000000",
        "alturaEncabezado": 50,
        "alturaPie": 20
      },
      "elementos": [
        {
          "tipo": "rectangulo",
          "x": 0,
          "y": 50,
          "ancho": 210,
          "alto": 40,
          "bordeGrosor": 0,
          "bordeColor": "#000000",
          "colorRelleno": "#a0e4dfff",
          "opacidadRelleno": 0.5
        },
        {
          "tipo": "imagen",
          "ruta": "assets/logo-empresa.jpg",
          "x": 10,
          "y": 30,
          "ancho": 300,
          "alto": 75
        }
      ],
      "tabla":{ 
          "x": 10,
          "y": 60,
          "ancho": 190,
          "alto": 150,
          "alturaCabecera": 10,
          "alturaFila": 10,
          "headerColor": "#58586bb8",
          "headerTextColor": "#ffffff",
          "columnas": [

          ]
        }
    }`

