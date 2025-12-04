// src/app/components/pdf-crear/models/arbol.utils.ts
import { signal } from '@angular/core';

export interface MenuItem {
  etiqueta: string;
  icon?: string;
  disabled?: boolean;
  command?: string;       // ej: 'create:text'
  children?: MenuItem[];
}

// datos de ejemplo (igual que tu estructura)
export const ARBOL_MENU: MenuItem[] = [
  {
    etiqueta: 'Vertebrates',
    children: [
      {
        etiqueta: 'Fishes',
        children: [
          { etiqueta: 'Baikal oilfish' },
          { etiqueta: 'Bala shark' },
          { etiqueta: 'Ballan wrasse' },
          { etiqueta: 'Bamboo shark' },
          { etiqueta: 'Banded killifish' }
        ]
      },
      {
        etiqueta: 'Amphibians',
        children: [
          { etiqueta: 'Sonoran desert toad' },
          { etiqueta: 'Western toad' },
          { etiqueta: 'Arroyo toad' },
          { etiqueta: 'Yosemite toad' }
        ]
      },
      {
        etiqueta: 'Reptiles',
        children: [
          { etiqueta: 'Banded Day Gecko' },
          { etiqueta: 'Banded Gila Monster' },
          { etiqueta: 'Black Tree Monitor' },
          { etiqueta: 'Blue Spiny Lizard' },
          { etiqueta: 'Velociraptor', disabled: true }
        ]
      },
      { etiqueta: 'Birds' },
      { etiqueta: 'Mammals' }
    ]
  },
  {
    etiqueta: 'Invertebrates',
    children: [
      { etiqueta: 'Insects' },
      { etiqueta: 'Molluscs' },
      { etiqueta: 'Crustaceans' },
      { etiqueta: 'Corals' },
      { etiqueta: 'Arachnids' },
      { etiqueta: 'Velvet worms' },
      { etiqueta: 'Horseshoe crabs' }
    ]
  }
];





















export interface JsonNode {
  readonly id: string;
  readonly name: string;           // Solo para UI (editable)
  readonly type: string;           // 'general', 'tabla', 'columna', 'texto', 'numero', etc.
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

/**
 * Estado inicial del árbol editable.
 * Solo 'general' y 'tabla' como hijos de root.
 * Los elementos se agregan como hijos de 'general' o 'columna'.
 */
export const arbolDefault = signal<JsonNode>({
  id: 'root',
  name: 'Documento',
  type: 'root',
  icon: 'description',
  properties: { nombre: 'Documento sin título' },
  children: [
    {
      id: 'general',
      name: 'Configuración General',
      type: 'general',
      icon: 'settings',
      properties: {
        nombre: 'Documento sin título',
        tamanoPapel: 'A4',
        orientacion: 'normal',
        fuente: 'Helvetica',
        tamanoFuente: 12,
        color: '#000000',
        alturaEncabezado: 40,
        alturaPie: 20
      },
      children: [] // ← Aquí irán los elementos del encabezado/cuerpo general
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
      children: [] // ← Aquí irán las columnas
    }
  ]
});
