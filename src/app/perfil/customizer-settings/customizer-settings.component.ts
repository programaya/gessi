import { Component } from '@angular/core';
import { CustomizerSettingsService } from './customizer-settings.service';
import { NgClass, NgForOf } from '@angular/common';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { ReactiveFormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';

interface Tema {
    tema: string;
    nombre: string;
}

@Component({
    selector: 'app-customizer-settings',
    imports: [
        MatRadioModule,
        ReactiveFormsModule,
        MatSelectModule,
        MatFormFieldModule,
        NgClass,
        MatDividerModule, 
        MatIconModule, 
        MatButtonModule, 
        NgScrollbarModule,
        NgForOf,
        ScrollingModule],
    templateUrl: './customizer-settings.component.html',
    styleUrl: './customizer-settings.component.scss'
})
export class CustomizerSettingsComponent {

    // isToggled
    isToggled = false;

    //Tema
    tema: Tema[] = [
        { tema: 'theme-default', nombre: 'Azul' },
        { tema: 'theme-eco', nombre: 'Verde' },
        { tema: 'theme-purple', nombre: 'Morado' },
        { tema: 'theme-red', nombre: 'Rojo' }
    ]
    
    constructor(
        public themeService: CustomizerSettingsService
    ) {
        this.themeService.isToggled$.subscribe(isToggled => {
            this.isToggled = isToggled;
        });
    }

    // Dark Mode
    toggleTheme() {
        this.themeService.toggleTheme();
    }

    // Sidebar Dark
    toggleSidebarTheme() {
        this.themeService.toggleSidebarTheme();
    }

    // Right Sidebar
    toggleRightSidebarTheme() {
        this.themeService.toggleRightSidebarTheme();
    }

    // Hide Sidebar
    toggleHideSidebarTheme() {
        this.themeService.toggleHideSidebarTheme();
    }

    // Header Dark Mode
    toggleHeaderTheme() {
        this.themeService.toggleHeaderTheme();
    }

    // Card Border
    toggleCardBorderTheme() {
        this.themeService.toggleCardBorderTheme();
    }

    // Card Border Radius
    toggleCardBorderRadiusTheme() {
        this.themeService.toggleCardBorderRadiusTheme();
    }

    // RTL Mode
    toggleRTLEnabledTheme() {
        this.themeService.toggleRTLEnabledTheme();
    }

    // Settings Button Toggle
    toggle() {
        this.themeService.toggle();
    }

    // Método para cambiar el tema
    cambiarTema(event: any) {
        console.log(event.value);
        const temaSeleccionado = event.value;
        this.themeService.setColorTheme(temaSeleccionado); 
    }

}