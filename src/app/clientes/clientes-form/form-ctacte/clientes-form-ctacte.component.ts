/** GESSI-DEV-001: preferencias de Cta. Cte. del formulario. Saldo solo lectura;
 * no calcula deuda, no registra movimientos y no migra condicionPago a flags.
 */
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Subject, takeUntil } from 'rxjs';
import { FlagsCliente } from '@comun/flags/flags-cliente';
import { FlagsUtils } from '@comun/flags/flags.utils';
import { ClientesFormService } from '../clientes.form.service';

@Component({
    selector: 'app-clientes-form-ctacte', standalone: true,
    imports: [CommonModule, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule, MatTooltipModule, MatCheckboxModule],
    templateUrl: './clientes-form-ctacte.component.html', styleUrl: './clientes-form-ctacte.component.scss'
})
export class ClientesFormCtacteComponent implements OnInit, OnDestroy {
    readonly service = inject(ClientesFormService);
    private readonly fb = inject(FormBuilder);
    private readonly fin = new Subject<void>();
    readonly form = this.fb.group({
        habilitada: this.fb.nonNullable.control(false), bloqueada: this.fb.nonNullable.control(false),
        limiteCredito: this.fb.control<number | null>(null, [Validators.min(0)]),
        diasCredito: this.fb.control<number | null>(null, [Validators.min(0), Validators.pattern(/^\d+$/)])
    });
    limitarCredito = false;
    limitarDias = false;
    error = '';

    /** Separa enteros y centavos según formato argentino sin alterar el importe.
     * La fracción se presenta como superíndice; el nombre accesible conserva el monto completo.
     */
    get saldoPresentacion(): { entero: string; decimales: string; completo: string } {
        const importe = this.service.cliente.saldo;
        if (!Number.isFinite(importe)) return { entero: 'Saldo inválido', decimales: '', completo: 'Saldo inválido' };
        const formato = new Intl.NumberFormat('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        const partes = formato.formatToParts(importe);
        return {
            entero: '$ ' + partes.filter(p => ['minusSign', 'integer', 'group'].includes(p.type)).map(p => p.value).join(''),
            decimales: ',' + partes.find(p => p.type === 'fraction')!.value,
            completo: '$ ' + formato.format(importe)
        };
    }

    /** Permite habilitar también clientes históricos sin inventar saldo ni migrar
     * condicionPago. Solo deshabilitar requiere un saldo conocido igual a cero.
     */
    ngOnInit(): void {
        const cliente = this.service.cliente;
        const habilitada = FlagsUtils.tiene(cliente.datos ?? 0, FlagsCliente.CtaCte);
        this.form.setValue({ habilitada,
            bloqueada: FlagsUtils.tiene(cliente.datos ?? 0, FlagsCliente.CtaCteBloqueada),
            limiteCredito: cliente.limiteCredito || null, diasCredito: cliente.diasCredito || null }, { emitEvent: false });
        this.limitarCredito = (cliente.limiteCredito ?? 0) > 0;
        this.limitarDias = (cliente.diasCredito ?? 0) > 0;
        this.configurarLimite('limiteCredito', this.limitarCredito);
        this.configurarLimite('diasCredito', this.limitarDias);
        this.actualizarBloqueo();
        this.service.registrarForm('ctacte', this.form);
        this.form.controls.habilitada.valueChanges.pipe(takeUntil(this.fin)).subscribe(() => this.publicarFlags());
        this.form.controls.bloqueada.valueChanges.pipe(takeUntil(this.fin)).subscribe(() => this.publicarFlags());
        this.form.valueChanges.pipe(takeUntil(this.fin)).subscribe(() => {
            const valor = this.form.getRawValue();
            if (this.form.valid) this.service.actualizarCredito(valor.limiteCredito ?? 0, valor.diasCredito ?? 0);
        });
    }

    /** Cero significa sin restricción. Activar exige un valor positivo; desactivar
     * elimina la restricción y publica cero sin introducir campos persistidos nuevos.
     */
    configurarLimite(campo: 'limiteCredito' | 'diasCredito', habilitado: boolean): void {
        const control = this.form.controls[campo];
        if (campo === 'limiteCredito') this.limitarCredito = habilitado;
        else this.limitarDias = habilitado;
        control.setValidators(habilitado
            ? [Validators.required, Validators.min(campo === 'diasCredito' ? 1 : 0.01),
                ...(campo === 'diasCredito' ? [Validators.pattern(/^\d+$/)] : [])]
            : []);
        if (habilitado) control.enable();
        else {
            control.setValue(null, { emitEvent: false });
            control.disable();
        }
        control.updateValueAndValidity();
    }

    /** Solo una acción sobre los interruptores solicita cambiar flags.
     * Si se rechaza, restaura el estado real del servicio sin habilitar cuentas implícitamente.
     */
    private publicarFlags(): void {
        this.error = '';
        const valor = this.form.getRawValue();
        try {
            this.service.actualizarFlags(valor.habilitada, valor.bloqueada);
        } catch (error) {
            this.error = error instanceof Error ? error.message : 'No se pudo cambiar la cuenta corriente.';
            this.form.patchValue({
                habilitada: FlagsUtils.tiene(this.service.cliente.datos ?? 0, FlagsCliente.CtaCte),
                bloqueada: FlagsUtils.tiene(this.service.cliente.datos ?? 0, FlagsCliente.CtaCteBloqueada)
            }, { emitEvent: false });
        }
        this.actualizarBloqueo();
    }

    /** El bloqueo se edita únicamente si la cuenta está habilitada. */
    private actualizarBloqueo(): void {
        const control = this.form.controls.bloqueada;
        if (!this.form.controls.habilitada.value) {
            control.disable({ emitEvent: false });
            control.setValue(false, { emitEvent: false });
        } else control.enable({ emitEvent: false });
    }

    /** Libera suscripciones y registro al destruir la sección. */
    ngOnDestroy(): void {
        this.fin.next(); this.fin.complete(); this.service.desRegistrarForm('ctacte');
    }
}
