// src/app/core/theme/theme-palette.model.ts

export interface ThemePalette {
    text: {
        primary: string;
        secondary: string;
        hint: string;
        disabled: string;
    };
    background: {
        app: string;
        surface: string;
        surfaceAlt: string;
    };
    border: {
        subtle: string;
        normal: string;
        focus: string;
    };
    states: {
        hover: string;
        focus: string;
    };
    brand: {
        daxa: string;
        primary: string;
        success: string;
        danger: string;
        warning: string;
        info: string;
    };
}

export const DEFAULT_LIGHT_PALETTE: ThemePalette = {
    text: {
        primary: '#0f172a',
        secondary: '#334155',
        hint: '#64748b',
        disabled: '#94a3b8',
    },
    background: {
        app: '#f1f5f9',
        surface: '#ffffff',
        surfaceAlt: '#f8fafc',
    },
    border: {
        subtle: '#e2e8f0',
        normal: '#cbd5e1',
        focus: '#94a3b8',
    },
    states: {
        hover: 'rgba(15,23,42,0.06)',
        focus: 'rgba(15,23,42,0.10)',
    },
    brand: {
        daxa: '#0f79f3',
        primary: '#796df6',
        success: '#2ed47e',
        danger: '#e74c3c',
        warning: '#ffb264',
        info: '#00cae3',
    },
};

export const PRESETS: Record<string, ThemePalette> = {
    // 1. PROFESIONAL (Azul corporativo - Default)
    'profesional': {
        text: { primary: '#0f172a', secondary: '#334155', hint: '#64748b', disabled: '#94a3b8' },
        background: { app: '#f1f5f9', surface: '#ffffff', surfaceAlt: '#f8fafc' },
        border: { subtle: '#e2e8f0', normal: '#cbd5e1', focus: '#94a3b8' },
        states: { hover: 'rgba(15,23,42,0.06)', focus: 'rgba(15,23,42,0.10)' },
        brand: { daxa: '#0f79f3', primary: '#796df6', success: '#2ed47e', danger: '#e74c3c', warning: '#ffb264', info: '#00cae3' },
    },

    // 2. CÁLIDO (Tonos beige/crema - Ideal para retail, restaurantes)
    'calido': {
        text: { primary: '#1c1917', secondary: '#44403c', hint: '#78716c', disabled: '#a8a29e' },
        background: { app: '#f5f3f0', surface: '#fefefe', surfaceAlt: '#faf9f7' },
        border: { subtle: '#e7e5e4', normal: '#d6d3cf', focus: '#a8a29e' },
        states: { hover: 'rgba(28,25,23,0.06)', focus: 'rgba(28,25,23,0.10)' },
        brand: { daxa: '#d97706', primary: '#b45309', success: '#059669', danger: '#dc2626', warning: '#f59e0b', info: '#0891b2' },
    },

    // 3. FRÍO (Tonos azulados - Ideal para tecnología, salud)
    'frio': {
        text: { primary: '#0c1424', secondary: '#1e3a5f', hint: '#4a6fa5', disabled: '#7a9bc4' },
        background: { app: '#dbe7f3', surface: '#f0f7ff', surfaceAlt: '#e8f2fc' },
        border: { subtle: '#c5d5e8', normal: '#a8c0db', focus: '#7a9bc4' },
        states: { hover: 'rgba(12,20,36,0.06)', focus: 'rgba(12,20,36,0.10)' },
        brand: { daxa: '#1e40af', primary: '#3b82f6', success: '#10b981', danger: '#ef4444', warning: '#f59e0b', info: '#06b6d4' },
    },

    // 4. ALTO CONTRASTE (Accesibilidad WCAG AAA - Ideal para usuarios con visión reducida)
    'alto-contraste': {
        text: { primary: '#000000', secondary: '#1a1a1a', hint: '#4d4d4d', disabled: '#808080' },
        background: { app: '#ffffff', surface: '#ffffff', surfaceAlt: '#f0f0f0' },
        border: { subtle: '#cccccc', normal: '#999999', focus: '#666666' },
        states: { hover: 'rgba(0,0,0,0.08)', focus: 'rgba(0,0,0,0.12)' },
        brand: { daxa: '#0000ff', primary: '#0000cc', success: '#008000', danger: '#cc0000', warning: '#ff9900', info: '#0099cc' },
    },

    // 5. NATURAL (Tonos verde/tierra - Ideal para eco, bienestar, orgánico)
    'natural': {
        text: { primary: '#1a2e1a', secondary: '#2d4a2d', hint: '#5a7a5a', disabled: '#8a9a8a' },
        background: { app: '#e8f0e8', surface: '#f5faf5', surfaceAlt: '#f0f8f0' },
        border: { subtle: '#c5d5c5', normal: '#a8c0a8', focus: '#7a9a7a' },
        states: { hover: 'rgba(26,46,26,0.06)', focus: 'rgba(26,46,26,0.10)' },
        brand: { daxa: '#059669', primary: '#10b981', success: '#047857', danger: '#dc2626', warning: '#d97706', info: '#0891b2' },
    },

    // 6. ELEGANTE (Tonos gris/plata - Ideal para lujo, moda, premium)
    'elegante': {
        text: { primary: '#18181b', secondary: '#27272a', hint: '#52525b', disabled: '#a1a1aa' },
        background: { app: '#f4f4f5', surface: '#fafafa', surfaceAlt: '#f8f8f8' },
        border: { subtle: '#e4e4e7', normal: '#d4d4d8', focus: '#a1a1aa' },
        states: { hover: 'rgba(24,24,27,0.06)', focus: 'rgba(24,24,27,0.10)' },
        brand: { daxa: '#6366f1', primary: '#8b5cf6', success: '#10b981', danger: '#ef4444', warning: '#f59e0b', info: '#06b6d4' },
    },

    // 7. VIBRANTE (Colores saturados - Ideal para startups, apps juveniles)
    'vibrante': {
        text: { primary: '#1e1b4b', secondary: '#312e81', hint: '#6366f1', disabled: '#a5b4fc' },
        background: { app: '#e0e7ff', surface: '#f5f3ff', surfaceAlt: '#ede9fe' },
        border: { subtle: '#c7d2fe', normal: '#a5b4fc', focus: '#818cf8' },
        states: { hover: 'rgba(30,27,75,0.08)', focus: 'rgba(30,27,75,0.12)' },
        brand: { daxa: '#4f46e5', primary: '#7c3aed', success: '#10b981', danger: '#f43f5e', warning: '#f97316', info: '#06b6d4' },
    },

    // 8. SUAVE (Tonos pastel - Ideal para educación, infantil, bienestar)
    'suave': {
        text: { primary: '#4a5568', secondary: '#718096', hint: '#a0aec0', disabled: '#cbd5e0' },
        background: { app: '#f7fafc', surface: '#ffffff', surfaceAlt: '#edf2f7' },
        border: { subtle: '#e2e8f0', normal: '#cbd5e0', focus: '#a0aec0' },
        states: { hover: 'rgba(74,85,104,0.06)', focus: 'rgba(74,85,104,0.10)' },
        brand: { daxa: '#667eea', primary: '#9f7aea', success: '#68d391', danger: '#fc8181', warning: '#f6ad55', info: '#63b3ed' },
    },
};

// Metadata para mostrar en la UI
export const PRESET_METADATA: Record<string, { nombre: string; descripcion: string; color: string }> = {
    'profesional': { nombre: 'Profesional', descripcion: 'Azul corporativo clásico', color: '#0f79f3' },
    'calido': { nombre: 'Cálido', descripcion: 'Tonos beige y crema', color: '#d97706' },
    'frio': { nombre: 'Frío', descripcion: 'Tonos azulados tecnológicos', color: '#1e40af' },
    'alto-contraste': { nombre: 'Alto Contraste', descripcion: 'Accesibilidad máxima', color: '#000000' },
    'natural': { nombre: 'Natural', descripcion: 'Verdes y tonos tierra', color: '#059669' },
    'elegante': { nombre: 'Elegante', descripcion: 'Grises premium', color: '#6366f1' },
    'vibrante': { nombre: 'Vibrante', descripcion: 'Colores saturados', color: '#4f46e5' },
    'suave': { nombre: 'Suave', descripcion: 'Tonos pastel delicados', color: '#667eea' },
};