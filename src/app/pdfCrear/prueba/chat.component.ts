// chat.component.ts

import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { CustomizerSettingsService } from '../../perfil/customizer-settings/customizer-settings.service';

// ... (mismas interfaces y estructura de datos que antes) ...
// Interfaz para los parámetros (objeto plano)
export interface ParametrosObjeto {
    [campo: string]: any; // Permite cualquier campo: valor
}

// Interfaz para un Elemento o Columna
export interface NodoInterno {
    id: string;
    nombre: string; // Nombre editable en la UI
    parametros: ParametrosObjeto; // Objeto plano de parámetros
    elementos?: NodoInterno[]; // Array de elementos anidados (para columnas)
}

// Interfaz para un Tronco Principal (GENERAL, TABLA)
export interface TroncoPrincipal {
    id: string;
    nombre: string; // Nombre editable en la UI
    tipo: string; // "trunk" u otro identificador
    parametros: ParametrosObjeto; // Objeto plano de parámetros
    elementos?: NodoInterno[]; // Array de elementos (solo para GENERAL por ahora)
    columnas?: NodoInterno[]; // Array de columnas (solo para TABLA)
}

// Tipo para cualquier nodo del árbol
export type NodoArbol = TroncoPrincipal | NodoInterno;

// ESTRUCTURA DE DATOS ---
export const estructuraConfiguracion: { [key: string]: TroncoPrincipal } = {
    // ... (tu estructura de datos aquí) ...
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
                }
            },
            {
                id: "elem_rect_1",
                nombre: "Marco Superior",
                parametros: {
                    x: 5,
                    y: 5,
                    ancho: 200,
                    alto: 30
                }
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
                        }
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
                        }
                    }
                ]
            }
        ]
    }
};

// --- COMPONENTE ---
@Component({
    selector: 'app-chat',
    imports: [RouterLink, MatCardModule, MatMenuModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatTabsModule],
    templateUrl: './chat.component.html',
    styleUrl: './chat.component.scss'
})
export class ChatComponent {

    // Usamos la estructura definida arriba
    estructura = estructuraConfiguracion;

    // Para manejar la expansión de los TRONCOS principales (GENERAL, TABLA)
    // y también de NODOS INTERNOS como 'elementos' o 'columnas'
    // Usamos un Mapa para asociar un ID único de nodo (compuesto) con su estado de expansión
    expandedNodes: Map<string, boolean> = new Map<string, boolean>();

    // Nodo actualmente seleccionado para mostrar/editar sus parámetros
    selectedNode: NodoArbol | null = null;

    constructor(
        public themeService: CustomizerSettingsService
    ) {
        // Opcional: Expandir los troncos principales por defecto
        Object.keys(this.estructura).forEach(key => {
            this.expandedNodes.set(key, true);
        });
    }

    // --- MÉTODO AÑADIDO ---
    getEstructuraKeys(): string[] {
        return Object.keys(this.estructura);
    }

    toggleNode(nodeId: string): void {
        const currentState = this.expandedNodes.get(nodeId) || false;
        this.expandedNodes.set(nodeId, !currentState);
    }

    isNodeExpanded(nodeId: string): boolean {
        return this.expandedNodes.get(nodeId) === true;
    }

    // Método para generar un ID único para nodos internos (elementos, columnas)
    // Basado en su ID y el ID del padre
    generateNodeId(node: NodoInterno, parentId: string): string {
        return `${parentId}-${node.id}`;
    }

    // Método para manejar la selección de un nodo del árbol
    // Ahora establece el nodo seleccionado
    onNodeClick(node: NodoArbol): void {
        console.log('Clicked on node:', node.nombre, 'ID:', node.id);
        this.selectedNode = node; // Establece el nodo seleccionado
        // Aquí se manejará la selección para mostrar/editar parámetros en COMPONENTE ACA
    }

    // Método para verificar si un nodo tiene parámetros
    nodeHasParameters(node: NodoArbol): boolean {
        return node.parametros && Object.keys(node.parametros).length > 0;
    }
}