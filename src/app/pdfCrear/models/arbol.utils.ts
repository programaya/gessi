// Interfaces para el árbol
export interface JsonNode {
    readonly id: string;
    readonly name: string;           // Solo UI
    readonly type: string;
    readonly icon: string;
    properties: Record<string, any>;
    readonly children?: JsonNode[];
}
  
export interface FlatNode {
    readonly expandable: boolean;
    readonly name: string;
    readonly level: number;
    readonly type: string;
    readonly id: string;
    readonly icon: string;
    readonly isEditableName: boolean;
    readonly isDraggable: boolean;
    readonly isDroppable: boolean;
}

export const arbolDefault = 
  `{
    id: 'root',
    name: 'Documento',
    type: 'root',
    icon: 'description',
    properties: {
        },
    children: [
      {
        id: 'general',
        name: 'Configuración General',
        type: 'general',
        icon: 'settings',
        properties: {
          nombre: 'Documento sin título',
          tamanoPapel: 'A4' as const,
          orientacion: 'normal' as const,
          fuente: 'Helvetica',
          tamanoFuente: 12,
          color: '#000000',
          alturaEncabezado: 30,
          alturaPie: 20
        }
      },
      {
        id: 'elements',
        name: 'Elementos',
        type: 'elements',
        icon: 'widgets',
        properties: {},
        children: [
          { id: 'header', name: 'Encabezado', type: 'header', icon: 'border_top', properties: {}, children: [] },
          { id: 'body', name: 'Cuerpo', type: 'body', icon: 'format_align_justify', properties: {}, children: [] },
          { id: 'footer', name: 'Pie de página', type: 'footer', icon: 'border_bottom', properties: {}, children: [] }
        ]
      },
      {
        id: 'tabla',
        name: 'Tabla',
        type: 'tabla',
        icon: 'table_chart',
        properties: {
          x: 30,
          y: 80,
          ancho: 150,
          alto: 200,
          alturaFila: 20,
          alturaCabecera: 25,
          headerColor: '#e0e0e0',
          colorRelleno: '#f5f5f5'
        },
        children: [
          { id: 'col_1', name: 'Columna 1', type: 'columna', icon: 'table_rows', properties: { orden: 1, titulo: 'Col 1', x: 0, ancho: 75 }, children: [] },
          { id: 'col_2', name: 'Columna 2', type: 'columna', icon: 'table_rows', properties: { orden: 2, titulo: 'Col 2', x: 75, ancho: 75 }, children: [] }
        ]
      }
    ]
  });

}`
 