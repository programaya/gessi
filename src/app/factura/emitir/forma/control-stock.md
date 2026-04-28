Voy a implementar la lógica de control de existencia para los productos. Deberás modificar ambos archivos:

### 1. Modificar el helper `ComprobanteItemsHelper`:

```typescript
// facturas/emitir/forma/helpers/comprobante-items.helper.ts

import { Injectable, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ComprobanteService } from '../../../services/comprobante.service';
import { CompItemsService, ItemComprobante } from '../../../services/comprobante-items.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { TipoService } from '@serv/tipo/tipo.service'; // Asumiendo que el servicio está en esta ruta

/**
 * Interface para el estado de edición de items
 */
export interface EstadoEdicion {
    isEditing: boolean;
    editingIndex: number | null;
}

export interface FormItemValues {
    codigo: string;
    cantidad: number;
    unitario: number;
}

@Injectable({ providedIn: 'root' })
export class ComprobanteItemsHelper {

    private _comprobanteService = inject(ComprobanteService);
    private _itemsService = inject(CompItemsService);
    private _alertService = inject(DipsAlertaService);
    private _dialogoService = inject(DipsDialogoService);
    private _tipoService = inject(TipoService); // Inyectamos el TipoService

    private estado: EstadoEdicion = {
        isEditing: false,
        editingIndex: null
    };

    // ... getters y otros métodos existentes ...

    // Método auxiliar para verificar stock
    private async verificarStock(
        producto: any,
        nuevaCantidad: number,
        itemExistente?: ItemComprobante
    ): Promise<boolean> {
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
        // Asumiendo que el producto tiene un campo 'stockActual' o similar
        const stockActual = producto.stockActual || 0;

        // Para edición, consideramos la cantidad anterior
        let stockDisponible = stockActual;
        if (itemExistente) {
            // En edición, sumamos la cantidad anterior para obtener el stock real disponible
            stockDisponible = stockActual + itemExistente.cantidad;
        }

        if (nuevaCantidad > stockDisponible) {
            // Stock insuficiente
            const mensaje = `La cantidad solicitada (${nuevaCantidad}) supera la existencia disponible (${stockDisponible}). ¿Desea continuar de todos modos?`;

            return new Promise<boolean>((resolve) => {
                this._dialogoService.confirm(mensaje, {
                    titulo: 'Stock Insuficiente',
                    confirmText: 'Continuar',
                    cancelText: 'Cancelar'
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

    async agregarItemConVerificacion(form: FormGroup, productoActual: any | null): Promise<boolean> {
        if (!this.validarFormulario(form)) {
            return false;
        }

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

        this._comprobanteService.agregarItem(nuevoItem, cantidad, unitario);
        return true;
    }

    async actualizarItemConVerificacion(form: FormGroup): Promise<boolean> {
        if (!this.estado.isEditing || this.estado.editingIndex === null) {
            this._alertService.info('No hay ningún item en edición', undefined, 3000);
            return false;
        }

        if (!this.validarFormulario(form)) {
            return false;
        }

        const formValue: FormItemValues = form.value;
        const cantidad = Number(formValue.cantidad);
        const unitario = Number(formValue.unitario);

        const itemsOriginales = this._itemsService.getItemsArray();
        if (this.estado.editingIndex >= itemsOriginales.length) {
            this._alertService.info('Error: índice de item inválido', undefined, 3000);
            return false;
        }

        const itemOriginal = itemsOriginales[this.estado.editingIndex];

        // Verificar stock solo si el producto tiene datos (esto depende de cómo manejas tus productos)
        // Aquí asumimos que el itemOriginal tiene acceso al producto original
        // Puedes necesitar ajustar esta parte según tu estructura de datos
        if (itemOriginal.productoId) { // o como identifiques el producto
            // Necesitas obtener el producto actualizado para verificar datos
            // Esto dependerá de tu implementación específica
            // Por ahora, usamos el itemOriginal para verificar
            const tieneStock = await this.verificarStock(itemOriginal, cantidad, itemOriginal);
            if (!tieneStock) {
                // Si se canceló, intentamos volver a la cantidad anterior
                form.patchValue({ cantidad: itemOriginal.cantidad });
                return false;
            }
        }

        const nuevoNeto = (this._comprobanteService as any)['calcularNeto'](unitario, itemOriginal.ivaPor) * cantidad
        const nuevoTotal = cantidad * unitario;

        const itemActualizado: ItemComprobante = {
            ...itemOriginal,
            descripcion: formValue.codigo,
            cantidad: cantidad,
            unitario: unitario,
            neto: nuevoNeto,
            total: nuevoTotal
        };

        this._itemsService.actualizarItem(itemOriginal.id, itemActualizado, cantidad, unitario);
        return true;
    }

    // ... resto de los métodos ...

    getEstadoEdicion(): EstadoEdicion {
        return { ...this.estado };
    }

    isEditing(): boolean {
        return this.estado.isEditing;
    }

    getEditingIndex(): number | null {
        return this.estado.editingIndex;
    }

    validarFormulario(form: FormGroup): boolean {
        if (form.invalid) {
            this._alertService.info('Formulario inválido', undefined, 3000);
            return false;
        }

        const { cantidad, unitario } = form.value;
        if (cantidad <= 0 || unitario <= 0) {
            this._alertService.info('Cantidad y precio deben ser mayores a cero', undefined, 3000);
            return false;
        }

        return true;
    }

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

    borrarItemDirecto(index: number): void {
        this._itemsService.borraItem(index);
    }

    cargarItemParaEdicion(item: ItemComprobante, index: number, form: FormGroup): void {
        this.estado.isEditing = true;
        this.estado.editingIndex = index;

        form.get('codigo')?.disable();

        form.patchValue({
            codigo: item.descripcion,
            cantidad: item.cantidad,
            unitario: item.unitario
        });
    }

    cancelarEdicion(form: FormGroup): void {
        this.estado.isEditing = false;
        this.estado.editingIndex = null;

        form.get('codigo')?.enable();

        form.reset({
            codigo: '',
            cantidad: 0,
            unitario: 0
        });
    }

    getItems(): ItemComprobante[] {
        return this._itemsService.getItemsArray();
    }

    indiceValido(index: number | null): boolean {
        if (index === null) return false;
        return index >= 0 && index < this.getItems().length;
    }
}
```

### 2. Modificar el componente `ComprobanteFormaComponent`:

```typescript
// facturas/emitir/forma/comprobante-forma.component.ts
// ... imports existentes ...

export class ComprobanteFormaComponent implements OnInit, OnDestroy {
    // ... propiedades existentes ...

    /**
     * Actualiza el item existente con verificación de stock
     */
    async actualizarItem(): Promise<void> {
        console.log('Actualizando item en edición con verificación de stock');

        const exito = await this._itemsHelper.actualizarItemConVerificacion(this.comprobanteForm);

        if (exito) {
            this.cierraEditar();

            setTimeout(() => {
                if (this.cmpCodigo && this.cmpCodigo.nativeElement) {
                    this.cmpCodigo.nativeElement.focus();
                }
            }, 100);
        }
    }

    /**
     * Agrega un nuevo item con verificación de stock (o actualiza si estamos en edición)
     */
    async agregarItem(): Promise<void> {
        if (this._itemsHelper.isEditing()) {
            await this.actualizarItem();
            return;
        }

        const exito = await this._itemsHelper.agregarItemConVerificacion(this.comprobanteForm, this.productoActual);

        if (exito) {
            this.productoActual = null;
            this.resetearFormulario();
            this.comprobanteForm.patchValue({ cantidad: 1 });

            setTimeout(() => {
                if (this.cmpCodigo && this.cmpCodigo.nativeElement) {
                    this.cmpCodigo.nativeElement.focus();
                }
            }, 100);
        }
    }

    // ... resto del componente sin cambios ...
}
```

Los cambios principales que hice:

1. **Nuevo método `verificarStock`**: Verifica si el producto maneja stock y si permite stock negativo según los datos del producto. Si no cumple con estas condiciones y la cantidad solicitada excede el stock disponible, muestra un diálogo de confirmación.

2. **Métodos asíncronos `agregarItemConVerificacion` y `actualizarItemConVerificacion`**: Reemplazan la lógica anterior para incluir la verificación de stock antes de realizar la operación.

3. **Modificaciones en el componente**: Convertí los métodos `agregarItem` y `actualizarItem` en métodos asíncronos que utilizan las nuevas versiones del helper.

4. **Manejo de la lógica de confirmación**: El usuario puede elegir continuar a pesar del stock insuficiente o cancelar la operación. En caso de cancelación, se restablece la cantidad anterior si es edición.

Debes asegurarte de tener acceso al campo `stockActual` en tus objetos de producto o ajustar la lógica según cómo manejes el stock en tu aplicación.