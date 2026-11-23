/**
 * Responsabilidad: implementación de comprobante.service dentro de src/app/factura/services.
 * Las trazas de diagnóstico se agregan temporalmente durante pruebas.
 */
// app/services/facturacion.service.ts
import { Injectable } from '@angular/core';
import { CompItemsService, ItemComprobante } from './comprobante-items.service';
import { Producto } from '@dbTabla/producto.model';
import { v4 as uuidv4 } from 'uuid';
import { alicuotas } from '@serv/arca/afip.interfase';
import { ProductoService } from '@dbIx/producto.service';
import { map, Observable } from 'rxjs';
import { ComprobanteItemsHelper } from '../emitir/forma/helpers/comprobante-items.helper';
import { ComprobanteEstadoService } from './comprobante-estado.service';


@Injectable({
    providedIn: 'root'
})
export class ComprobanteService {

    constructor(
        private _itemsService: CompItemsService,
        private _productoService: ProductoService,
        private _comprobanteEstadoService: ComprobanteEstadoService,
        //       private _itemHelper: ComprobanteItemsHelper
    ) { }

    // ✅ Helper para redondeo consistente (2 decimales)
    private redondear(valor: number): number {
        return Math.round(valor * 100) / 100;
    }

    /**
     * Crea un objeto {@link ItemComprobante} a partir de un producto, aplicando reglas fiscales y de negocio.
     *
     * @description
     * Este método es el núcleo de transformación de datos para la generación de comprobantes fiscales.
     * Convierte un objeto {@link Producto} en un item estructurado listo para ser incluido en un comprobante,
     * calculando automáticamente:
     * - Precios unitarios según tipo de producto (balanza, servicio, estándar)
     * - Alicuotas de IVA normalizadas para AFIP
     * - Importes netos, IVA y totales con redondeo fiscal adecuado
     * - Metadatos requeridos para documentación electrónica (AFIP)
     *
     */
    crearItemDesdeProducto(
        producto: Producto,
        cantidad: number = 1,
        esBalanza: boolean = false
    ): ItemComprobante {


        // 💰 Paso 1: Obtener precio unitario aplicando reglas de negocio
        // (descuentos por cantidad, listas de precio, flags de balanza, etc.)
        const precioUnitario = this.obtenerPrecioUnitario(producto, cantidad, esBalanza);

        // 🧾 Paso 2: Normalizar alícuota de IVA a formato compatible con AFIP
        // Convierte valor numérico (ej: 21) a objeto { codigo: 3, porcentaje: 21 }
        const alicuota = this.prepararIvaParaGuardar(producto.iva || 0);

        // ✅ Paso 3: Calcular subtotal bruto (con IVA incluido) para TODA la cantidad
        const subtotalConIva = precioUnitario * cantidad;

        // ✅ Paso 4: Extraer base imponible (neto) desde el subtotal con IVA
        // Fórmula: neto = total_con_iva / (1 + alicuota/100)
        const netoTotal = this.calcularNetoTotal(subtotalConIva, alicuota.porcentaje || 21);

        // ✅ FIX CRÍTICO: Calcular IVA como diferencia (evita errores por redondeo acumulado)
        // Esto garantiza que: neto + ivaImp === total (requisito AFIP)
        const ivaImpTotal = this.redondear(subtotalConIva - netoTotal);

        // 📦 Paso 5: Construir y retornar el objeto ItemComprobante
        return {
            // 🔑 Identificación única del item (para ediciones/eliminaciones posteriores)
            id: uuidv4(),

            // 🏷️ Datos comerciales del producto
            codSKU: producto.sku,
            descripcion: producto.nombre,

            // 📊 Cantidades y precios
            cantidad: cantidad,
            unitario: precioUnitario,

            // 🧾 Datos fiscales de IVA (requeridos por AFIP)
            ivaCod: alicuota.codigo,    // Código numérico AFIP (3=21%, 4=10.5%, etc.)
            ivaPor: alicuota.porcentaje, // Porcentaje para visualización/cálculos

            // 💵 Importes calculados con precisión fiscal
            ivaImp: ivaImpTotal,        // Importe total de IVA para este item (redondeado)
            descuento: 0,               // Placeholder para futura lógica de descuentos
            impInt: this.redondear(producto.impIntI * cantidad) || 0, // Impuestos internos proporcionales
            total: this.redondear(precioUnitario * cantidad),         // Importe final a cobrar
            unidad: producto.unidVenta || 'unid.',                    // Unidad de medida (kg, unid, etc.)

            // 🧮 Base imponible para este item (sobre la que se calcula IVA)
            neto: netoTotal,

            // 🚩 Flags de comportamiento
            servicio: producto.tipo === 'servicio',  // No afecta stock, tratamiento fiscal especial
            esBalanza: esBalanza,                    // Indica origen desde balanza (peso decimal)

            // 📦 Datos extendidos del producto (para uso en PDF, reportes, etc.)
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
            esBalanza: false,
            datos: 0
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
    async agregarItem(item: ItemComprobante, cantidad: number, producto: any): Promise<void> {

        // ✅ Obtener tipo desde ComprobanteEstadoService
        const tipoActual = this._comprobanteEstadoService.getTipo();

        // Verifica si hay suficiente existencia sino cancela
        if (!await this._itemsService.verificarStock(producto, cantidad, tipoActual)) {
            return;
        }

        // ✅ CASO 1: Ítems NO combinables (balanza, fraccionarios o servicios)
        // Se agregan directamente sin verificar duplicados por SKU
        if (item.esBalanza || !Number.isInteger(item.cantidad) || item.servicio) {
            this._itemsService.salvaItem(item, cantidad, producto);

            // ✅ CASO 2: Ítems combinables (productos estándar con cantidad entera)
        } else {
            // Busca si ya existe un ítem con el mismo SKU que pueda combinarse
            const itemExistenteIndex = this._itemsService.getItemIndexCombinableBySku(item.codSKU);

            // 🔹 SUBCASO 2.1: El ítem YA existe → Actualizar cantidad y recalcular precios
            if (itemExistenteIndex !== -1) {
                const itemsActuales = this._itemsService.getItemsArray();
                const itemExistente = itemsActuales[itemExistenteIndex];
                const nuevaCantidad = itemExistente.cantidad + item.cantidad;

                // Verifica si hay suficiente existencia sino cancela
                if (!await this._itemsService.verificarStock(producto, nuevaCantidad, tipoActual)) {
                    return;
                }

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
                        this._itemsService.actualizarItem(
                            itemExistente.id,
                            itemActualizado,
                            nuevaCantidad,
                            producto,
                            tipoActual
                        );
                    });

                // 🔹 SUBCASO 2.2: El ítem NO existe → Agregar como nuevo
            } else {
                this._itemsService.salvaItem(item, cantidad, producto);
            }
        }
    }

    validarItem(cantidad: number, unitario: number): boolean {
        return !isNaN(cantidad) && !isNaN(unitario) && cantidad > 0 && unitario > 0;
    }

    /**
     * Determina el precio unitario aplicable para un producto según reglas de negocio y contexto de venta.
     *
     * @description
     * Este método implementa la lógica de estratificación de precios para el sistema de facturación:
     * - Productos de balanza: siempre usan precio público (el peso ya determina el importe final)
     * - Productos con precio mayorista: aplican precio especial si se alcanza la cantidad mínima
     * - Productos estándar: siempre usan precio público
     *
     * La prioridad de evaluación es:
     * 1. ✅ Flag `esBalanza` → precio público (independiente de cantidad)
     * 2. ✅ Cantidad ≥ `minimoxMayor` → precio mayorista (si está definido)
     * 3. ✅ Caso por defecto → precio público
     *
     * ¿esBalanza?
     *   ├─ SÍ → retornar producto.precioPublico ✅
     *   └─ NO → ¿cantidadTotal >= producto.minimoxMayor?
     *              ├─ SÍ → retornar producto.precioxMayor || producto.precioPublico ✅
     *              └─ NO → retornar producto.precioPublico ✅
     */
    private obtenerPrecioUnitario(
        producto: Producto,
        cantidadTotal: number,
        esBalanza: boolean
    ): number {

        // 🏷️ CASO 1: Producto de balanza electrónica
        // El precio por kg es fijo; el peso (cantidad) determina el total después.
        // No se aplican descuentos por cantidad en productos pesables.
        if (esBalanza) return producto.precioPublico;

        // 📦 CASO 2: Producto con precio mayorista y cantidad suficiente
        // Si el producto tiene configurado un umbral de compra mayorista y
        // la cantidad solicitada lo alcanza, se aplica el precio especial.
        // Fallback: si precioxMayor no está definido, se usa precioPublico.
        if (producto.minimoxMayor && cantidadTotal >= producto.minimoxMayor) {
            return producto.precioxMayor || producto.precioPublico;
        }

        // 🛒 CASO 3: Precio público por defecto
        // Para productos estándar sin descuento por cantidad,
        // o cuando no se alcanza el mínimo mayorista.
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
                    const item = this._itemsService.getItemsArray().find(i => i.codSKU === sku);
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