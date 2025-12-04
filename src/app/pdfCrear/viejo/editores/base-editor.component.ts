// src/app/components/pdf-crear/editores/base-editor.component.ts
import { Directive, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { JsonNode } from '../models/arbol.utils';

/**
 * Clase base para todos los editores.
 * Gestiona:
 * - Recepción del nodo (@Input)
 * - Emisión de cambios (@Output save)
 * - Guardado automático al salir (blur, Enter)
 */
@Directive()
export abstract class BaseEditorComponent {
  @Input() node!: JsonNode;
  @Output() save = new EventEmitter<Partial<Record<string, any>>>();
  @Output() close = new EventEmitter<void>();

  /**
   * Retorna las propiedades que cambiaron (solo las modificadas).
   * Implementado por cada editor hijo.
   */
  abstract getChanges(): Partial<Record<string, any>>;

  /**
   * Guarda cambios y emite evento.
   * Llamado por: blur, Enter, botón, etc.
   */
  protected saveChanges() {
    const changes = this.getChanges();
    if (Object.keys(changes).length > 0) {
      this.save.emit(changes);
    }
  }

  @HostListener('window:blur')
  onBlur() {
    this.saveChanges();
  }

  onEnter(event: KeyboardEvent): void {
    if (event.key === 'Enter') this.saveChanges();
  }
}