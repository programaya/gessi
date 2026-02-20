// app/services/facturacion.service.ts
import { Injectable } from '@angular/core';
import { FactItemsService, ItemFactura } from './items.service';
import { Producto } from '@dbTabla/producto.model';
import { v4 as uuidv4 } from 'uuid';
import { alicuotas } from '@serv/arca/afip.interfase';
import { ProductoService } from '@dbIx/producto.service'
import { map, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class FacturacionService {
    constructor(
        public itemsService: FactItemsService,
        private _productoService: ProductoService
    ) { }

    crearItemDesdeProducto(producto: Producto, cantidad: number = 1, esBalanza: boolean = false): ItemFactura {
        // ✅ Pasar 'esBalanza' a la lógica de precios
        const precioUnitario = this.obtenerPrecioUnitario(producto, cantidad, esBalanza);
        const neto = this.calcularNeto(precioUnitario, producto.iva || 0);
        const alicuota = this.prepararIvaParaGuardar(producto.iva || 0);

        return {
            id: uuidv4(),
            codSKU: producto.sku,
            descripcion: producto.nombre,
            cantidad: cantidad,
            unitario: precioUnitario,

            ivaCod: alicuota.codigo,       // código de IVA según ARCA (ej: 5, 21, 10.5, 0)
            ivaPor: alicuota.porcentaje,   // alícuota de IVA aplicada al ítem (ej: 21, 10.5, 0)
            ivaImp: (precioUnitario * cantidad * alicuota.porcentaje) / 100, // monto de IVA aplicado al ítem

            descuento: 0,
            impInt: producto.impIntI || 0,
            total: precioUnitario * cantidad,
            unidad: producto.unidVenta || 'unid.',
            neto: neto,
            servicio: producto.tipo === 'servicio',
            esBalanza: esBalanza
        };
    }

    crearItemDesdeDescripcion(descripcion: string, cantidad: number, unitario: number): ItemFactura {
        const neto = this.calcularNeto(unitario, 0);
        const alicuota = this.prepararIvaParaGuardar(5);

        return {
            id: uuidv4(),
            codSKU: `DESC_${descripcion}`,
            descripcion: descripcion,
            cantidad: cantidad,
            unitario: unitario,
            ivaCod: alicuota.codigo,       // código de IVA según ARCA (ej: 5, 21, 10.5, 0)
            ivaPor: alicuota.porcentaje,   // alícuota de IVA aplicada al ítem (ej: 21, 10.5, 0)
            ivaImp: (unitario * cantidad * alicuota.porcentaje) / 100, // monto de IVA aplicado al ítem
            descuento: 0,
            impInt: 0,
            total: cantidad * unitario,
            unidad: 'unid.',
            neto: neto,
            servicio: true,
        };
    }

    prepararIvaParaGuardar(codSeleccionado: number) {
        const alícuota = alicuotas.find(a => a.cod === codSeleccionado);
        if (!alícuota) throw new Error('Código de IVA inválido');
        return {
            codigo: alícuota.cod,
            porcentaje: alícuota.porciento
        };
    }

    agregarItem(item: ItemFactura, cantidad: number, unitario: number): void {
        if (item.esBalanza || !Number.isInteger(item.cantidad) || item.servicio) {
            this.itemsService.agregaItem(item, cantidad, unitario);
        } else {
            const itemExistenteIndex = this.itemsService.getItemIndexCombinableBySku(item.codSKU);

            if (itemExistenteIndex !== -1) {
                const itemsActuales = this.itemsService.getItemsArray();
                const itemExistente = itemsActuales[itemExistenteIndex];
                const nuevaCantidad = itemExistente.cantidad + item.cantidad;

                // ✅ Recalcular precio con esBalanza = false (items sin balanza)
                // const nuevoPrecioUnitario = this.obtenerPrecioUnitarioPorProductoYSku(
                //     item.codSKU, 
                //     nuevaCantidad,
                //     false // ¡Forzamos esBalanza = false!
                // );
                //     const nuevoNeto = this.calcularNeto(nuevoPrecioUnitario, itemExistente.iva);

                //     const itemActualizado = {
                //         ...itemExistente,
                //         cantidad: nuevaCantidad,
                //         unitario: nuevoPrecioUnitario,
                //         neto: nuevoNeto,
                //         total: nuevoPrecioUnitario * nuevaCantidad
                //     };

                //     this.itemsService.actualizarItem(itemExistente.id, itemActualizado, nuevaCantidad, nuevoPrecioUnitario);
                // } else {
                //     this.itemsService.agregaItem(item, cantidad, unitario);
                // }

                this.obtenerPrecioUnitarioPorProductoYSku(
                    item.codSKU,
                    nuevaCantidad,
                    false)
                    .subscribe((nuevoPrecioUnitario: any) => { // ✅ Aquí nuevoPrecioUnitario ES UN NÚMERO
                        const nuevoNeto = this.calcularNeto(nuevoPrecioUnitario, itemExistente.ivaPor);

                        const itemActualizado = {
                            ...itemExistente,
                            cantidad: nuevaCantidad,
                            unitario: nuevoPrecioUnitario,
                            neto: nuevoNeto,
                            total: nuevoPrecioUnitario * nuevaCantidad
                        };

                        this.itemsService.actualizarItem(
                            itemExistente.id,
                            itemActualizado,
                            nuevaCantidad,
                            nuevoPrecioUnitario
                        );
                    });
            } else {
                this.itemsService.agregaItem(item, cantidad, unitario);
            }
        }
    }

    validarItem(cantidad: number, unitario: number): boolean {
        return !isNaN(cantidad) && !isNaN(unitario) && cantidad > 0 && unitario > 0;
    }

    // ✅ Lógica que respeta 'esBalanza'
    private obtenerPrecioUnitario(
        producto: Producto,
        cantidadTotal: number,
        esBalanza: boolean
    ): number {
        if (esBalanza) return producto.precioPublico; // ¡Siempre precio público en balanza!
        if (producto.minimoxMayor && cantidadTotal >= producto.minimoxMayor) {
            return producto.precioxMayor || producto.precioPublico;
        }
        return producto.precioPublico;
    }

    // ✅ Recalcula precio al combinar items
    private obtenerPrecioUnitarioPorProductoYSku(
        sku: string,
        cantidadTotal: number,
        esBalanza: boolean
    ): Observable<number> {

        return this._productoService.getProductoBySku(sku).pipe(
            map((producto) => {
                if (producto) {
                    return this.obtenerPrecioUnitario(producto, cantidadTotal, esBalanza);
                } else {
                    const item = this.itemsService.getItemsArray().find(i => i.codSKU === sku);
                    return item?.unitario || 0;
                }
            })
        );

    }

    private calcularNeto(precioUnitario: number, alicuota: number): number {
        const iva = alicuota / 100;
        return precioUnitario / (1 + iva);
    }
}