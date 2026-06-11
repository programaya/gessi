export interface MenuItem {
    id: string;
    name: string;
    hasSubmenu: boolean;
    submenuId?: string;
}

export interface Submenu {
    id: string;
    items: MenuItem[];
}

export interface GeneralParametros {
    nombre: string;
    tipoDocumento: 'standard' | 'ticket'; // Define el modo de diseño
    tamanoPapel: string; // Ahora puede ser 'A4', 'A5', '80mm', '58mm'
    orientacion: string;
    fuente: string;
    tamanoFuente: number;
    color: string;
    alturaEncabezado: number;
    // alturaPie se ignora en tickets, el pie es dinámico
}
