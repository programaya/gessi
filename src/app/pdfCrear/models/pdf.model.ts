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
    nombre: string
    tamanoPapel: string
    orientacion: string
    fuente: string
    tamanoFuente: number
    color: string
    alturaEncabezado: number
    alturaPie: number

}
