// app/services/facturacion.service.ts
import { Injectable } from '@angular/core';
import { CompItemsService, ItemComprobante } from './comprobante-items.service';
import { Producto } from '@dbTabla/producto.model';
import { v4 as uuidv4 } from 'uuid';
import { alicuotas } from '@serv/arca/afip.interfase';
import { ProductoService } from '@dbIx/producto.service';
import { map, Observable } from 'rxjs';


@Injectable({
    providedIn: 'root'
})
export class ComprobanteService {

    constructor(
        public itemsService: CompItemsService,
        private _productoService: ProductoService
    ) { }

    // ✅ Helper para redondeo consistente (2 decimales)
    private redondear(valor: number): number {
        return Math.round(valor * 100) / 100;
    }

    crearItemDesdeProducto(producto: Producto, cantidad: number = 1, esBalanza: boolean = false): ItemComprobante {
        const precioUnitario = this.obtenerPrecioUnitario(producto, cantidad, esBalanza);
        const alicuota = this.prepararIvaParaGuardar(producto.iva || 0);

        // ✅ Calcular neto TOTAL para toda la cantidad
        const subtotalConIva = precioUnitario * cantidad;
        const netoTotal = this.calcularNetoTotal(subtotalConIva, alicuota.porcentaje || 21);

        // ✅ FIX: IVA = Total con IVA - Neto total (ambos para toda la cantidad)
        const ivaImpTotal = this.redondear(subtotalConIva - netoTotal);

        return {
            id: uuidv4(),
            codSKU: producto.sku,
            descripcion: producto.nombre,
            cantidad: cantidad,
            unitario: precioUnitario,

            ivaCod: alicuota.codigo,
            ivaPor: alicuota.porcentaje,

            // ✅ FIX: ivaImp calculado correctamente como TOTAL
            ivaImp: ivaImpTotal,

            descuento: 0,
            impInt: this.redondear(producto.impIntI * cantidad) || 0,
            total: this.redondear(precioUnitario * cantidad),
            unidad: producto.unidVenta || 'unid.',

            // ✅ neto es el TOTAL para toda la cantidad
            neto: netoTotal,

            servicio: producto.tipo === 'servicio',
            esBalanza: esBalanza,
            datos: producto.datos
        };
    }

    crearItemDesdeDescripcion(descripcion: string, cantidad: number, unitario: number): ItemComprobante {
        const alicuota = this.prepararIvaParaGuardar(5);
        const subtotalConIva = unitario * cantidad;
        const netoTotal = this.calcularNetoTotal(subtotalConIva, alicuota.porcentaje);
        const ivaImpTotal = this.redondear(subtotalConIva - netoTotal);

        return {
            id: uuidv4(),
            codSKU: `DESC_${descripcion}`,
            descripcion: descripcion,
            cantidad: cantidad,
            unitario: unitario,
            ivaCod: alicuota.codigo,
            ivaPor: alicuota.porcentaje,

            // ✅ FIX: ivaImp calculado correctamente
            ivaImp: ivaImpTotal,

            descuento: 0,
            impInt: 0,
            total: this.redondear(cantidad * unitario),
            unidad: 'unid.',
            neto: netoTotal,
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

    // agrega un item pero si este existe lo combina con uno existente para que aparezca en una sola linea
    agregarItem(item: ItemComprobante, cantidad: number, producto: any): void {

        // ✅ CASO 1: Ítems NO combinables (balanza, fraccionarios o servicios)
        // Se agregan directamente sin verificar duplicados por SKU
        if (item.esBalanza || !Number.isInteger(item.cantidad) || item.servicio) {
            this.itemsService.agregaItem(item, cantidad, producto);

            // ✅ CASO 2: Ítems combinables (productos estándar con cantidad entera)
        } else {
            // Busca si ya existe un ítem con el mismo SKU que pueda combinarse
            const itemExistenteIndex = this.itemsService.getItemIndexCombinableBySku(item.codSKU);

            // 🔹 SUBCASO 2.1: El ítem YA existe → Actualizar cantidad y recalcular precios
            if (itemExistenteIndex !== -1) {
                const itemsActuales = this.itemsService.getItemsArray();
                const itemExistente = itemsActuales[itemExistenteIndex];
                const nuevaCantidad = itemExistente.cantidad + item.cantidad;

                // Obtiene el nuevo precio unitario según la cantidad acumulada (descuentos por volumen)
                this.obtenerPrecioUnitarioPorProductoYSku(
                    item.codSKU,
                    nuevaCantidad,
                    false) // false = no forzar precio base
                    .subscribe((nuevoPrecioUnitario: number) => {

                        // Prepara el código de IVA para cálculos fiscales
                        const alicuota = this.prepararIvaParaGuardar(itemExistente.ivaCod);

                        // Cálculos financieros paso a paso:
                        const subtotalConIva = nuevoPrecioUnitario * nuevaCantidad;
                        const nuevoNeto = this.calcularNetoTotal(subtotalConIva, alicuota.porcentaje);
                        const nuevoIvaImp = this.redondear(subtotalConIva - nuevoNeto);

                        // Construye el objeto actualizado con todos los campos recalculados
                        const itemActualizado = {
                            ...itemExistente,
                            cantidad: nuevaCantidad,
                            unitario: nuevoPrecioUnitario,
                            neto: nuevoNeto,
                            ivaImp: nuevoIvaImp,  // ✅ FIX: recalcular IVA con nueva cantidad
                            total: this.redondear(nuevoPrecioUnitario * nuevaCantidad)
                        };

                        // Actualiza el ítem en el servicio y notifica cambios al UI/PDF
                        this.itemsService.actualizarItem(
                            itemExistente.id,
                            itemActualizado,
                            nuevaCantidad,
                            producto
                        );
                    });

                // 🔹 SUBCASO 2.2: El ítem NO existe → Agregar como nuevo
            } else {
                this.itemsService.agregaItem(item, cantidad, producto);
            }
        }
    }

    validarItem(cantidad: number, unitario: number): boolean {
        return !isNaN(cantidad) && !isNaN(unitario) && cantidad > 0 && unitario > 0;
    }

    private obtenerPrecioUnitario(
        producto: Producto,
        cantidadTotal: number,
        esBalanza: boolean
    ): number {
        if (esBalanza) return producto.precioPublico;
        if (producto.minimoxMayor && cantidadTotal >= producto.minimoxMayor) {
            return producto.precioxMayor || producto.precioPublico;
        }
        return producto.precioPublico;
    }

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

    // ✅ FIX: Nueva función que calcula neto TOTAL directamente
    private calcularNetoTotal(subtotalConIva: number, alicuotaPorcentaje: number): number {
        const iva = alicuotaPorcentaje / 100;
        return this.redondear(subtotalConIva / (1 + iva));
    }

    // ⚠️ Método antiguo (para compatibilidad si se usa en otros lugares)
    private calcularNeto(precioUnitario: number, alicuota: number): number {
        return this.calcularNetoTotal(precioUnitario, alicuota);
    }
}