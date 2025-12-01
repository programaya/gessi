import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-dynamic-menu',
    templateUrl: './dinamic-menu.component.html',
    styleUrls: ['./dinamic-menu.component.css']
})
export class DynamicMenuComponent {
    @Input() items: any[] = [];
    @Output() select = new EventEmitter<any>();

    onSelect(item: any, event?: Event) {
        if (event) { event.stopPropagation(); }
        if (!item.children || item.children.length === 0) {
            this.select.emit(item);
        }
        // si quieres que los items con hijos también emitan, descomenta:
        // this.select.emit(item);
    }
}