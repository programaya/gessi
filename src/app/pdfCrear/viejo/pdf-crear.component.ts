import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { CustomizerSettingsService } from '../../perfil/customizer-settings/customizer-settings.service';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTreeModule } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// CDK
import { CdkTreeModule } from '@angular/cdk/tree';
//import { CdkDragDrop, CdkDropList, CdkDrag } from '@angular/cdk/drag-drop';
import { FlatTreeControl } from '@angular/cdk/tree';
import { MatTreeFlatDataSource, MatTreeFlattener } from '@angular/material/tree';

// Otros
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { NgScrollbarModule } from 'ngx-scrollbar';

// Modelos
import {
  EstructuraJSON,
  General,
  Elemento,
  ElementoTexto,
  ElementoNumero,
  ElementoLinea,
  ElementoRectangulo,
  ElementoImagen,
  Tabla,
  TipoElemento
} from '@serv/pdf-crear/models/json-estructura.model'

// Servicios
import { PdfGeneratorService } from '@serv/pdf-crear/pdf-editor.service';
// import { PdfGeneratorService } from ' '../servicios/pdf-editor.service';

import { arbolDefault, JsonNode, FlatNode, ARBOL_MENU } from './models/arbol.utils'

// Parametros
import { EditorGeneralComponent } from './editores/editor-general/editor-general.component';
import { DynamicMenuComponent } from './dinamic-menu/dinamic-menu.component';



@Component({
  selector: 'app-pdf-crear',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterModule,

    // Material
    MatCardModule,
    MatMenuModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatTabsModule,
    MatExpansionModule,
    MatTreeModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    CdkTreeModule, //CdkDropList, CdkDrag,
    FormsModule, NgScrollbarModule,

    // Parametros
    EditorGeneralComponent,
    DynamicMenuComponent
  ],
  templateUrl: './pdf-crear.component.html',
  styleUrl: './pdf-crear.component.scss'
})
export class PDFCrearComponent {

  documentData = arbolDefault;

  items = ARBOL_MENU

  // ✅ Señales del árbol
  // documentData = signal<JsonNode>({
  //   id: 'root',
  //   name: 'Documento',
  //   type: 'root',
  //   icon: 'description',
  //   properties: {},
  //   children: [
  //     {
  //       id: 'general',
  //       name: 'Configuración General',
  //       type: 'general',
  //       icon: 'settings',
  //       properties: {
  //         nombre: 'Documento sin título',
  //         tamanoPapel: 'A4' as const,
  //         orientacion: 'normal' as const,
  //         fuente: 'Helvetica',
  //         tamanoFuente: 12,
  //         color: '#000000',
  //         alturaEncabezado: 30,
  //         alturaPie: 20
  //       }
  //     },
  //     {
  //       id: 'elements',
  //       name: 'Elementos',
  //       type: 'elements',
  //       icon: 'widgets',
  //       properties: {},
  //       children: [
  //         { id: 'header', name: 'Encabezado', type: 'header', icon: 'border_top', properties: {}, children: [] },
  //         { id: 'body', name: 'Cuerpo', type: 'body', icon: 'format_align_justify', properties: {}, children: [] },
  //         { id: 'footer', name: 'Pie de página', type: 'footer', icon: 'border_bottom', properties: {}, children: [] }
  //       ]
  //     },
  //     {
  //       id: 'tabla',
  //       name: 'Tabla',
  //       type: 'tabla',
  //       icon: 'table_chart',
  //       properties: {
  //         x: 30,
  //         y: 80,
  //         ancho: 150,
  //         alto: 200,
  //         alturaFila: 20,
  //         alturaCabecera: 25,
  //         headerColor: '#e0e0e0',
  //         colorRelleno: '#f5f5f5'
  //       },
  //       children: [
  //         { id: 'col_1', name: 'Columna 1', type: 'columna', icon: 'table_rows', properties: { orden: 1, titulo: 'Col 1', x: 0, ancho: 75 }, children: [] },
  //         { id: 'col_2', name: 'Columna 2', type: 'columna', icon: 'table_rows', properties: { orden: 2, titulo: 'Col 2', x: 75, ancho: 75 }, children: [] }
  //       ]
  //     }
  //   ]
  // });

  selectedNode = signal<JsonNode | null>(null);
  panelData = computed(() => this.selectedNode()?.properties || null);
  panelType = computed(() => this.selectedNode()?.type || null);

  // ✅ Señales para vista previa
  pdfPreviewUrl = signal<SafeUrl | null>(null);
  pdfPreviewLoading = signal<boolean>(false);
  pdfPreviewError = signal<string | null>(null);
  modoDepuracion = signal(false);

  // ✅ Tree control
  private transformer = (node: JsonNode, level: number): FlatNode => ({
    expandable: !!node.children && node.children.length > 0,
    name: node.name,
    level,
    type: node.type,
    id: node.id,
    icon: node.icon,
    isEditableName: !['general', 'elements', 'tabla'].includes(node.type),
    isDraggable: !['general', 'elements'].includes(node.type),
    isDroppable: ['header', 'body', 'footer'].includes(node.type),
  });

  treeControl = new FlatTreeControl<FlatNode>(
    node => node.level,
    node => node.expandable
  );

  treeFlattener = new MatTreeFlattener(
    this.transformer,
    node => node.level,
    node => node.expandable,
    node => node.children
  );

  dataSource = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);

  // ✅ Zoom (escala mm → px para vista previa)
  scale = signal(3); // 3px = 1mm

  //  #pdfGenerador = inject(PdfGeneratorService);


  constructor(
    public themeService: CustomizerSettingsService,
    private sanitizer: DomSanitizer,
    //   private pdfGenerator: PdfGeneratorService
  ) {


    // getSubMenu(item: MenuItem): { tpl: TemplateRef<any>; menu: any } {
    //   const key = item.label + '-' + (item.children?.length || 0);
    //   if (!this.subMenus.has(key)) {
    //     // Creamos un "placeholder"; el `menu` se llenará en ngAfterViewInit si fuera necesario,
    //     // pero en la práctica, Angular lo resuelve por la referencia de template.
    //     this.subMenus.set(key, { tpl: this.menuTpl, menu: null });
    //   }
    //   return this.subMenus.get(key)!;
    // }


















    // Efecto: actualizar árbol
    effect(() => {
      const data = this.documentData();
      this.dataSource.data = [...(data.children || [])];
      this.expandDefaultNodes();
    });

    // Efecto: generar PDF en tiempo real
    // effect(() => {
    //   const data = this.documentData();
    //   const debug = this.modoDepuracion();
    //   //    this.#pdfGenerador.modoDepuracion = debug;
    //   this.generatePdfPreviewDebounced(data);
    // }, { allowSignalWrites: true });

    this.expandDefaultNodes();
  }

  onMenuSelect(item: any) {
    // manejador cuando se selecciona un ítem del menú
    console.log('Menú seleccionado:', item);
    // implementar la acción deseada (p. ej. addElement, seleccionar nodo, etc.)
  }


  // === Métodos del árbol ===
  expandDefaultNodes() {
    // ['header', 'body', 'footer', 'tabla'].forEach(id => {
    //   const node = this.treeControl.dataNodes.find(n => n.id === id);
    //   if (node) this.treeControl.expand(node);
    // });
  }

  hasChild = (_: number, node: FlatNode) => node.expandable;

  selectNode(node: JsonNode | null) {
    this.selectedNode.set(node);
  }

  getNodeById(id: string): JsonNode | null {
    const find = (node: JsonNode): JsonNode | null => {
      if (node.id === id) return node;
      return node.children?.reduce<JsonNode | null>((acc, child) => acc ?? find(child), null) ?? null;
    };

    return find(this.documentData());
  }

  editNodeName(id: string, newName: string) {
    if (!newName.trim()) return;
    this.documentData.update(data => this._updateName(data, id, newName.trim()));
  }

  private _updateName(node: JsonNode, id: string, newName: string): JsonNode {
    if (node.id === id) return { ...node, name: newName };
    if (node.children) {
      return { ...node, children: node.children.map(child => this._updateName(child, id, newName)) };
    }
    return node;
  }

  addElement(parentId: string, type: TipoElemento | 'tabla' | 'columna') {

    console.log("addElement", parentId, type)

    // const newNode: JsonNode = {
    //   id: `node_${Date.now()}`,
    //   name: `${this.getDefaultName(type)} ${this.countType(type) + 1}`,
    //   type,
    //   icon: this.getIconForType(type),
    //   properties: this.getDefaultProperties(type),
    //   children: type === 'tabla' ? [
    //     { id: `col_${Date.now()}_1`, name: 'Columna 1', type: 'columna', icon: 'table_rows', properties: { orden: 1, titulo: 'Col 1', x: 0, ancho: 75 }, children: [] },

    //   ] : undefined
    // };

    // console.log("agrega", newNode, parentId)
    // this.documentData.update(data => this._addNode(data, parentId, newNode));
    // this.selectNode(newNode);
  }

  private _addNode(node: JsonNode, parentId: string, newNode: JsonNode): JsonNode {
    if (node.id === parentId && node.children) {
      return { ...node, children: [...node.children, newNode] };
    }
    if (node.children) {
      return { ...node, children: node.children.map(child => this._addNode(child, parentId, newNode)) };
    }
    return node;
  }

  removeNode(id: string) {
    if (!confirm('¿Eliminar este elemento?')) return;
    this.documentData.update(data => this._removeNode(data, id));
    if (this.selectedNode()?.id === id) this.selectedNode.set(null);
  }

  private _removeNode(node: JsonNode, id: string): JsonNode {
    if (node.children) {
      const index = node.children.findIndex(n => n.id === id);
      if (index !== -1) {
        return { ...node, children: node.children.filter((_, i) => i !== index) };
      }
      return { ...node, children: node.children.map(child => this._removeNode(child, id)) };
    }
    return node;
  }

  // === Drag & Drop ===
  // drop(event: CdkDragDrop<JsonNode[]>) {
  //   const draggedId = event.item.data?.id;
  //   if (!draggedId) return;

  //   const targetId = event.container.id;
  //   const targetNode = this.getNodeById(targetId);

  //   if (targetNode?.type && ['header', 'body', 'footer'].includes(targetNode.type)) {
  //     this.documentData.update(data => this._moveNode(data, draggedId, targetId));
  //   }
  //  }

  // private _moveNode(JsonNode: any, nodeId: string, newParentId: string): JsonNode {
  //   let extracted: JsonNode | null = null;
  //   const extract = (node: JsonNode): JsonNode => {
  //     if (node.children) {
  //       const index = node.children.findIndex(n => n.id === nodeId);
  //       if (index !== -1) {
  //         extracted = node.children[index];
  //         return { ...node, children: node.children.filter((_, i) => i !== index) };
  //       }
  //       return { ...node, children: node.children.map(child => extract(child)) };
  //     }
  //     return node;
  //   };
  //   const withoutOld = extract(JsonNode);

  //   if (!extracted) return withoutOld;
  //   const insert = (node: JsonNode): JsonNode => {
  //     if (node.id === newParentId && node.children) {
  //       return { ...node, children: [...node.children, extracted!] };
  //     }
  //     if (node.children) {
  //       return { ...node, children: node.children.map(child => insert(child)) };
  //     }
  //     return node;
  //   };
  //   return insert(withoutOld);
  // }

  // === Transformación a EstructuraJSON ===
  // toFinalJson(): EstructuraJSON {
  //   const data = this.documentData();

  //   // General
  //   const generalNode = data.children?.find(n => n.type === 'general');
  //   const general: General = {
  //     nombre: generalNode?.properties['nombre'] || 'Documento',
  //     tamanoPapel: generalNode?.properties['tamanoPapel'] || 'A4',
  //     orientacion: generalNode?.properties['orientacion'] || 'normal',
  //     archivo: generalNode?.properties['archivo'],
  //     fuente: generalNode?.properties['fuente'] || 'Helvetica',
  //     tamanoFuente: generalNode?.properties['tamanoFuente'] || 12,
  //     color: generalNode?.properties['color'] || '#000000',
  //     alturaEncabezado: generalNode?.properties['alturaEncabezado'] || 30,
  //     alturaPie: generalNode?.properties['alturaPie'] || 20
  //   };

  //   // Elementos
  //   const elementos: Elemento[] = [];
  //   const extractElements = (node: JsonNode) => {
  //     if (['general', 'elements', 'tabla'].includes(node.type)) {
  //       node.children?.forEach(child => extractElements(child));
  //     } else if (node.type === 'columna') {
  //       // Saltamos columnas (se procesan en tabla)
  //     } else {
  //       const elem = this.nodeToElement(node);
  //       if (elem) elementos.push(elem);
  //     }
  //   };
  //   data.children?.forEach(child => extractElements(child));

  //   // Tabla
  //   const tablaNode = data.children?.find(n => n.type === 'tabla');
  //   const tabla: Tabla = tablaNode
  //     ? this.nodeToTabla(tablaNode)
  //     : this.getDefaultTabla();

  //   return { general, elementos, tabla };
  // }

  // private nodeToElement(node: JsonNode): Elemento | null {
  //   const p = node.properties;
  //   if (p['y'] == null) return null;

  //   const base = { id: node.id, tipo: node.type as TipoElemento, x: p['x'], y: p['y'] };

  //   switch (node.type) {
  //     case 'texto':
  //       return {
  //         ...base,
  //         tipo: 'texto',
  //         dato: p['dato'] || '',
  //         fuente: p['fuente'] || 'Helvetica',
  //         tamanoFuente: p['tamanoFuente'] || 12,
  //         color: p['color'] || '#000000'
  //       } as ElementoTexto;

  //     case 'numero':
  //       return {
  //         ...base,
  //         tipo: 'numero',
  //         dato: p['dato'].dato || '0',
  //         fuente: p['fuente'] || 'Helvetica',
  //         tamanoFuente: p['tamanoFuente'] || 12,
  //         color: p['color'] || '#000000',
  //         margenDerecho: p['margenDerecho'] || 5,
  //         decimales: p['decimales'] || 2
  //       } as ElementoNumero;

  //     case 'linea':
  //       return {
  //         ...base,
  //         tipo: 'linea',
  //         x1: p['x1'] || p['x'] || 0,
  //         y1: p['y1'] || p['y'] || 0,
  //         x2: p['x2'] || p['x'] + 50,
  //         y2: p['y2'] || p['y'] || 0,
  //         grosor: p['grosor'] || 1,
  //         color: p['color'] || '#000000'
  //       } as ElementoLinea;

  //     case 'rectangulo':
  //       return {
  //         ...base,
  //         tipo: 'rectangulo',
  //         x: p['x'] || 0,
  //         y: p['y'] || 0,
  //         ancho: p['ancho'],
  //         alto: p['alto'],
  //         bordeGrosor: p['bordeGrosor'],
  //         bordeColor: p['bordeColor'],
  //         colorRelleno: p['colorRelleno'],
  //         opacidadRelleno: p['opacidadRelleno'],
  //         opacidadBorde: p['opacidadBorde']
  //       } as ElementoRectangulo;

  //     case 'imagen':
  //       return {
  //         ...base,
  //         tipo: 'imagen',
  //         ruta: p['ruta'] || '',
  //         x: p['x'] || 0,
  //         y: p['y'] || 0,
  //         ancho: p['ancho'] || 100,
  //         alto: p['alto'] || 50
  //       } as ElementoImagen;
  //     default:
  //       return null;
  //   }
  // }

  // private nodeToTabla(node: JsonNode): Tabla {
  //   const p = node.properties;
  //   const columnas = node.children?.map((col, i) => {
  //     const cp = col.properties;
  //     return {
  //       orden: cp['orden'] || i + 1,
  //       titulo: cp['titulo'] || `Col ${i + 1}`,
  //       x: cp['x'] || 0,
  //       ancho: cp['ancho'] || 50,
  //       fuente: cp['fuente'],
  //       tamanoFuente: cp['tamanoFuente'],
  //       color: cp['color'],
  //       fondoColumna: cp['fondoColumna'],
  //       elemento: [],
  //       multiline: cp['multiline'] || false

  //     };
  //   }) || [];

  //   return {
  //     x: p['x'] || 30,
  //     y: p['y'] || 80,
  //     ancho: p['ancho'] || 150,
  //     alto: p['alto'] || 200,
  //     alturaFila: p['alturaFila'] || 20,
  //     alturaCabecera: p['alturaCabecera'] || 25,
  //     headerColor: p['headerColor'],
  //     bordeGrosor: p['bordeGrosor'],
  //     bordeColor: p['bordeColor'],
  //     colorRelleno: p['colorRelleno'],
  //     cellPadding: p['cellPadding'],
  //     maxRowsPerPage: p['maxRowsPerPage'] || 20,
  //     columnas
  //   };
  // }

  // private getDefaultTabla(): Tabla {
  //   return {
  //     x: 30, y: 80, ancho: 150, alto: 200, alturaFila: 20, alturaCabecera: 25,
  //     columnas: [
  //       { orden: 1, titulo: 'Columna 1', x: 0, ancho: 75, elemento: [] },
  //       { orden: 2, titulo: 'Columna 2', x: 75, ancho: 75, elemento: [] }
  //     ]
  //   };
  // }

  // === Generación de PDF ===
  // private generatePdfPreviewDebounced = this.debounce((JsonNode) => {
  //   this.generatePdfPreview(JsonNode);
  // }, 800);

  // private debounce<T extends (...args: any[]) => any>(func: T, wait: number): T {
  //   let timeout: ReturnType<typeof setTimeout>;
  //   return ((...args: Parameters<T>) => {
  //     clearTimeout(timeout);
  //     timeout = setTimeout(() => func(...args), wait);
  //   }) as T;
  // }

  // private async generatePdfPreview(JsonNode: any): Promise<void> {
  //   this.pdfPreviewLoading.set(true);
  //   this.pdfPreviewError.set(null);

  //   // try {
  //   //   const finalJson = this.toFinalJson();
  //   //   const blob = await this.#pdfGenerador.getPreviewBlob(finalJson);
  //   //   const url = URL.createObjectURL(blob);
  //   //   this.pdfPreviewUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
  //   //   setTimeout(() => URL.revokeObjectURL(url), 30_000);
  //   // } catch (err) {
  //   //   const msg = err instanceof Error ? err.message : 'Error al generar PDF';
  //   //   this.pdfPreviewError.set(`❌ ${msg}`);
  //   //   console.error('[PDF Error]', err);
  //   // } finally {
  //   //   this.pdfPreviewLoading.set(false);
  //   // }
  // }

  // // === Guardar y descargar ===
  // guardarDiseno() {
  //   const json = this.toFinalJson();
  //   const dataStr = JSON.stringify(json, null, 2);
  //   const dataUri = 'application/json;charset=utf-8,' + encodeURIComponent(dataStr);
  //   const nombre = (json.general.nombre || 'diseno').replace(/[^a-z0-9]/gi, '_').toLowerCase();

  //   const link = document.createElement('a');
  //   link.href = dataUri;
  //   link.download = `${nombre}.json`;
  //   link.click();
  // }

  // async descargarPdf() {
  //   // try {
  //   //   const finalJson = this.toFinalJson();
  //   //   const pdfBytes = await this.#pdfGenerador.generar(finalJson, this.modoDepuracion());
  //   //   const blob = new Blob([pdfBytes], { type: 'application/pdf' });

  //   //   const url = URL.createObjectURL(blob);
  //   //   const a = document.createElement('a');
  //   //   a.href = url;
  //   //   a.download = `${finalJson.general.nombre || 'documento'}.pdf`;
  //   //   document.body.appendChild(a);
  //   //   a.click();
  //   //   document.body.removeChild(a);
  //   //   URL.revokeObjectURL(url);
  //   // } catch (err) {
  //   //   alert(`Error: ${err instanceof Error ? err.message : 'desconocido'}`);
  //   // }
  // }

  // // === Panel de edición ===
  // onPanelChange(changes: Partial<Record<string, any>>) {
  //   const node = this.selectedNode();
  //   if (node) {
  //     this.documentData.update(data => this._updateProperties(data, node.id, changes));
  //   }
  // }

  // private _updateProperties(node: JsonNode, id: string, changes: Partial<Record<string, any>>): JsonNode {
  //   if (node.id === id) {
  //     return { ...node, properties: { ...node.properties, ...changes } };
  //   }
  //   if (node.children) {
  //     return { ...node, children: node.children.map(child => this._updateProperties(child, id, changes)) };
  //   }
  //   return node;
  // }

  // === Helpers ===
  // private getDefaultName(type: string): string {
  //   return ({ texto: 'Texto', numero: 'Número', linea: 'Línea', rectangulo: 'Rectángulo', imagen: 'Imagen', tabla: 'Tabla', columna: 'Columna' }[type] ?? type);
  // }

  // private getIconForType(type: string): string {
  //   return ({ texto: 'text_fields', numero: 'exposure_plus_1', linea: 'remove', rectangulo: 'crop_16_9', imagen: 'image', tabla: 'table_chart', columna: 'table_rows', header: 'border_top', body: 'format_align_justify', footer: 'border_bottom', general: 'settings' }[type] ?? 'help');
  // }

  // private getDefaultProperties(type: string): Record<string, any> {
  //   switch (type) {
  //     case 'texto': return { x: 50, y: 50, dato: 'Texto de ejemplo', fuente: 'Helvetica', tamanoFuente: 12, color: '#000000' };
  //     case 'numero': return { x: 100, y: 100, dato: '123.45', fuente: 'Helvetica', tamanoFuente: 12, color: '#000000', margenDerecho: 150, decimales: 2 };
  //     case 'linea': return { x1: 50, y1: 150, x2: 150, y2: 150, grosor: 1, color: '#000000' };
  //     case 'rectangulo': return { x: 50, y: 200, ancho: 100, alto: 50, bordeGrosor: 1, bordeColor: '#000000' };
  //     case 'imagen': return { x: 50, y: 300, ruta: '', ancho: 100, alto: 50 };
  //     case 'tabla': return { x: 30, y: 80, ancho: 150, alto: 200, alturaFila: 20, alturaCabecera: 25, headerColor: '#e0e0e0' };
  //     case 'columna': return { orden: 1, titulo: 'Nueva columna', x: 0, ancho: 50 };
  //     default: return {};
  //   }
  // }

  // private countType(type: string): number {
  //   const count = (node: JsonNode): number => {
  //     let c = node.type === type ? 1 : 0;
  //     if (node.children) c += node.children.reduce((sum, n) => sum + count(n), 0);
  //     return c;
  //   };
  //   return count(this.documentData());
  // }
}