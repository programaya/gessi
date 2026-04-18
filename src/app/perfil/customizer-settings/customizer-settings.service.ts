import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ThemePalette, DEFAULT_LIGHT_PALETTE, PRESETS } from './theme-palette.model'

@Injectable({
    providedIn: 'root'
})
export class CustomizerSettingsService {
    // ===== NUEVAS PROPIEDADES PARA PALETA COMPLETA =====
    private currentPalette: ThemePalette = DEFAULT_LIGHT_PALETTE;
    private readonly PALETTE_STORAGE_KEY = 'app-custom-palette';
    private saveTimeout: any;

    constructor() {
        if (typeof window !== 'undefined' && window.localStorage) {

            // Tema
            this.colorTheme = localStorage.getItem('colorTheme') || 'theme-default'

            // Dark Mode
            this.isDarkTheme = JSON.parse(localStorage.getItem('isDarkTheme') || 'false');
            this.updateDarkBodyClass();

            // Sidebar Dark Mode
            this.isSidebarDarkTheme = JSON.parse(localStorage.getItem('isSidebarDarkTheme') || 'false');

            // Right Sidebar
            this.isRightSidebarTheme = JSON.parse(localStorage.getItem('isRightSidebarTheme') || 'false');

            // Hide Sidebar
            this.isHideSidebarTheme = JSON.parse(localStorage.getItem('isHideSidebarTheme') || 'false');

            // Header Dark
            this.isHeaderDarkTheme = JSON.parse(localStorage.getItem('isHeaderDarkTheme') || 'false');

            // Card Border
            this.isCardBorderTheme = JSON.parse(localStorage.getItem('isCardBorderTheme') || 'false');

            // Card Border Radius
            this.isCardBorderRadiusTheme = JSON.parse(localStorage.getItem('isCardBorderRadiusTheme') || 'false');

            // RTL Mode
            this.isRTLEnabledTheme = JSON.parse(localStorage.getItem('isRTLEnabledTheme') || 'false');
            this.updateRTLBodyClass();
        }
    }

    // Dark Mode
    private isDarkTheme!: boolean;
    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        localStorage.setItem('isDarkTheme', JSON.stringify(this.isDarkTheme));
        this.updateDarkBodyClass();
    }
    isDark() {
        return this.isDarkTheme;
    }
    private updateDarkBodyClass() {
        if (this.isDarkTheme) {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }

    // Color Tema
    private colorTheme!: string;
    setColorTheme(theme: string) {
        this.colorTheme = theme;
        localStorage.setItem('colorTheme', this.colorTheme);
    }
    temaActual() {
        return this.colorTheme;
    }

    // Sidebar Dark
    private isSidebarDarkTheme!: boolean;
    toggleSidebarTheme() {
        this.isSidebarDarkTheme = !this.isSidebarDarkTheme;
        localStorage.setItem('isSidebarDarkTheme', JSON.stringify(this.isSidebarDarkTheme));
    }
    isSidebarDark() {
        return this.isSidebarDarkTheme;
    }

    // Right Sidebar
    private isRightSidebarTheme!: boolean;
    toggleRightSidebarTheme() {
        this.isRightSidebarTheme = !this.isRightSidebarTheme;
        localStorage.setItem('isRightSidebarTheme', JSON.stringify(this.isRightSidebarTheme));
    }
    isRightSidebar() {
        return this.isRightSidebarTheme;
    }

    // Hide Sidebar
    private isHideSidebarTheme!: boolean;
    toggleHideSidebarTheme() {
        this.isHideSidebarTheme = !this.isHideSidebarTheme;
        localStorage.setItem('isHideSidebarTheme', JSON.stringify(this.isHideSidebarTheme));
    }
    isHideSidebar() {
        return this.isHideSidebarTheme;
    }

    // Header Dark Mode
    private isHeaderDarkTheme!: boolean;
    toggleHeaderTheme() {
        this.isHeaderDarkTheme = !this.isHeaderDarkTheme;
        localStorage.setItem('isHeaderDarkTheme', JSON.stringify(this.isHeaderDarkTheme));
    }
    isHeaderDark() {
        return this.isHeaderDarkTheme;
    }

    // Card Border
    private isCardBorderTheme!: boolean;
    toggleCardBorderTheme() {
        this.isCardBorderTheme = !this.isCardBorderTheme;
        localStorage.setItem('isCardBorderTheme', JSON.stringify(this.isCardBorderTheme));
    }
    isCardBorder() {
        return this.isCardBorderTheme;
    }

    // Card Border Radius
    private isCardBorderRadiusTheme!: boolean;
    toggleCardBorderRadiusTheme() {
        this.isCardBorderRadiusTheme = !this.isCardBorderRadiusTheme;
        localStorage.setItem('isCardBorderRadiusTheme', JSON.stringify(this.isCardBorderRadiusTheme));
    }
    isCardBorderRadius() {
        return this.isCardBorderRadiusTheme;
    }

    // RTL Mode
    private isRTLEnabledTheme!: boolean;
    toggleRTLEnabledTheme() {
        this.isRTLEnabledTheme = !this.isRTLEnabledTheme;
        localStorage.setItem('isRTLEnabledTheme', JSON.stringify(this.isRTLEnabledTheme));
        this.updateRTLBodyClass();
    }
    isRTLEnabled() {
        return this.isRTLEnabledTheme;
    }
    private updateRTLBodyClass() {
        if (this.isRTLEnabledTheme) {
            document.body.classList.add('rtl-enabled');
        } else {
            document.body.classList.remove('rtl-enabled');
        }
    }

    // isToggled
    private isToggled = new BehaviorSubject<boolean>(true);
    get isToggled$() {
        return this.isToggled.asObservable();
    }
    toggle() {
        this.isToggled.next(!this.isToggled.value);
    }

    /**
     * Actualiza un color en tiempo real y aplica el cambio al documento
     */
    updateColor(path: string, value: string): void {
        // Mapeo de rutas a variables CSS
        const cssVarMap: Record<string, string> = {
            'text.primary': '--blackColor',
            'text.secondary': '--bodyColor',
            'text.hint': '--text-hint',
            'text.disabled': '--text-disabled',
            'background.app': '--bg-app',
            'background.surface': '--whiteColor',
            'background.surfaceAlt': '--bg-surface-alt',
            'border.subtle': '--border-subtle',
            'border.normal': '--border-normal',
            'border.focus': '--border-focus',
            'states.hover': '--hover-layer',
            'states.focus': '--focus-layer',
            'brand.daxa': '--daxaColor',
            'brand.primary': '--primaryColor',
            'brand.success': '--successColor',
            'brand.danger': '--dangerColor',
            'brand.warning': '--warningColor',
            'brand.info': '--infoColor',
        };

        const cssVar = cssVarMap[path];
        if (cssVar) {
            // Actualiza la variable CSS en tiempo real
            document.documentElement.style.setProperty(cssVar, value);

            // Actualiza el objeto en memoria
            this.setNestedProperty(this.currentPalette, path, value);

            // Guarda con debounce para no saturar localStorage
            clearTimeout(this.saveTimeout);
            this.saveTimeout = setTimeout(() => this.savePaletteToStorage(), 500);
        }
    }

    /**
     * Aplica toda la paleta de colores
     */
    applyPalette(palette: ThemePalette): void {
        // Texto
        document.documentElement.style.setProperty('--blackColor', palette.text.primary);
        document.documentElement.style.setProperty('--bodyColor', palette.text.secondary);
        document.documentElement.style.setProperty('--text-hint', palette.text.hint);
        document.documentElement.style.setProperty('--text-disabled', palette.text.disabled);

        // Fondos
        document.documentElement.style.setProperty('--whiteColor', palette.background.surface);
        document.documentElement.style.setProperty('--bg-surface-alt', palette.background.surfaceAlt);
        document.body.style.backgroundColor = palette.background.app;

        // Bordes
        document.documentElement.style.setProperty('--border-subtle', palette.border.subtle);
        document.documentElement.style.setProperty('--border-normal', palette.border.normal);
        document.documentElement.style.setProperty('--border-focus', palette.border.focus);

        // Estados
        document.documentElement.style.setProperty('--hover-layer', palette.states.hover);
        document.documentElement.style.setProperty('--focus-layer', palette.states.focus);

        // Marca
        document.documentElement.style.setProperty('--daxaColor', palette.brand.daxa);
        document.documentElement.style.setProperty('--primaryColor', palette.brand.primary);
        document.documentElement.style.setProperty('--successColor', palette.brand.success);
        document.documentElement.style.setProperty('--dangerColor', palette.brand.danger);
        document.documentElement.style.setProperty('--warningColor', palette.brand.warning);
        document.documentElement.style.setProperty('--infoColor', palette.brand.info);

        this.currentPalette = { ...palette };
        this.savePaletteToStorage();
    }

    /**
     * Restaura la paleta por defecto
     */
    resetPalette(): void {
        this.applyPalette(DEFAULT_LIGHT_PALETTE);
    }

    /**
     * Aplica un preset predefinido
     */
    applyPreset(presetName: keyof typeof PRESETS): void {
        const preset = PRESETS[presetName];
        if (preset) {
            const merged: ThemePalette = {
                ...DEFAULT_LIGHT_PALETTE,
                ...preset,
                text: { ...DEFAULT_LIGHT_PALETTE.text, ...preset.text },
                background: { ...DEFAULT_LIGHT_PALETTE.background, ...preset.background },
                border: { ...DEFAULT_LIGHT_PALETTE.border, ...preset.border },
                states: { ...DEFAULT_LIGHT_PALETTE.states, ...preset.states },
                brand: { ...DEFAULT_LIGHT_PALETTE.brand, ...preset.brand },
            };
            this.applyPalette(merged);
        }
    }

    /**
     * Obtiene la paleta actual
     */
    getCurrentPalette(): ThemePalette {
        return { ...this.currentPalette };
    }

    /**
     * Obtiene los presets disponibles
     */
    getPresets(): string[] {
        return Object.keys(PRESETS);
    }

    // ===== MÉTODOS PRIVADOS =====

    /**
     * Guarda la paleta en localStorage
     */
    private savePaletteToStorage(): void {
        localStorage.setItem(this.PALETTE_STORAGE_KEY, JSON.stringify(this.currentPalette));
    }

    /**
     * Carga la paleta guardada al iniciar
     */
    loadSavedPalette(): void {
        const saved = localStorage.getItem(this.PALETTE_STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.applyPalette(parsed);
            } catch {
                this.applyPalette(DEFAULT_LIGHT_PALETTE);
            }
        }
    }

    /**
     * Helper para actualizar propiedades anidadas
     */
    private setNestedProperty(obj: any, path: string, value: any): void {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length - 1; i++) {
            if (current[keys[i]] === undefined) {
                current[keys[i]] = {};
            }
            current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
    }
}

