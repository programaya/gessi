Perfecto, aquí tienes el JSON completo con todos los elementos integrados, listo para copiar y usar como referencia futura:

```json
{
  "general": {
    "nombre": "Nombre del diseño",
    "tamañoPapel": "A4", // Valores posibles: "A4", "Carta", "Personalizado", etc.
    "orientacion": "normal", // Valores posibles: "normal", "apaisada"
    "archivo": "ruta_o_nombre_plantilla.pdf" // Opcional. Si no se informa, se usa hoja en blanco.
  },
  "estiloPorDefecto": {
    "fuente": "Arial",
    "tamañoFuente": 10,
    "color": [0, 0, 0]
  },
  "encabezado": {
    "altura": 30, // Alto del encabezado en mm
    "elementos": [
      {
        "tipo": "texto",
        "dato": "Texto a mostrar o {campoDinamico}",
        "x": 10, // Posición X en mm
        "y": 15, // Posición Y en mm
        "fuente": "Arial",
        "tamañoFuente": 12,
        "longitud": 50,
        "color": [0, 0, 0], // Formato RGB
        "inclinacion": 0, // Ángulo de inclinación en grados
        "estiloFuente": ["normal"] // Valores posibles: ["normal"], ["bold"], ["italic"], ["underline"], ["bold", "italic"], etc.
      },
      {
        "tipo": "numero",
        "dato": -1234.56, // Valor numérico a mostrar
        "x": 10,
        "y": 15,
        "fuente": "Arial",
        "tamañoFuente": 12,
        "color": [0, 0, 0],
        "simbolo": "$", // Carácter delante del número, por ejemplo: $, %, etc.
        "atras": false, // true: símbolo va detrás; false: símbolo va delante
        "negativo": "signo", // Valores posibles: "signo" (-1234), "parentesis" (1234)
        "colorNegativo": [255, 0, 0], // Opcional. Color distinto si el número es negativo (RGB)
        "mostrarCeros": true, // true: muestra 0; false: deja el espacio vacío
        "decimales": 2, // Cantidad de decimales a mostrar (0, 2, 3, 4, etc.)
        "inclinacion": 0, // Ángulo de inclinación en grados
        "estiloFuente": ["normal"] // Mismo formato que en texto
      },
      {
        "tipo": "linea",
        "x1": 10,     // Posición X de inicio en mm
        "y1": 15,     // Posición Y de inicio en mm
        "x2": 100,    // Posición X de fin en mm
        "y2": 15,     // Posición Y de fin en mm
        "grosor": 1,  // Grosor de la línea en mm
        "color": [0, 0, 0] // Color en formato RGB
      },
      {
        "tipo": "imagen",
        "ruta": "path/to/image.png", // URL o ruta relativa de la imagen
        "x": 10, // Posición X en mm
        "y": 15, // Posición Y en mm
        "ancho": 50, // Ancho de la imagen en mm
        "alto": 30  // Alto de la imagen en mm
      },
      {
        "tipo": "calculo",
        "operacion": "sumatoria", // Valores posibles: "sumatoria", "promedio", "mayor", "menor", etc.
        "dato": "{monto}", // Campo numérico sobre el que se realiza el cálculo (marcador dinámico)
        "x": 10,
        "y": 15,
        "fuente": "Arial",
        "tamañoFuente": 12,
        "color": [0, 0, 0],
        "simbolo": "$",
        "atras": false,
        "negativo": "signo",
        "colorNegativo": [255, 0, 0],
        "mostrarCeros": true,
        "decimales": 2,
        "inclinacion": 0,
        "estiloFuente": ["normal"]
      },
      {
        "tipo": "tabla",
        "x": 10,         // Posición X de la tabla en mm
        "y": 15,         // Posición Y de la tabla en mm
        "alturaFila": 8, // Altura de cada fila en mm
        "columnas": [
          {
            "titulo": "Nombre",
            "x": 10,       // Posición X de la columna en mm
            "ancho": 50,   // Ancho de la columna en mm
            "fuente": "Arial",
            "tamañoFuente": 10,
            "estiloFuente": ["bold"],
            "color": [0, 0, 0],
            "fondo": [200, 200, 200], // Opcional. Color de fondo en RGB
            "elemento": [ // Array de elementos (normalmente 1, pero puede ser más)
              {
                "tipo": "texto", // o "numero"
                "dato": "{nombre}", // Campo dinámico de la base de datos
                "x": 10, // Relativo a la columna
                "y": 2,  // Relativo a la fila (dentro de la alturaFila)
                "fuente": "Arial",
                "tamañoFuente": 10,
                "longitud": 50,
                "color": [0, 0, 0],
                "inclinacion": 0,
                "estiloFuente": ["normal"]
              }
            ]
          }
          // ... más columnas
        ]
      }
    ]
  },
  "cuerpo": {
    "elementos": [
      // ... Misma estructura de elementos que encabezado
    ]
  },
  "pie": {
    "altura": 20, // Alto del pie en mm
    "elementos": [
      // ... Misma estructura de elementos que encabezado
    ]
  }
}
```

Este JSON contiene todas las propiedades y tipos de elementos que definimos, y puede servirte como plantilla o ejemplo para crear tus propios archivos de diseño.
