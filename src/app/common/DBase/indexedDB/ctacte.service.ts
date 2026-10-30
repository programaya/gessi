import { Injectable, inject } from '@angular/core';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { firstValueFrom } from 'rxjs';
import { Cliente } from '../Modelos/clientes.model';
import { Factura } from '../Modelos/factura.model';
import { CtaCtePago } from '../Modelos/ctacte-pago.model';
import { SyncService } from '../sync/sync.service';

export interface CtaCteMovimiento {
  id: string;
  clienteId: string;
  fecha: Date;
  concepto: string;
  tipo: 'factura' | 'pago';
  debe: number;
  haber: number;
  saldo: number;
  referencia?: string;
}
export interface CtaCteResumen {
  cliente: Cliente;
  facturado: number;
  cobrado: number;
  saldo: number;
  vencido: number;
  limite: number;
  disponible: number;
  movimientos: CtaCteMovimiento[];
}

@Injectable({ providedIn: 'root' })
export class CtaCteService {
  private db = inject(NgxIndexedDBService);
  private sync = inject(SyncService);

  // IMPORTANTE: adaptar aquí si Gessi usa un bit específico en cliente.datos.
  habilitado(cliente: Cliente): boolean {
    return cliente.activo !== false && cliente.condicionPago === 'credito';
  }

  async clientes(): Promise<Cliente[]> {
    return firstValueFrom(this.db.getAll<Cliente>('clientes'));
  }

  async facturas(): Promise<Factura[]> {
    return firstValueFrom(this.db.getAll<Factura>('factura'));
  }

  async pagos(): Promise<CtaCtePago[]> {
    return firstValueFrom(this.db.getAll<CtaCtePago>('ctacte_pagos'));
  }

  private numero(valor: unknown): number {
    const n = Number(valor);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }

  // Se considera a crédito una factura emitida que contenga pago de tipo 'ctacte'.
  // Si el flujo de facturación utiliza otra convención, ajustar esta función.
  private importeCredito(f: Factura): number {
    if (String(f.estado).toLowerCase() === 'anulada' || String(f.estado).toLowerCase() === 'borrador') return 0;
    const pagos = f.pagos || [];
    const tieneCta = pagos.some(p => ['ctacte', 'cuenta corriente', 'cuenta_corriente'].includes(String(p.tipo).toLowerCase()));
    if (!tieneCta) return 0;
    // Si existe una línea de pago ctacte, representa exactamente la parte financiada.
    return this.numero(pagos.filter(p => ['ctacte', 'cuenta corriente', 'cuenta_corriente'].includes(String(p.tipo).toLowerCase()))
      .reduce((a, p) => a + this.numero(p.monto), 0));
  }

  async registrarPago(clienteId: string, monto: number, medio: string, referencia = '', observaciones = ''): Promise<CtaCtePago> {
    const cliente = (await this.clientes()).find(c => c.id === clienteId);
    if (!cliente || !this.habilitado(cliente)) throw new Error('El cliente no está habilitado para cuenta corriente.');
    const importe = this.numero(monto);
    if (!Number.isFinite(monto) || importe <= 0) throw new Error('El pago debe ser mayor que cero.');
    const resumen = await this.resumenCliente(clienteId);
    if (importe > resumen.saldo + 0.001) throw new Error('El pago supera el saldo deudor.');
    const nuevo: CtaCtePago = this.sync.preparaParaSync({
      id: crypto.randomUUID(), clienteId, fecha: new Date().toISOString(), monto: importe,
      medio, referencia: referencia.trim(), observaciones: observaciones.trim(), anulado: false
    } as CtaCtePago);
    await firstValueFrom(this.db.add('ctacte_pagos', nuevo));
    return nuevo;
  }

  async resumenCliente(clienteId: string, facturas?: Factura[], pagos?: CtaCtePago[], clientes?: Cliente[]): Promise<CtaCteResumen> {
    const cs = clientes ?? await this.clientes();
    const cliente = cs.find(c => c.id === clienteId);
    if (!cliente) throw new Error('Cliente inexistente.');
    const fs = facturas ?? await this.facturas();
    const ps = pagos ?? await this.pagos();
    const movimientos: CtaCteMovimiento[] = [];
    let vencido = 0;
    const hoy = new Date();
    for (const f of fs.filter(x => x.cliente?.id === clienteId)) {
      const debe = this.importeCredito(f);
      if (!debe) continue;
      const fecha = new Date(f.fecha);
      if (!Number.isFinite(fecha.getTime())) continue;
      const dias = Math.max(0, Number(cliente.diasCredito) || 0);
      const vence = new Date(fecha.getTime() + dias * 86400000);
      if (vence < hoy) vencido += debe; // vencimiento aproximado, no asignación de cobros por factura
      movimientos.push({ id: `f-${f.id}`, clienteId, fecha, concepto: `Factura ${f.puntoVenta}-${f.numero}`,
        tipo: 'factura', debe, haber: 0, saldo: 0, referencia: f.id });
    }
    for (const p of ps.filter(x => x.clienteId === clienteId && !x.anulado)) {
      const fecha = new Date(p.fecha);
      if (!Number.isFinite(fecha.getTime())) continue;
      movimientos.push({ id: `p-${p.id}`, clienteId, fecha, concepto: `Pago - ${p.medio}`,
        tipo: 'pago', debe: 0, haber: this.numero(p.monto), saldo: 0, referencia: p.referencia });
    }
    movimientos.sort((a, b) => a.fecha.getTime() - b.fecha.getTime() || a.id.localeCompare(b.id));
    let saldo = 0;
    for (const m of movimientos) { saldo = this.numero(saldo + m.debe - m.haber); m.saldo = saldo; }
    const facturado = this.numero(movimientos.reduce((s, m) => s + m.debe, 0));
    const cobrado = this.numero(movimientos.reduce((s, m) => s + m.haber, 0));
    const limite = this.numero(cliente.limiteCredito);
    // Sin imputación por factura, los pagos se aplican a la deuda más antigua a efectos del vencimiento agregado.
    vencido = Math.max(0, this.numero(vencido - cobrado));
    return { cliente, facturado, cobrado, saldo, vencido, limite, disponible: this.numero(limite - Math.max(0, saldo)), movimientos };
  }

  async resumenes(): Promise<CtaCteResumen[]> {
    const [cs, fs, ps] = await Promise.all([this.clientes(), this.facturas(), this.pagos()]);
    return Promise.all(cs.filter(c => this.habilitado(c)).map(c => this.resumenCliente(c.id, fs, ps, cs)));
  }
}
