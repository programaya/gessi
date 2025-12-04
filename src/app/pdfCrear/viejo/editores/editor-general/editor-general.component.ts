// src/app/components/pdf-crear/editores/editor-general/editor-general.component.ts
import { Component, OnInit } from '@angular/core';
import { BaseEditorComponent } from '../base-editor.component';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-editor-general',
  standalone: true,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './editor-general.component.html',
  styles: [`
    .editor-general { padding: 1rem; }
    .row { display: flex; gap: 0.5rem; }
    .col { flex: 1; }
  `]
})
export class EditorGeneralComponent extends BaseEditorComponent implements OnInit {
  localData = {
    nombre: '',
    tamanoPapel: 'A4' as 'A4' | 'A5' | 'A6' | 'Letter' | 'Legal',
    orientacion: 'normal' as 'normal' | 'apaisada',
    fuente: 'Helvetica',
    tamanoFuente: 12,
    color: '#000000',
    alturaEncabezado: 40,
    alturaPie: 20
  };

  ngOnInit() {
    const p = this.node.properties;
    Object.assign(this.localData, {
      nombre: p['nombre'] || 'Documento',
      tamanoPapel: p['tamanoPapel'] || 'A4',
      orientacion: p['orientacion'] || 'normal',
      fuente: p['fuente'] || 'Helvetica',
      tamanoFuente: p['tamanoFuente'] || 12,
      color: p['color'] || '#000000',
      alturaEncabezado: p['alturaEncabezado'] || 40,
      alturaPie: p['alturaPie'] || 20
    });
  }

  getChanges() {
    const changes: Partial<typeof this.localData> = {};
    const p = this.node.properties;
    if (this.localData.nombre !== p['nombre']) changes.nombre = this.localData.nombre;
    if (this.localData.tamanoPapel !== p['tamanoPapel']) changes.tamanoPapel = this.localData.tamanoPapel;
    if (this.localData.orientacion !== p['orientacion']) changes.orientacion = this.localData.orientacion;
    if (this.localData.fuente !== p['fuente']) changes.fuente = this.localData.fuente;
    if (this.localData.tamanoFuente !== p['tamanoFuente']) changes.tamanoFuente = this.localData.tamanoFuente;
    if (this.localData.color !== p['color']) changes.color = this.localData.color;
    if (this.localData.alturaEncabezado !== p['alturaEncabezado']) changes.alturaEncabezado = this.localData.alturaEncabezado;
    if (this.localData.alturaPie !== p['alturaPie']) changes.alturaPie = this.localData.alturaPie;
    return changes;
  }
}