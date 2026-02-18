// app/services/facturacion.service.ts
import { Injectable } from '@angular/core';
import { FactItemsService, ItemFactura } from './items.service';
import { Producto } from '@dbTabla/producto.model';
import { v4 as uuidv4 } from 'uuid';
import { alicuotas } from '@serv/arca/afip.interfase'

@Injectable({
    providedIn: 'root'
})
export class FacturacionService {
    constructor(public itemsService: FactItemsService) { }

    crearItemDesdeProducto(producto: Producto, cantidad: number = 1, esBalanza: boolean = false): ItemFactura {
        const precioUnitario = this.obtenerPrecioUnitario(producto, cantidad);
        const neto = this.calcularNeto(precioUnitario, producto.iva || 0);

        return {
            id: uuidv4(),
            codSKU: producto.sku,
            //            barra: producto.ean || '',
            descripcion: producto.nombre,
            cantidad: cantidad,
            unitario: precioUnitario,
            iva: producto.iva || 0,
            alicuota: this.prepararIvaParaGuardar(producto.iva),
            descuento: 0,
            impInt: producto.impIntI || 0,
            total: precioUnitario * cantidad,
            unidad: producto.unidVenta || 'u',
            neto: neto,
            servicio: producto.tipo === 'servicio',
            esBalanza: esBalanza
        };
    }

    crearItemDesdeDescripcion(descripcion: string, cantidad: number, unitario: number): ItemFactura {
        const neto = this.calcularNeto(unitario, 0); // Asumiendo IVA 0 para items manuales

        return {
            id: uuidv4(),
            codSKU: `DESC_${descripcion}`, // Prefijo único para evitar combinación
            //            barra: '',
            descripcion: descripcion,
            cantidad: cantidad,
            unitario: unitario,
            iva: 5, // Asumiendo IVA 21%
            alicuota: this.prepararIvaParaGuardar(5), // 21% valor standar
            descuento: 0,
            impInt: 0,
            total: cantidad * unitario,
            unidad: 'u',
            neto: neto,
            servicio: true, // Marcamos como servicio para que no se combine
        };
    }

    prepararIvaParaGuardar(codSeleccionado: number) {
        const alícuota = alicuotas.find(a => a.cod === codSeleccionado);

        if (!alícuota) {
            throw new Error('Código de IVA inválido');
        }

        // Retornas solo lo necesario para persistencia
        return alícuota.nombre
    };

    agregarItem(item: ItemFactura, cantidad: number, unitario: number): void {
        console.log('Item:', item);

        // Si es producto de balanza, tiene cantidad fraccionaria o es servicio, agregar como nuevo item sin concatenar
        if (item.esBalanza || !Number.isInteger(item.cantidad) || item.servicio) {
            this.itemsService.agregaItem(item, cantidad, unitario);
        } else {
            // Buscar si ya existe un item combinable con el mismo SKU (no de balanza, no servicio y cantidad entera)
            const itemExistenteIndex = this.itemsService.getItemIndexCombinableBySku(item.codSKU);

            if (itemExistenteIndex !== -1) {
                // Si existe, combinar cantidades
                const itemsActuales = this.itemsService.getItemsArray();
                const itemExistente = itemsActuales[itemExistenteIndex];
                const nuevaCantidad = itemExistente.cantidad + item.cantidad;

                // Calcular nuevo precio unitario considerando la cantidad total
                const nuevoPrecioUnitario = this.obtenerPrecioUnitarioPorProductoYSku(item.codSKU, nuevaCantidad);
                const nuevoNeto = this.calcularNeto(nuevoPrecioUnitario, itemExistente.iva);

                // Actualizar el item existente con la nueva cantidad y precio
                const itemActualizado = {
                    ...itemExistente,
                    cantidad: nuevaCantidad,
                    unitario: nuevoPrecioUnitario,
                    neto: nuevoNeto,
                    total: nuevoPrecioUnitario * nuevaCantidad
                };

                // Actualizar en el servicio
                this.itemsService.actualizarItem(itemExistente.id, itemActualizado, nuevaCantidad, nuevoPrecioUnitario);
            } else {
                // Si no existe, agregar como nuevo item
                this.itemsService.agregaItem(item, cantidad, unitario);
            }
        }
    }

    validarItem(cantidad: number, unitario: number): boolean {
        return !isNaN(cantidad) && !isNaN(unitario) && cantidad > 0 && unitario > 0;
    }

    private obtenerPrecioUnitario(producto: Producto, cantidadTotal: number): number {
        if (producto.minimoxMayor) {
            const minimoCantidad = producto.minimoxMayor || 0;
            if (cantidadTotal >= minimoCantidad) {
                return producto.precioxMayor || producto.precioPublico;
            }
        }
        return producto.precioPublico;
    }

    private obtenerPrecioUnitarioPorProductoYSku(sku: string, cantidadTotal: number): number {
        // Simulación: obtenemos el último precio usado para este SKU
        const itemsActuales = this.itemsService.getItemsArray();
        const item = itemsActuales.find(i => i.codSKU === sku);

        if (item) {
            // En una implementación completa, aquí obtendrías el producto original por SKU
            // y aplicarías la lógica de minimoxMayor basada en la nueva cantidad total
            // Por ahora, simplemente devolvemos el precio unitario actual
            return item.unitario;
        }

        return 0; // Valor por defecto si no se encuentra
    }

    // private obtenerPrecioUnitarioPorProductoYSku(sku: string, cantidadTotal: number): number {
    //     // 1. Intentar obtener el producto completo desde el catálogo por SKU
    //     const producto = this._productoService.getProductoBySku(sku);

    //     if (producto) {
    //         // 2. Reutilizar la lógica ya probada de precios condicionales
    //         return this.obtenerPrecioUnitario(producto, cantidadTotal);
    //     }

    //     // 3. Fallback: buscar en items actuales si no está en catálogo
    //     // (útil para productos temporales o no registrados)
    //     const item = this.itemsService.getItemsArray().find(i => i.codSKU === sku);
    //     return item?.unitario || 0;
    // }

    private calcularNeto(precioUnitario: number, iva: number): number {
        // Calcula el neto basado en la alicuota de IVA
        // Ej: Si IVA es 21%, el neto = precioUnitario / 1.21
        const alicuota = iva / 100;
        return precioUnitario / (1 + alicuota);
    }
}