/**
 * Responsabilidad: implementación de customizer-settings.component dentro de src/app/perfil/customizer-settings.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
import { Component } from '@angular/core';
import { CustomizerSettingsService } from './customizer-settings.service';
import { NgClass, NgForOf, TitleCasePipe } from '@angular/common';  // ✅ Agregar TitleCasePipe
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { ReactiveFormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ThemePalette } from './theme-palette.model';  // ✅ Importar modelo
import { PRESET_METADATA } from './theme-palette.model';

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
        ScrollingModule,
        TitleCasePipe  // ✅ Agregar TitleCasePipe aquí
    ],
    templateUrl: './customizer-settings.component.html',
    styleUrl: './customizer-settings.component.scss'
})
export class CustomizerSettingsComponent {

    // isToggled
    isToggled = false;

    // Tema
    tema: Tema[] = [
        { tema: 'theme-default', nombre: 'Azul' },
        { tema: 'theme-eco', nombre: 'Verde' },
        { tema: 'theme-purple', nombre: 'Morado' },
        { tema: 'theme-red', nombre: 'Rojo' }
    ];

    // ===== NUEVAS PROPIEDADES PARA PALETA =====
    expandedSection: string | null = null;
    currentPalette: ThemePalette;
    presets: string[] = [];

    constructor(
        public themeService: CustomizerSettingsService
    ) {
        this.themeService.isToggled$.subscribe(isToggled => {
            this.isToggled = isToggled;
        });
        // Cargar paleta y presets
        this.currentPalette = this.themeService.getCurrentPalette();
        this.presets = this.themeService.getPresets();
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
        const temaSeleccionado = event.value;
        this.themeService.setColorTheme(temaSeleccionado);
    }

    // ===== NUEVOS MÉTODOS PARA PALETA =====

    /**
     * Alterna la visibilidad de una sección colapsable
     */
    toggleSection(section: string): void {
        this.expandedSection = this.expandedSection === section ? null : section;
    }

    /**
     * Actualiza un color desde el picker
     */
    updateColor(path: string, event: Event): void {
        const value = (event.target as HTMLInputElement).value;
        this.themeService.updateColor(path, value);
        this.currentPalette = this.themeService.getCurrentPalette();
    }

    /**
     * Aplica un preset predefinido
     */
    // applyPreset(presetName: string): void {
    //     if (presetName) {
    //         this.themeService.applyPreset(presetName as any);
    //         this.currentPalette = this.themeService.getCurrentPalette();
    //     }
    // }

    /**
     * Restaura la paleta por defecto
     */
    resetPalette(): void {
        this.themeService.resetPalette();
        this.currentPalette = this.themeService.getCurrentPalette();
    }

    /**
     * Guarda explícitamente la paleta
     */
    savePalette(): void {
    }

    /**
     * Obtiene el nombre legible del preset
     */
    getPresetName(presetKey: string): string {
        return PRESET_METADATA[presetKey]?.nombre || presetKey;
    }

    /**
     * Obtiene la descripción del preset
     */
    getPresetDescription(presetKey: string): string {
        return PRESET_METADATA[presetKey]?.descripcion || '';
    }

    /**
     * Obtiene el color representativo del preset
     */
    getPresetColor(presetKey: string): string {
        return PRESET_METADATA[presetKey]?.color || '#0f79f3';
    }

    /**
     * Aplica un preset predefinido
     */
    applyPreset(presetName: string): void {
        if (presetName) {
            this.themeService.applyPreset(presetName as any);
            this.currentPalette = this.themeService.getCurrentPalette();

            // Opcional: Mostrar toast de confirmación
            // this.snackBar.open(`Preset "${this.getPresetName(presetName)}" aplicado`, 'Cerrar', { duration: 2000 });
        }
    }
}