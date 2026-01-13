// app/services/facturacion.service.ts (actualizado)
import { Injectable } from '@angular/core';
import { FactItemsService } from './items.service';
import { Producto } from '@dbTabla/producto.model';

export interface ItemFactura {
    id: string;
    codSKU: string;
    barra: string;
    descripcion: string;
    cantidad: number;
    unitario: number;
    iva: number;
    descuento: number;
    impInt: number;
    total: number;
    unidad: string;
    neto: number;
    servicio: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class FacturacionService {
    constructor(public itemsService: FactItemsService) { } // Hacemos público el servicio para acceso externo

    crearItemDesdeProducto(producto: Producto, cantidad: number = 1): ItemFactura {
        return {
            id: producto.id,
            codSKU: producto.sku,
            barra: producto.ean || '',
            descripcion: producto.nombre,
            cantidad: cantidad,
            unitario: producto.precioPublico,
            iva: producto.iva || 0,
            descuento: 0,
            impInt: producto.impIntI || 0,
            total: producto.precioPublico * cantidad,
            unidad: producto.unidVenta || 'u',
            neto: producto.precioPublico * cantidad,
            servicio: producto.tipo === 'servicio'
        };
    }

    crearItemDesdeDescripcion(descripcion: string, cantidad: number, unitario: number): ItemFactura {
        return {
            id: '',
            codSKU: descripcion,
            barra: '',
            descripcion: descripcion,
            cantidad: cantidad,
            unitario: unitario,
            iva: 0,
            descuento: 0,
            impInt: 0,
            total: cantidad * unitario,
            unidad: 'u',
            neto: cantidad * unitario,
            servicio: false
        };
    }

    agregarItem(item: ItemFactura, cantidad: number, unitario: number): void {
        this.itemsService.agregaItem(item, cantidad, unitario);
    }

    validarItem(cantidad: number, unitario: number): boolean {
        return !isNaN(cantidad) && !isNaN(unitario) && cantidad > 0 && unitario > 0;
    }
}