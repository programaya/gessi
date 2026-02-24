// app/services/facturacion.service.ts
import { Injectable } from '@angular/core';
import { CompItemsService, ItemComprobante } from './comprobante-items.service';
import { Producto } from '@dbTabla/producto.model';
import { v4 as uuidv4 } from 'uuid';
import { alicuotas } from '@serv/arca/afip.interfase';
import { ProductoService } from '@dbIx/producto.service'
import { map, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ComprobanteService {
    constructor(
        public itemsService: CompItemsService,
        private _productoService: ProductoService
    ) { }

    crearItemDesdeProducto(producto: Producto, cantidad: number = 1, esBalanza: boolean = false): ItemComprobante {
        // ✅ Pasar 'esBalanza' a la lógica de precios
        const precioUnitario = this.obtenerPrecioUnitario(producto, cantidad, esBalanza);
        const alicuota = this.prepararIvaParaGuardar(producto.iva || 0);
        const neto = this.calcularNeto(precioUnitario * cantidad, alicuota.porcentaje || 21);

        console.log('Creando item desde producto:', producto);
        console.log('Cantidad:', cantidad);
        console.log('Precio unitario calculado:', precioUnitario);
        console.log('Alícuota seleccionada:', alicuota);
        console.log('Neto calculado:', neto);


        return {
            id: uuidv4(),
            codSKU: producto.sku,
            descripcion: producto.nombre,
            cantidad: cantidad,
            unitario: precioUnitario,

            ivaCod: alicuota.codigo,       // código de IVA según ARCA (ej: 5, 21, 10.5, 0)
            ivaPor: alicuota.porcentaje,   // alícuota de IVA aplicada al ítem (ej: 21, 10.5, 0)
            ivaImp: this.redondear((precioUnitario - neto) * cantidad), // monto de IVA aplicado al ítem

            descuento: 0,
            impInt: this.redondear(producto.impIntI * cantidad) || 0,
            total: this.redondear(precioUnitario * cantidad),
            unidad: producto.unidVenta || 'unid.',
            neto: neto,
            servicio: producto.tipo === 'servicio',
            esBalanza: esBalanza
        };
    }

    crearItemDesdeDescripcion(descripcion: string, cantidad: number, unitario: number): ItemComprobante {
        const neto = this.calcularNeto(unitario * cantidad, 21);
        const alicuota = this.prepararIvaParaGuardar(5);

        return {
            id: uuidv4(),
            codSKU: `DESC_${descripcion}`,
            descripcion: descripcion,
            cantidad: cantidad,
            unitario: unitario,
            ivaCod: alicuota.codigo,       // código de IVA según ARCA (ej: 5, 21, 10.5, 0)
            ivaPor: alicuota.porcentaje,   // alícuota de IVA aplicada al ítem (ej: 21, 10.5, 0)
            ivaImp: this.redondear((unitario - neto) * cantidad), // monto de IVA aplicado al ítem
            descuento: 0,
            impInt: 0,
            total: this.redondear(cantidad * unitario),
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

    agregarItem(item: ItemComprobante, cantidad: number, unitario: number): void {
        if (item.esBalanza || !Number.isInteger(item.cantidad) || item.servicio) {
            this.itemsService.agregaItem(item, cantidad, unitario);
        } else {
            const itemExistenteIndex = this.itemsService.getItemIndexCombinableBySku(item.codSKU);

            if (itemExistenteIndex !== -1) {
                const itemsActuales = this.itemsService.getItemsArray();
                const itemExistente = itemsActuales[itemExistenteIndex];
                const nuevaCantidad = itemExistente.cantidad + item.cantidad;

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
        const neto = this.redondear(precioUnitario / (1 + iva));
        return neto;
    }

    private redondear(valor: number): number {
        return Math.round(valor * 100) / 100;
    }
}