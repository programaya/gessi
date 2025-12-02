// arbol-estructura/arbol-estructura.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomizerSettingsService } from '../../../perfil/customizer-settings/customizer-settings.service'
import { RouterLink } from '@angular/router';


// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTabsModule } from '@angular/material/tabs';


//import { ParametersComponent } from '../parameters/parameters.component'; // Asegúrate de la ruta correcta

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

@Component({
    selector: 'app-arbol-estructura',
    standalone: true,
    imports: [
        RouterLink,
        CommonModule,

        // Material
        MatCardModule,
        MatMenuModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatTabsModule,
        MatIconModule,

        //ParametersComponent // Añadido
    ],
    templateUrl: './arbol-estructura.component.html',
    styleUrl: './arbol-estructura.component.scss'
})

export class ArbolEstructuraComponent implements OnInit {

    estructura = estructuraConfiguracion;
    expandedNodes: Map<string, boolean> = new Map<string, boolean>();
    selectedNode: NodoArbol | null = null;

    constructor(
        public themeService: CustomizerSettingsService // Si se necesita en el árbol
    ) { }

    ngOnInit(): void {
        // Opcional: Expandir los troncos principales por defecto
        Object.keys(this.estructura).forEach(key => {
            this.expandedNodes.set(key, true);
        });
    }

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

    generateNodeId(node: NodoInterno, parentId: string): string {
        return `${parentId}-${node.id}`;
    }

    onNodeClick(node: NodoArbol): void {
        console.log('Clicked on node:', node.nombre, 'ID:', node.id);
        this.selectedNode = node;
    }

    nodeHasParameters(node: NodoArbol): boolean {
        return node.parametros && Object.keys(node.parametros).length > 0;
    }

    addElement(trunkId: string, type: string): void {
        console.log(`Añadiendo nuevo elemento de tipo '${type}' al tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.elementos) {
            const newElementId = `${type}_${Date.now()}`;
            const newElementName = `Nuevo ${type.charAt(0).toUpperCase() + type.slice(1)}`;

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
                    initialParams = {};
            }

            const newElement: NodoInterno = {
                id: newElementId,
                nombre: newElementName,
                tipo: type,
                parametros: initialParams
            };

            trunk.elementos.push(newElement);
            console.log('Estructura actualizada (añadido elemento):', this.estructura);
        } else {
            console.error(`No se puede añadir elemento al tronco '${trunkId}' o no tiene la propiedad 'elementos'.`);
        }
    }

    addElementToColumn(trunkId: string, columnId: string, type: string): void {
        console.log(`Añadiendo nuevo elemento de tipo '${type}' a la columna '${columnId}' del tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) {
            const column = trunk.columnas.find(c => c.id === columnId);
            if (column) {
                const newElementId = `${type}_${Date.now()}`;
                const newElementName = `Nuevo ${type.charAt(0).toUpperCase() + type.slice(1)}`;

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
                        initialParams = {};
                }

                const newElement: NodoInterno = {
                    id: newElementId,
                    nombre: newElementName,
                    tipo: type,
                    parametros: initialParams
                };

                if (!column.elementos) {
                    column.elementos = [];
                }

                column.elementos.push(newElement);
                console.log('Estructura actualizada (añadido elemento a columna):', this.estructura);
            } else {
                console.error(`No se encontró la columna con ID '${columnId}' en el tronco '${trunkId}'.`);
            }
        } else {
            console.error(`No se puede añadir elemento a la columna en el tronco '${trunkId}' o no tiene la propiedad 'columnas'.`);
        }
    }

    deleteElement(trunkId: string, elementId: string): void {
        console.log(`Eliminando elemento con ID '${elementId}' del tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.elementos) {
            const index = trunk.elementos.findIndex(e => e.id === elementId);
            if (index !== -1) {
                trunk.elementos.splice(index, 1);
                console.log('Estructura actualizada (elemento eliminado):', this.estructura);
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

    deleteElementFromColumn(trunkId: string, columnId: string, elementId: string): void {
        console.log(`Eliminando elemento con ID '${elementId}' de la columna '${columnId}' en el tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) {
            const column = trunk.columnas.find(c => c.id === columnId);
            if (column && column.elementos) {
                const index = column.elementos.findIndex(e => e.id === elementId);
                if (index !== -1) {
                    column.elementos.splice(index, 1);
                    console.log('Estructura actualizada (elemento de columna eliminado):', this.estructura);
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

    addColumn(trunkId: string): void {
        console.log(`Añadiendo nueva columna al tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) {
            const newColumnId = `col_${Date.now()}`;
            const newColumnName = `Nueva Columna`;

            const newColumn: NodoInterno = {
                id: newColumnId,
                nombre: newColumnName,
                parametros: { ancho: 100, alineacion: 'left' },
                elementos: []
            };

            trunk.columnas.push(newColumn);
            console.log('Estructura actualizada (añadida columna):', this.estructura);
        } else {
            console.error(`No se puede añadir columna al tronco '${trunkId}' o no tiene la propiedad 'columnas'.`);
        }
    }

    deleteColumn(trunkId: string, columnId: string): void {
        console.log(`Eliminando columna con ID '${columnId}' del tronco '${trunkId}'`);
        const trunk = this.estructura[trunkId as keyof typeof this.estructura];
        if (trunk && trunk.columnas) {
            const index = trunk.columnas.findIndex(c => c.id === columnId);
            if (index !== -1) {
                trunk.columnas.splice(index, 1);
                console.log('Estructura actualizada (columna eliminada):', this.estructura);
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

    onParametersChanged(formData: any): void {
        console.log('Datos del formulario de parámetros cambiaron en ParametersComponent:', formData);
        if (this.selectedNode) {
            Object.keys(formData).forEach(key => {
                if (this.selectedNode!.parametros.hasOwnProperty(key)) {
                    this.selectedNode!.parametros[key] = formData[key];
                }
            });
            console.log('Objeto de parámetros actualizado:', this.selectedNode.parametros);
        }
    }
}