Tienes razón, revisando el código veo que cometí un error. El código que te proporcioné era correcto, pero el componente `ComprobanteFormaComponent` no está llamando a los métodos nuevos del helper. Debo corregir los métodos existentes para que utilicen la lógica de verificación de stock.

Aquí están las correcciones:

### 1. Modificar el helper `ComprobanteItemsHelper` (agregando la verificación):

```typescript
// facturas/emitir/forma/helpers/comprobante-items.helper.ts

import { Injectable, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ComprobanteService } from '../../../services/comprobante.service';
import { CompItemsService, ItemComprobante } from '../../../services/comprobante-items.service';
import { DipsAlertaService } from '@serv/alerta/dips-alerta.service';
import { DipsDialogoService } from '@serv/dialogo/dips-dialog.service';
import { TipoService } from '@serv/tipo/tipo.service';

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
    private _tipoService = inject(TipoService);

    private estado: EstadoEdicion = {
        isEditing: false,
        editingIndex: null
    };

    // ... getters existentes ...

    /**
     * Verifica si el producto tiene suficiente stock disponible
     */
    private async verificarStock(
        producto: any,
        nuevaCantidad: number,
        itemExistente?: ItemComprobante
    ): Promise<boolean> {
        if (!producto) {
            return true; // Si no hay producto, no verificamos stock
        }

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
                        resolve(false);
                    }
                });
            });
        }

        return true;
    }

    /**
     * Agrega un nuevo item a la factura con verificación de stock
     */
    async agregarItem(form: FormGroup, productoActual: any | null): Promise<boolean> {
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

    /**
     * Actualiza un item existente en modo edición con verificación de stock
     */
    async actualizarItem(form: FormGroup, productoActual?: any): Promise<boolean> {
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

    // ... resto de métodos existentes sin cambios ...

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
     * Actualiza el item existente
     */
    async actualizarItem(): Promise<void> {
        console.log('Actualizando item en edición');

        const exito = await this._itemsHelper.actualizarItem(this.comprobanteForm, this.productoActual);

        if (exito) {
            this.cierraEditar();

            // Mantener foco en el campo de código para el próximo ingreso
            setTimeout(() => {
                if (this.cmpCodigo && this.cmpCodigo.nativeElement) {
                    this.cmpCodigo.nativeElement.focus();
                }
            }, 100);
        }
    }

    /**
     * Agrega un nuevo item (o actualiza si estamos en edición)
     */
    async agregarItem(): Promise<void> {
        // Si estamos en edición, debería llamar a actualizarItem
        if (this._itemsHelper.isEditing()) {
            await this.actualizarItem();
            return;
        }

        const exito = await this._itemsHelper.agregarItem(this.comprobanteForm, this.productoActual);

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

Ahora sí, los métodos del helper con verificación de stock están siendo llamados desde el componente. Los métodos `agregarItem` y `actualizarItem` ahora son asíncronos y realizan la verificación de stock según las condiciones que especificaste.