// arbol-estructura/arbol-estructura.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTabsModule } from '@angular/material/tabs';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CustomizerSettingsService } from '../../perfil/customizer-settings/customizer-settings.service';

import { StandardFonts } from 'pdf-lib';
import {
  TipoTronco,
  TroncoGeneral,
  TroncoTabla,
  NodoArbol,
  RamaColumna,
  RamaElemento,
  ElementoTexto,
  ElementoNumero,
  ElementoImagen,
  ElementoLinea,
  ElementoRectangulo,
  TipoElemento,
} from '@base/src/app/common/service/pdf-crear/models/json-estructura.model';

import { EditarNodoService } from '../service/editar-nodo.service';

// Importar los nuevos componentes de parámetros
import { ParametrosGeneralesComponent } from '../general/parametros-generales.component'
import { ParametrosTablaComponent } from '../tabla/parametros-tabla.component'
import { ParametrosLineaComponent } from '../linea/parametros-linea.component';
import { ParametrosRectanguloComponent } from '../rectangulo/parametros-rectangulo.component';
import { ParametrosImagenComponent } from '../imagen/parametros-imagen.component';
import { ParametrosNumeroComponent } from '../numero/parametros-numero.component';
import { ParametrosTextoComponent } from '../texto/parametros-texto.component';
import { ParametrosColumnaComponent } from '../columna/parametros-columna.component';

@Component({
  selector: 'app-arbol-estructura',
  standalone: true,
  imports: [
    RouterLink,
    MatCardModule,
    MatMenuModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule,
    MatIconModule,
    CommonModule,

    ParametrosGeneralesComponent,
    ParametrosTablaComponent,
    ParametrosColumnaComponent,
    ParametrosLineaComponent,
    ParametrosRectanguloComponent,
    ParametrosImagenComponent,
    ParametrosNumeroComponent,
    ParametrosTextoComponent
  ],
  templateUrl: './arbol-estructura.component.html',
  styleUrl: './arbol-estructura.component.scss'
})
export class ArbolEstructuraComponent implements OnInit {

  // estructura = estructuraConfiguracion; // Ya no es necesario mantener una copia local si el servicio maneja la estructura
  expandedNodes: Map<string, boolean> = new Map<string, boolean>();
  selectedNode: NodoArbol | null = null;
  // Nueva variable para indicar qué editor mostrar
  editorActivo: 'general' | 'tabla' | 'columna' | 'elemento' | null = null;
  datosEditor: any = null; // Datos para el editor activo

  #nodoService = inject(EditarNodoService);

  constructor(
    public themeService: CustomizerSettingsService
  ) { }

  ngOnInit(): void {
    // Opcional: Expandir los troncos principales por defecto
    // Usar la estructura del servicio para inicializar
    const estructuraActual = this.#nodoService.getEstructura();
    Object.keys(estructuraActual).forEach(key => {
      this.expandedNodes.set(key, true);
    });
  }

  // --- NUEVA FUNCIÓN: Obtener troncos como array desde el servicio ---
  getTroncos(): (TroncoGeneral | TroncoTabla)[] {
    const estructuraActual = this.#nodoService.getEstructura();
    return Object.values(estructuraActual);
  }

  // --- FUNCIONES DE AYUDA PARA VERIFICAR TIPO (type guards) ---
  isTroncoGeneral(trunk: TroncoGeneral | TroncoTabla): trunk is TroncoGeneral {
    return trunk.tipo === 'general';
  }

  isTroncoTabla(trunk: TroncoGeneral | TroncoTabla): trunk is TroncoTabla {
    return trunk.tipo === 'tabla';
  }

  // Función para verificar si un nodo es una RamaColumna
  isRamaColumna(node: NodoArbol): node is RamaColumna {
    return (node as RamaColumna).titulo !== undefined;
  }

  // Función para verificar si un nodo es un tronco general
  isTroncoGeneralNode(node: NodoArbol): node is TroncoGeneral {
    return this.isTroncoGeneral(node as TroncoGeneral | TroncoTabla);
  }

  // Función para verificar si un nodo es un tronco tabla
  isTroncoTablaNode(node: NodoArbol): node is TroncoTabla {
    return this.isTroncoTabla(node as TroncoGeneral | TroncoTabla);
  }

  // Función para verificar si un nodo es un elemento
  isRamaElemento(node: NodoArbol): node is RamaElemento {
    const tipo = (node as RamaElemento).tipo;
    return ['texto', 'numero', 'linea', 'rectangulo', 'imagen'].includes(tipo);
  }

  toggleNode(nodeId: string): void {
    const currentState = this.expandedNodes.get(nodeId) || false;
    this.expandedNodes.set(nodeId, !currentState);

    // Aquí es donde se decide qué hacer al hacer clic en un nodo
    // En lugar de solo loggear, vamos a abrir el editor correspondiente
    this.onNodeClick(nodeId); // Llama a la nueva función con el ID
  }

  isNodeExpanded(nodeId: string): boolean {
    return this.expandedNodes.get(nodeId) === true;
  }

  generateNodeId(node: RamaColumna, parentId: string): string {
    // Asegúrate de que `node.id` exista, si no, puedes generar uno basado en nombre o usar un UUID
    return node.id || `${parentId}-${node.nombre}`;
  }

  // --- FUNCIÓN ACTUALIZADA: onNodeClick recibe ID y busca el nodo ---
  onNodeClick(nodeId: string): void {
    const nodo = this.#nodoService.obtenerNodoPorId(nodeId);
    if (!nodo) {
      console.error(`Nodo con ID ${nodeId} no encontrado.`);
      return;
    }

    this.selectedNode = nodo;

    // Determinar el tipo de nodo y activar el editor correspondiente
    let tipoEditor: 'general' | 'tabla' | 'columna' | 'elemento' | null = null;

    if (this.isTroncoGeneralNode(nodo)) {
      tipoEditor = 'general';
    } else if (this.isTroncoTablaNode(nodo)) {
      tipoEditor = 'tabla';
    } else if (this.isRamaColumna(nodo)) {
      tipoEditor = 'columna';
    } else if (this.isRamaElemento(nodo)) {
      tipoEditor = 'elemento';
    } else {
      console.warn(`Tipo de nodo no reconocido para el editor:`, nodo);
      return; // Si no es un tipo conocido, no abrimos editor
    }

    this.editorActivo = tipoEditor;
    this.datosEditor = nodo; // Pasamos los datos del nodo al editor
    console.log(`Editor activado para tipo: ${tipoEditor}, Datos:`, this.datosEditor);
  }

  nodeHasParameters(node: NodoArbol): boolean {
    const keys = Object.keys(node);
    const identificationProps = ['id', 'nombre', 'tipo', 'titulo', 'orden'];
    const paramKeys = keys.filter(key => !identificationProps.includes(key));
    return paramKeys.length > 0;
  }

  // Nuevo método para manejar cambios en los parámetros generales (y futuros editores)
  onParametrosChanged(parametrosActualizados: any): void {
    if (this.selectedNode && this.selectedNode.id) {
      // Actualizar el nodo en la estructura a través del servicio
      this.#nodoService.actualizarNodo(this.selectedNode.id, parametrosActualizados);
      // Actualizar la referencia local del nodo seleccionado
      this.selectedNode = { ...this.selectedNode, ...parametrosActualizados };
      console.log('Nodo actualizado en el servicio y en el componente:', this.selectedNode);
    }
  }

  // --- MÉTODOS ACTUALIZADOS: Ahora usan el servicio y type guards ---
  addElement(trunkId: string, type: TipoElemento): void {
    console.log(`Añadiendo nuevo elemento de tipo '${type}' al tronco '${trunkId}'`);
    // Obtener el tronco para verificar su tipo
    const trunk = this.#nodoService.obtenerNodoPorId(trunkId) as TroncoGeneral | TroncoTabla | undefined;
    if (!trunk) {
      console.error(`Tronco con ID ${trunkId} no encontrado.`);
      return;
    }
    // Verificar que es un TroncoGeneral antes de proceder
    if (!this.isTroncoGeneral(trunk)) {
      console.error(`No se puede añadir un elemento al tronco '${trunkId}' porque no es del tipo 'general'.`);
      return;
    }
    // Ahora TypeScript sabe que 'trunk' es TroncoGeneral y tiene la propiedad 'elementos'
    // Usar el servicio para crear el nodo
    const nuevoId = this.#nodoService.crearNodo(trunkId, type);
    if (nuevoId) {
      this.expandedNodes.set(trunkId, true);
      this.onNodeClick(nuevoId);
    }
  }

  addElementToColumn(trunkId: string, columnId: string, type: TipoElemento): void {
    console.log(`1. Añadiendo nuevo elemento de tipo '${type}' a la columna '${columnId}' del tronco '${trunkId}'`);
    // Usar el servicio para crear el nodo dentro de la columna
    const nuevoId = this.#nodoService.crearNodo(columnId, type);

    console.log('2. Nuevo ID generado:', nuevoId);

    if (nuevoId) {
      // Opcional: Expandir la columna para ver el nuevo elemento
      this.expandedNodes.set(columnId, true);
      // Opcional: Seleccionar y abrir el editor para el nuevo nodo
      this.onNodeClick(nuevoId);
    }
  }

  deleteElement(trunkId: string, elementId: string): void {
    console.log(`Eliminando elemento con ID '${elementId}'`);
    // Obtener el tronco para verificar su tipo
    // Ahora el servicio puede manejar la eliminación
    this.#nodoService.eliminarNodo(elementId);
    const trunk = this.#nodoService.obtenerNodoPorId(trunkId) as TroncoGeneral | TroncoTabla | undefined;
    if (!trunk) {
      console.error(`Tronco con ID ${trunkId} no encontrado.`);
      return;
    }
    // Verificar que es un TroncoGeneral antes de proceder
    if (!this.isTroncoGeneral(trunk)) {
      console.error(`No se puede eliminar un elemento del tronco '${trunkId}' porque no es del tipo 'general'.`);
      return;
    }
    // Ahora el servicio puede manejar la eliminación
    this.#nodoService.eliminarNodo(elementId);
    // Si el nodo eliminado era el seleccionado, limpiar la selección
    if (this.selectedNode && this.selectedNode.id === elementId) {
      this.selectedNode = null;
      this.editorActivo = null;
      this.datosEditor = null;
    }
  }

  deleteElementFromColumn(trunkId: string, columnId: string, elementId: string): void {
    console.log(`Eliminando elemento con ID '${elementId}' de la columna '${columnId}'`);
    // El servicio maneja internamente la verificación de que elementId apunta a un elemento válido dentro de la columna
    this.#nodoService.eliminarNodo(elementId);
    // Si el nodo eliminado era el seleccionado, limpiar la selección
    if (this.selectedNode && this.selectedNode.id === elementId) {
      this.selectedNode = null;
      this.editorActivo = null;
      this.datosEditor = null;
    }
  }

  addColumn(trunkId: string): void {
    console.log(`Añadiendo nueva columna al tronco '${trunkId}'`);
    // Obtener el tronco para verificar su tipo
    const trunk = this.#nodoService.obtenerNodoPorId(trunkId) as TroncoGeneral | TroncoTabla | undefined;
    if (!trunk) {
      console.error(`Tronco con ID ${trunkId} no encontrado.`);
      return;
    }
    // Verificar que es un TroncoTabla antes de proceder
    if (!this.isTroncoTabla(trunk)) {
      console.error(`No se puede añadir una columna al tronco '${trunkId}' porque no es del tipo 'tabla'.`);
      return;
    }
    // Ahora el servicio puede manejar la creación de la columna
    const nuevoId = this.#nodoService.crearNodo(trunkId);
    if (nuevoId) {
      this.expandedNodes.set(trunkId, true);
      this.onNodeClick(nuevoId);
    }
  }

  deleteColumn(trunkId: string, columnId: string): void {
    console.log(`Eliminando columna con ID '${columnId}' del tronco '${trunkId}'`);
    // Obtener el tronco para verificar su tipo
    const trunk = this.#nodoService.obtenerNodoPorId(trunkId) as TroncoGeneral | TroncoTabla | undefined;
    if (!trunk) {
      console.error(`Tronco con ID ${trunkId} no encontrado.`);
      return;
    }
    // Verificar que es un TroncoTabla antes de proceder
    if (!this.isTroncoTabla(trunk)) {
      console.error(`No se puede eliminar una columna del tronco '${trunkId}' porque no es del tipo 'tabla'.`);
      return;
    }
    // Ahora el servicio puede manejar la eliminación
    this.#nodoService.eliminarNodo(columnId);
    // Si la columna eliminada era la seleccionada, limpiar la selección
    if (this.selectedNode && this.selectedNode.id === columnId) {
      this.selectedNode = null;
      this.editorActivo = null;
      this.datosEditor = null;
    }
  }

}