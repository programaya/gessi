import { Component, OnInit } from '@angular/core';
import { BaseEditorComponent } from '../base-editor.component';
import { FormsModule } from '@angular/forms';

// ✅ Importa los módulos de Material que uses en el template
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';


@Component({
  selector: 'app-editor-texto',
  standalone: true,
  imports: [
        FormsModule,

        // Material
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule
    ],
  templateUrl: './editor-texto.component.html',
  styles: [`
    .editor-texto { padding: 1rem; }
  `]
})
export class EditorTextoComponent extends BaseEditorComponent implements OnInit {
  localData: any = {};

  ngOnInit() {
    this.localData = { ...this.node.properties };
  }

  getChanges(): Partial<Record<string, any>> {
    return {
      dato: this.localData.dato,
      x: this.localData.x,
      y: this.localData.y,
      fuente: this.localData.fuente,
      tamanoFuente: this.localData.tamanoFuente,
      color: this.localData.color
    };
  }
}
