// pdf-crear.component.ts
import { Component, signal } from '@angular/core';
import { MatTreeModule } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { arbolSignal, JsonNode } from './models/arbol.utils';

@Component({
    selector: 'app-pdf-crear',
    standalone: true,
    imports: [MatTreeModule, MatIconModule],
    template: `
    <h2>Editor PDF (MVP)</h2>

    <!-- Árbol simple -->
    <mat-tree [dataSource]="dataSource" [treeControl]="treeControl">
      <mat-tree-node *matTreeNodeDef="let node" matTreeNodeToggle
        (click)="selectNode(node)">
        <mat-icon>{{ getIcon(node.type) }}</mat-icon>
        {{ node.name }}
        @if (node.type !== 'general' && node.type !== 'tabla') {
          <button (click)="removeNode(node.id); $event.stopPropagation()">🗑️</button>
        }
      </mat-tree-node>

      <mat-nested-tree-node *matTreeNodeDef="let node; when: hasChild">
        <div (click)="selectNode(node)">
          <button mat-icon-button matTreeNodeToggle>
            <mat-icon>{{ treeControl.isExpanded(node) ? 'expand_more' : 'chevron_right' }}</mat-icon>
          </button>
          <mat-icon>{{ getIcon(node.type) }}</mat-icon>
          {{ node.name }}
        </div>
        <div [class.d-none]="!treeControl.isExpanded(node)">
          <ng-container matTreeNodeOutlet></ng-container>
        </div>
      </mat-nested-tree-node>
    </mat-tree>

    <!-- Panel de edición simple -->
    @if (selectedNode(); as node) {
      <div class="mt-3 p-3 border">
        <h4>{{ node.name }} ({{ node.type }})</h4>
        <div *ngFor="let key of Object.keys(node.properties)">
          <label>{{ key }}:</label>
          <input
            [(ngModel)]="node.properties[key]"
            (blur)="saveChanges(node)">
        </div>
        <button (click)="addElement(node.id, 'texto')">+ Texto</button>
      </div>
    }
  `,
    styles: [`
    .d-none { display: none; }
    mat-tree { width: 300px; }
  `]
})
export class PDFCrearComponent {
    arbol = arbolSignal;
    selectedNode = signal<JsonNode | null>(null);

    // Tree setup
    treeControl = new (class {
        expand(node: any) { /* placeholder */ }
        isExpanded(node: any) { return true; }
        dataNodes = [];
    })();
    dataSource = this.arbol();

    hasChild = (_: number, node: JsonNode) => !!node.children?.length;

    selectNode(node: JsonNode) {
        this.selectedNode.set(node);
    }

    // Acciones básicas
    addElement(parentId: string, type: string) {
        const newNode: JsonNode = {
            id: `n_${Date.now()}`,
            name: `${type} ${this.countType(type) + 1}`,
            type,
            properties: { x: 50, y: 50, dato: 'Ejemplo' },
            children: undefined
        };
        this.arbol.update(data => this._addNode(data, parentId, newNode));
    }

    removeNode(id: string) {
        this.arbol.update(data => this._removeNode(data, id));
    }

    saveChanges(node: JsonNode) {
        // Ya está sincronizado por referencia (señales + mutación controlada)
        console.log('✅ Cambios guardados:', node);
    }

    // Helpers internos (sin efectos, sin reduce)
    private _addNode(node: JsonNode, parentId: string, newNode: JsonNode): JsonNode {
        if (node.id === parentId && node.children) {
            return { ...node, children: [...node.children, newNode] };
        }
        if (node.children) {
            return {
                ...node,
                children: node.children.map(child => this._addNode(child, parentId, newNode))
            };
        }
        return node;
    }

    private _removeNode(node: JsonNode, id: string): JsonNode {
        if (node.children) {
            return {
                ...node,
                children: node.children.filter(child => {
                    if (child.id === id) return false;
                    return true;
                }).map(child => this._removeNode(child, id))
            };
        }
        return node;
    }

    private countType(type: string): number {
        let count = 0;
        const traverse = (n: JsonNode) => {
            if (n.type === type) count++;
            n.children?.forEach(traverse);
        };
        traverse(this.arbol());
        return count;
    }

    getIcon(type: string): string {
        return ({ general: 'settings', tabla: 'table_chart', texto: 'text_fields' }[type] || 'help');
    }
}