/**
 * ============================================================================
 * FACTURA ITEMS HELPER
 * ============================================================================
 * Propósito: Centralizar toda la lógica relacionada con la gestión de items
 *            de una factura (agregar, editar, borrar, validar)
 *
 * Ventajas de esta separación:
 * 1. El componente principal tiene menos responsabilidades
 * 2. La lógica de items es reutilizable y testeable
 * 3. Más fácil mantener y modificar reglas de negocio
 * 4. El componente se enfoca solo en UI y eventos
 *
 * Cambios realizados:
 * - Se extrajeron los métodos: agregarItem(), actualizarItem(), borrarItem()
 * - Se extrajo la validación de items
 * - Se extrajo la lógica de edición (cargarItemParaEdicion, cierraEditar)
 * - Se mantienen las referencias a servicios externos mediante inyección
 * ============================================================================
 */

import { Injectable, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ComprobanteService } from '../../../services/comprobante.service';
import { CompItemsService, ItemComprobante } from '../../../services/comprobante-items.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { TipoService } from '@base/src/app/stock/share/tipo/tipo-stock.service';

/**
 * Interface para el estado de edición de items
 * Documentación: Controla si estamos editando un item existente o creando uno nuevo
 */
export interface EstadoEdicion {
    isEditing: boolean;           // true = modo edición, false = modo creación
    editingIndex: number | null;  // Índice del item que se está editando (null si es nuevo)
}

/**
 * Interface para los valores del formulario de items
 * Documentación: Estructura tipada de los datos que ingresamos en el form
 */
export interface FormItemValues {
    codigo: string;
    cantidad: number;
    unitario: number;
}

@Injectable({ providedIn: 'root' })
export class ComprobanteItemsHelper {

    // ==========================================================================
    // INYECCIÓN DE SERVICIOS
    // ==========================================================================
    // Documentación: Los servicios se inyectan aquí para que el helper pueda
    //                acceder a la lógica de negocio y mostrar alertas
    // ==========================================================================
    private _comprobanteService = inject(ComprobanteService);
    private _itemsService = inject(CompItemsService);
    private _alertService = inject(DipsAlertaService);
    private _dialogoService = inject(DipsDialogoService);
    private _tipoService = inject(TipoService);

    // ==========================================================================
    // ESTADO DE EDICIÓN
    // ==========================================================================
    // Documentación: Mantenemos el estado de edición en el helper para que
    //                el componente solo necesite leerlo, no gestionarlo
    // ==========================================================================
    private estado: EstadoEdicion = {
        isEditing: false,
        editingIndex: null
    };

    // ==========================================================================
    // MÉTODOS PÚBLICOS - GETTERS
    // ==========================================================================

    /**
     * Obtiene el estado actual de edición
     * @returns EstadoEdicion con información de si estamos editando y qué índice
     *
     * Cambios: Antes esto eran propiedades directas del componente (edicion, itemEnEdicionIndex)
     * Ahora se centralizan en el helper para evitar inconsistencias
     */
    getEstadoEdicion(): EstadoEdicion {
        return { ...this.estado };
    }

    /**
     * Verifica si estamos en modo edición
     * @returns boolean true si estamos editando un item existente
     */
    isEditing(): boolean {
        return this.estado.isEditing;
    }

    /**
     * Obtiene el índice del item en edición
     * @returns number | null El índice o null si no hay edición activa
     */
    getEditingIndex(): number | null {
        return this.estado.editingIndex;
    }

    // ==========================================================================
    // VERIFICACION STOCK
    // ==========================================================================

    // Método auxiliar para verificar stock
    async verificarStock(
        producto: any,
        nuevaCantidad: number,
        itemExistente?: ItemComprobante
    ): Promise<boolean> {

        console.log("verificarStock")


        // Verificamos si el producto maneja stock
        let gestionaStock = false;
        let stockNegativo = false;

        if (producto.datos) {
            gestionaStock = this._tipoService.tieneDatoPorNombre(producto.datos, 'gestionaStock');
            stockNegativo = this._tipoService.tieneDatoPorNombre(producto.datos, 'stockNegativo');
        }

        // Si no gestiona stock o permite stock negativo, no verificamos
        if (!gestionaStock || stockNegativo) {
            return true;
        }

        // Obtener stock actual del producto (esto dependerá de tu modelo de datos)
        const stockActual = producto.stock || 0;

        // Para edición, consideramos la cantidad anterior
        let stockDisponible = stockActual;
        //? NO PORQUE TODAVIA NO DESCUENTA DE LA BASE DE DATOS if (itemExistente) {
        //     // En edición, sumamos la cantidad anterior para obtener el stock real disponible
        // ?    stockDisponible = stockActual + itemExistente.cantidad;
        //? }

        if (nuevaCantidad > stockDisponible) {
            // Stock insuficiente
            const mensaje = `La cantidad solicitada (${nuevaCantidad}) supera la existencia disponible (${stockDisponible}). ¿Desea continuar de todos modos?`;

            return new Promise<boolean>((resolve) => {
                this._dialogoService.confirm(mensaje, {
                    titulo: 'Stock Insuficiente',
                    btnAceptar: 'Continuar Aún Así',
                    btnCancela: 'Entendido'
                }).subscribe(result => {
                    if (result) {
                        resolve(true);
                    } else {
                        // Si cancela, ajustamos la cantidad al stock disponible
                        if (itemExistente) {
                            // En edición, reducir la cantidad del formulario
                            // Esto se hará en el componente ya que necesita acceso al form
                        }
                        resolve(false);
                    }
                });
            });
        }

        return true;
    }

    // async agregarItemConVerificacion(form: FormGroup, productoActual: any | null): Promise<boolean> {

    //     if (!this.validarFormulario(form)) {
    //         return false;
    //     }

    //     if (this.estado.isEditing) {
    //         this._alertService.info('Primero termine de editar el item actual', undefined, 3000);
    //         return false;
    //     }

    //     const formValue: FormItemValues = form.value;
    //     const cantidad = Number(formValue.cantidad);
    //     const unitario = Number(formValue.unitario);

    //     // Verificar stock antes de agregar
    //     if (productoActual) {
    //         const tieneStock = await this.verificarStock(productoActual, cantidad);
    //         if (!tieneStock) {
    //             return false;
    //         }
    //     }

    //     let nuevoItem: ItemComprobante;
    //     if (productoActual) {
    //         nuevoItem = this._comprobanteService.crearItemDesdeProducto(productoActual, cantidad, false);
    //     } else {
    //         nuevoItem = this._comprobanteService.crearItemDesdeDescripcion(
    //             formValue.codigo,
    //             cantidad,
    //             unitario
    //         );
    //     }

    //     this._comprobanteService.agregarItem(nuevoItem, cantidad, unitario);
    //     return true;
    // }

    // async actualizarItemConVerificacion(form: FormGroup): Promise<boolean> {

    //     if (!this.estado.isEditing || this.estado.editingIndex === null) {
    //         this._alertService.info('No hay ningún item en edición', undefined, 3000);
    //         return false;
    //     }

    //     if (!this.validarFormulario(form)) {
    //         return false;
    //     }

    //     const formValue: FormItemValues = form.value;
    //     const cantidad = Number(formValue.cantidad);
    //     const unitario = Number(formValue.unitario);

    //     const itemsOriginales = this._itemsService.getItemsArray();
    //     if (this.estado.editingIndex >= itemsOriginales.length) {
    //         this._alertService.info('Error: índice de item inválido', undefined, 3000);
    //         return false;
    //     }

    //     const itemOriginal = itemsOriginales[this.estado.editingIndex];

    //     // Verificar stock solo si el producto tiene datos (esto depende de cómo manejas tus productos)
    //     // Aquí asumimos que el itemOriginal tiene acceso al producto original
    //     // Puedes necesitar ajustar esta parte según tu estructura de datos
    //     if (itemOriginal.id) { // o como identifiques el producto
    //         // Necesitas obtener el producto actualizado para verificar datos
    //         // Esto dependerá de tu implementación específica
    //         // Por ahora, usamos el itemOriginal para verificar
    //         const tieneStock = await this.verificarStock(itemOriginal, cantidad, itemOriginal);
    //         if (!tieneStock) {
    //             // Si se canceló, intentamos volver a la cantidad anterior
    //             form.patchValue({ cantidad: itemOriginal.cantidad });
    //             return false;
    //         }
    //     }

    //     const nuevoNeto = (this._comprobanteService as any)['calcularNeto'](unitario, itemOriginal.ivaPor) * cantidad
    //     const nuevoTotal = cantidad * unitario;

    //     const itemActualizado: ItemComprobante = {
    //         ...itemOriginal,
    //         descripcion: formValue.codigo,
    //         cantidad: cantidad,
    //         unitario: unitario,
    //         neto: nuevoNeto,
    //         total: nuevoTotal
    //     };

    //     this._itemsService.actualizarItem(itemOriginal.id, itemActualizado, cantidad, unitario);
    //     return true;
    // }


    // ==========================================================================
    // MÉTODOS PÚBLICOS - VALIDACIÓN
    // ==========================================================================

    /**
     * Valida los valores del formulario antes de agregar/actualizar
     * @param form El FormGroup del componente
     * @returns boolean true si es válido, false si hay errores
     *
     * Cambios: La validación estaba dispersa en agregarItem() y actualizarItem()
     * Ahora está centralizada para evitar código duplicado
     */
    validarFormulario(form: FormGroup): boolean {
        // Validación 1: Formulario inválido según Angular Validators
        if (form.invalid) {
            this._alertService.info('Formulario inválido', undefined, 3000);
            return false;
        }

        // Validación 2: Cantidad y precio deben ser mayores a cero
        const { cantidad, unitario } = form.value;
        if (cantidad <= 0 || unitario <= 0) {
            this._alertService.info('Cantidad y precio deben ser mayores a cero', undefined, 3000);
            return false;
        }

        return true;
    }

    // ==========================================================================
    // MÉTODOS PÚBLICOS - AGREGAR ITEM
    // ==========================================================================

    /**
     * Agrega un nuevo item a la factura
     * @param form El FormGroup con los datos del item
     * @param productoActual Producto seleccionado desde búsqueda (opcional)
     * @returns boolean true si se agregó correctamente
     *
     * Cambios:
     * - Antes: método agregarItem() en el componente (60+ líneas)
     * - Ahora: método centralizado que solo se enfoca en la lógica de negocio
     * - El componente solo llama a este método y maneja UI (focus, reset, etc.)
     */
    async agregarItem(form: FormGroup, productoActual: any | null): Promise<boolean> {

        console.log("agregarItem")

        // Validar primero
        if (!this.validarFormulario(form)) {
            return false;
        }

        // No permitir agregar si estamos en modo edición
        if (this.estado.isEditing) {
            this._alertService.info('Primero termine de editar el item actual', undefined, 3000);
            return false;
        }

        const formValue: FormItemValues = form.value;
        const cantidad = Number(formValue.cantidad);
        const unitario = Number(formValue.unitario);

        // Verificar stock antes de agregar
        if (productoActual) {
            const tieneStock = await this.verificarStock(productoActual, cantidad);
            if (!tieneStock) {
                return false;
            }
        }

        // Crear el item según si viene de producto buscado o es descripción libre
        let nuevoItem: ItemComprobante;
        if (productoActual) {
            nuevoItem = this._comprobanteService.crearItemDesdeProducto(productoActual, cantidad, false);
        } else {
            nuevoItem = this._comprobanteService.crearItemDesdeDescripcion(
                formValue.codigo,
                cantidad,
                unitario
            );
        }

        // Agregar al servicio de facturación
        this._comprobanteService.agregarItem(nuevoItem, cantidad, unitario);

        return true;
    }

    // ==========================================================================
    // MÉTODOS PÚBLICOS - ACTUALIZAR ITEM
    // ==========================================================================

    /**
     * Actualiza un item existente en modo edición
     * @param form El FormGroup con los datos actualizados
     * @returns boolean true si se actualizó correctamente
     *
     * Cambios:
     * - Antes: método actualizarItem() en el componente (50+ líneas)
     * - Ahora: lógica extraída manteniendo la misma funcionalidad
     * - Se preserva la estructura original del item (id, codSKU, iva, etc.)
     */
    async actualizarItem(form: FormGroup, productoActual?: any): Promise<boolean> {

        // Validar que estemos en modo edición
        if (!this.estado.isEditing || this.estado.editingIndex === null) {
            this._alertService.info('No hay ningún item en edición', undefined, 3000);
            return false;
        }

        // Validar formulario
        if (!this.validarFormulario(form)) {
            return false;
        }

        const formValue: FormItemValues = form.value;
        const cantidad = Number(formValue.cantidad);
        const unitario = Number(formValue.unitario);

        // Obtener el item original para preservar sus propiedades
        const itemsOriginales = this._itemsService.getItemsArray();
        if (this.estado.editingIndex >= itemsOriginales.length) {
            this._alertService.info('Error: índice de item inválido', undefined, 3000);
            return false;
        }

        const itemOriginal = itemsOriginales[this.estado.editingIndex];

        // Verificar stock si hay producto actual o si el item original tiene producto
        const productoParaVerificar = productoActual || itemOriginal;
        if (productoParaVerificar) {
            const tieneStock = await this.verificarStock(productoParaVerificar, cantidad, itemOriginal);
            if (!tieneStock) {
                // Si se canceló, restauramos la cantidad anterior
                form.patchValue({ cantidad: itemOriginal.cantidad });
                return false;
            }
        }

        // Calcular nuevos valores
        // Nota: acceder a método privado del servicio (mismo comportamiento que antes)
        const nuevoNeto = (this._comprobanteService as any)['calcularNeto'](unitario, itemOriginal.ivaPor) * cantidad
        const nuevoTotal = cantidad * unitario;

        // Crear item actualizado manteniendo propiedades originales
        const itemActualizado: ItemComprobante = {
            ...itemOriginal,                    // Copia todas las propiedades originales
            descripcion: formValue.codigo,      // Actualiza descripción
            cantidad: cantidad,                 // Actualiza cantidad
            unitario: unitario,                 // Actualiza precio unitario
            neto: nuevoNeto,                    // Recalcula neto
            total: nuevoTotal                   // Recalcula total
            // Mantiene: id, codSKU, barra, unidad, iva, impInt, etc.
        };

        // Actualizar en el servicio
        this._itemsService.actualizarItem(itemOriginal.id, itemActualizado, cantidad, unitario);

        return true;
    }

    // ==========================================================================
    // MÉTODOS PÚBLICOS - BORRAR ITEM
    // ==========================================================================

    /**
     * Elimina un item con confirmación del usuario
     * @param descripcion Descripción del item para mostrar en el diálogo
     * @param onConfirm Callback que se ejecuta si el usuario confirma
     *
     * Cambios:
     * - Antes: método borraItem() en el componente con lógica de diálogo
     * - Ahora: el helper maneja la confirmación y delega la acción al callback
     * - El componente decide qué hacer después de borrar (reset, focus, etc.)
     */
    confirmarYBorrarItem(descripcion: string, onConfirm: () => void): void {
        this._dialogoService.confirm(
            `¿Está seguro de que desea eliminar el item "${descripcion}"?`,
            { titulo: 'Confirmar Eliminación' }
        ).subscribe(result => {
            if (result) {
                onConfirm();
            }
        });
    }

    /**
     * Elimina un item directamente (sin confirmación)
     * @param index Índice del item a eliminar
     *
     * Uso: Cuando ya se confirmó la eliminación o no se requiere confirmación
     */
    borrarItemDirecto(index: number): void {
        this._itemsService.borraItem(index);
    }

    // ==========================================================================
    // MÉTODOS PÚBLICOS - GESTIÓN DE EDICIÓN
    // ==========================================================================

    /**
     * Carga un item existente en el formulario para edición
     * @param item El item a editar
     * @param index El índice del item en el array
     * @param form El FormGroup del componente para cargar los valores
     *
     * Cambios:
     * - Antes: método cargarItemParaEdicion() en el componente (25+ líneas)
     * - Ahora: centralizado en el helper con misma funcionalidad
     * - El componente solo necesita llamar este método y manejar el focus
     */
    cargarItemParaEdicion(item: ItemComprobante, index: number, form: FormGroup): void {
        // Actualizar estado
        this.estado.isEditing = true;
        this.estado.editingIndex = index;

        // Deshabilitar campo código en modo edición
        form.get('codigo')?.disable();

        // Cargar valores en el formulario
        form.patchValue({
            codigo: item.descripcion,
            cantidad: item.cantidad,
            unitario: item.unitario
        });
    }

    /**
     * Cancela/sale del modo edición
     * @param form El FormGroup del componente para resetear y habilitar campos
     *
     * Cambios:
     * - Antes: método cierraEditar() en el componente
     * - Ahora: centralizado con misma funcionalidad
     */
    cancelarEdicion(form: FormGroup): void {
        this.estado.isEditing = false;
        this.estado.editingIndex = null;

        // Habilitar campo código
        form.get('codigo')?.enable();

        // Resetear formulario
        form.reset({
            codigo: '',
            cantidad: 0,
            unitario: 0
        });
    }

    // ==========================================================================
    // MÉTODOS PÚBLICOS - UTILIDADES
    // ==========================================================================

    /**
     * Obtiene el array completo de items de la factura
     * @returns ItemFactura[] Array de items actuales
     *
     * Cambios: Proxy al servicio para mantener encapsulamiento
     */
    getItems(): ItemComprobante[] {
        return this._itemsService.getItemsArray();
    }

    /**
     * Verifica si un índice de item es válido
     * @param index El índice a validar
     * @returns boolean true si el índice existe en el array de items
     */
    indiceValido(index: number | null): boolean {
        if (index === null) return false;
        return index >= 0 && index < this.getItems().length;
    }
}