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
import { MatIconModule } from '@angular/material/icon';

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
    imports: [
        RouterLink,

        // Material
        MatCardModule,
        MatMenuModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatTabsModule,
        MatIconModule
    ],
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

    // Método para manejar los cambios en tiempo real del formulario de parámetros
    onParametersChanged(formData: any): void {
        console.log('Datos del formulario de parámetros cambiaron en ParametersComponent:', formData);
        if (this.selectedNode) {
            // Actualiza los valores en el objeto original del selectedNode basado en los datos del formulario
            Object.keys(formData).forEach(key => {
                if (this.selectedNode!.parametros.hasOwnProperty(key)) {
                    this.selectedNode!.parametros[key] = formData[key];
                }
            });
            console.log('Objeto de parámetros actualizado:', this.selectedNode.parametros);
            // Opcional: Puedes emitir un evento aquí si otros componentes necesitan saber que los parámetros han cambiado
        }
    }


    // --- MÉTODO AÑADIDO ---
    // Asume que 'trunkId' es el id del tronco padre (como 'general' o 'tabla')
    // Asume que 'type' es uno de los tipos válidos ('elementotexto', etc.)
    addElement(trunkId: string, type: string): void {
        console.log(`Añadiendo nuevo elemento de tipo '${type}' al tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.elementos) { // Verifica que el tronco exista y tenga la propiedad 'elementos'
            const newElementId = `${type}_${Date.now()}`; // Genera un ID único simple
            const newElementName = `Nuevo ${type.charAt(0).toUpperCase() + type.slice(1)}`; // Genera un nombre simple

            // Crea el nuevo elemento con parámetros iniciales según el tipo
            let initialParams: ParametrosObjeto = {};
            switch (type) {
                case 'elementotexto':
                    initialParams = { x: 0, y: 0, texto: 'Texto por defecto' };
                    break;
                case 'elementonumero':
                    initialParams = { x: 0, y: 0, valor: 0 };
                    break;
                case 'elementolinea':
                    initialParams = { x: 0, y: 0, ancho: 100, alto: 1 };
                    break;
                case 'elementorectangulo':
                    initialParams = { x: 0, y: 0, ancho: 50, alto: 30 };
                    break;
                default:
                    console.warn(`Tipo de elemento desconocido: ${type}`);
                    initialParams = {}; // Parámetros vacíos por defecto
            }

            const newElement: NodoInterno = {
                id: newElementId,
                nombre: newElementName,
                // tipo: type, // Añadimos el tipo al objeto
                parametros: initialParams
            };

            trunk.elementos.push(newElement);
            console.log('Estructura actualizada (añadido elemento):', this.estructura);
            // Opcional: Expandir la sección 'elementos' del tronco padre para que se vea el nuevo elemento
            // this.expandedNodes.set(trunkId + '-elementos', true);
        } else {
            console.error(`No se puede añadir elemento al tronco '${trunkId}' o no tiene la propiedad 'elementos'.`);
        }
    }

    // --- NUEVO MÉTODO AÑADIDO ---
    // Asume que 'trunkId' es el id del tronco padre (como 'tabla')
    // Asume que 'columnId' es el id de la columna específica
    // Asume que 'type' es uno de los tipos válidos ('elementotexto', etc.)
    addElementToColumn(trunkId: string, columnId: string, type: string): void {
        console.log(`Añadiendo nuevo elemento de tipo '${type}' a la columna '${columnId}' del tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) { // Verifica que el tronco exista y tenga la propiedad 'columnas'
            const column = trunk.columnas.find(c => c.id === columnId); // Busca la columna específica
            if (column) {
                const newElementId = `${type}_${Date.now()}`; // Genera un ID único simple
                const newElementName = `Nuevo ${type.charAt(0).toUpperCase() + type.slice(1)}`; // Genera un nombre simple

                // Crea el nuevo elemento con parámetros iniciales según el tipo
                let initialParams: ParametrosObjeto = {};
                switch (type) {
                    case 'elementotexto':
                        initialParams = { x: 0, y: 0, texto: 'Texto por defecto' };
                        break;
                    case 'elementonumero':
                        initialParams = { x: 0, y: 0, valor: 0 };
                        break;
                    case 'elementolinea':
                        initialParams = { x: 0, y: 0, ancho: 100, alto: 1 };
                        break;
                    case 'elementorectangulo':
                        initialParams = { x: 0, y: 0, ancho: 50, alto: 30 };
                        break;
                    default:
                        console.warn(`Tipo de elemento desconocido: ${type}`);
                        initialParams = {}; // Parámetros vacíos por defecto
                }

                const newElement: NodoInterno = {
                    id: newElementId,
                    nombre: newElementName,
                    //                  tipo: type, // Añadimos el tipo al objeto
                    parametros: initialParams
                };

                // Inicializa el array 'elementos' si no existe
                if (!column.elementos) {
                    column.elementos = [];
                }

                column.elementos.push(newElement);
                console.log('Estructura actualizada (añadido elemento a columna):', this.estructura);
                // Opcional: Expandir la sección de la columna para que se vea el nuevo elemento
                // this.expandedNodes.set(generateNodeId(column, trunk.id), true);
            } else {
                console.error(`No se encontró la columna con ID '${columnId}' en el tronco '${trunkId}'.`);
            }
        } else {
            console.error(`No se puede añadir elemento a la columna en el tronco '${trunkId}' o no tiene la propiedad 'columnas'.`);
        }
    }
    // --- NUEVO MÉTODO AÑADIDO ---
    // Asume que 'trunkId' es el id del tronco padre (como 'general' o 'tabla')
    // Asume que 'elementId' es el id del elemento específico a borrar
    deleteElement(trunkId: string, elementId: string): void {
        console.log(`Eliminando elemento con ID '${elementId}' del tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.elementos) { // Verifica que el tronco exista y tenga la propiedad 'elementos'
            const index = trunk.elementos.findIndex(e => e.id === elementId);
            if (index !== -1) {
                trunk.elementos.splice(index, 1); // Elimina el elemento del array
                console.log('Estructura actualizada (elemento eliminado):', this.estructura);
                // Opcional: Si el elemento eliminado era el seleccionado, limpiar selectedNode
                if (this.selectedNode && this.selectedNode.id === elementId) {
                    this.selectedNode = null;
                }
            } else {
                console.error(`No se encontró el elemento con ID '${elementId}' en el tronco '${trunkId}'.`);
            }
        } else {
            console.error(`No se puede eliminar elemento del tronco '${trunkId}' o no tiene la propiedad 'elementos'.`);
        }
    }

    // --- NUEVO MÉTODO AÑADIDO ---
    // Asume que 'trunkId' es el id del tronco padre (como 'tabla')
    // Asume que 'columnId' es el id de la columna específica
    // Asume que 'elementId' es el id del elemento específico a borrar
    deleteElementFromColumn(trunkId: string, columnId: string, elementId: string): void {
        console.log(`Eliminando elemento con ID '${elementId}' de la columna '${columnId}' en el tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) { // Verifica que el tronco exista y tenga la propiedad 'columnas'
            const column = trunk.columnas.find(c => c.id === columnId); // Busca la columna específica
            if (column && column.elementos) { // Verifica que la columna exista y tenga la propiedad 'elementos'
                const index = column.elementos.findIndex(e => e.id === elementId);
                if (index !== -1) {
                    column.elementos.splice(index, 1); // Elimina el elemento del array de la columna
                    console.log('Estructura actualizada (elemento de columna eliminado):', this.estructura);
                    // Opcional: Si el elemento eliminado era el seleccionado, limpiar selectedNode
                    if (this.selectedNode && this.selectedNode.id === elementId) {
                        this.selectedNode = null;
                    }
                } else {
                    console.error(`No se encontró el elemento con ID '${elementId}' en la columna '${columnId}' del tronco '${trunkId}'.`);
                }
            } else {
                console.error(`No se encontró la columna con ID '${columnId}' en el tronco '${trunkId}' o no tiene la propiedad 'elementos'.`);
            }
        } else {
            console.error(`No se puede eliminar elemento de la columna en el tronco '${trunkId}' o no tiene la propiedad 'columnas'.`);
        }
    }

    // --- NUEVO MÉTODO AÑADIDO ---
    // Asume que 'trunkId' es el id del tronco padre (como 'tabla')
    addColumn(trunkId: string): void {
        console.log(`Añadiendo nueva columna al tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) { // Verifica que el tronco exista y tenga la propiedad 'columnas'
            const newColumnId = `col_${Date.now()}`; // Genera un ID único simple
            const newColumnName = `Nueva Columna`; // Genera un nombre simple

            // Crea la nueva columna con parámetros iniciales y sin elementos
            const newColumn: NodoInterno = {
                id: newColumnId,
                nombre: newColumnName,
                parametros: { ancho: 100, alineacion: 'left' }, // Parámetros iniciales de ejemplo
                elementos: [] // Inicialmente sin elementos
            };

            trunk.columnas.push(newColumn);
            console.log('Estructura actualizada (añadida columna):', this.estructura);
            // Opcional: Expandir la sección 'columnas' del tronco padre para que se vea la nueva columna
            // this.expandedNodes.set(trunkId + '-columnas', true);
        } else {
            console.error(`No se puede añadir columna al tronco '${trunkId}' o no tiene la propiedad 'columnas'.`);
        }
    }

    // --- NUEVO MÉTODO AÑADIDO ---
    // Asume que 'trunkId' es el id del tronco padre (como 'tabla')
    // Asume que 'columnId' es el id de la columna específica a borrar
    deleteColumn(trunkId: string, columnId: string): void {
        console.log(`Eliminando columna con ID '${columnId}' del tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) { // Verifica que el tronco exista y tenga la propiedad 'columnas'
            const index = trunk.columnas.findIndex(c => c.id === columnId);
            if (index !== -1) {
                trunk.columnas.splice(index, 1); // Elimina la columna del array
                console.log('Estructura actualizada (columna eliminada):', this.estructura);
                // Opcional: Si la columna eliminada era la seleccionada (o un elemento dentro de ella), limpiar selectedNode
                if (this.selectedNode && (this.selectedNode.id === columnId || (this.selectedNode as NodoInterno).id.startsWith(`${columnId}-`))) {
                    this.selectedNode = null;
                }
            } else {
                console.error(`No se encontró la columna con ID '${columnId}' en el tronco '${trunkId}'.`);
            }
        } else {
            console.error(`No se puede eliminar columna del tronco '${trunkId}' o no tiene la propiedad 'columnas'.`);
        }
    }


}