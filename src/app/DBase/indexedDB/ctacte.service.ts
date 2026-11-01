/** Consultas del historial comercial y cobros heredados. El saldo vigente
 * se guarda en Clientes; muestra diferencias históricas como apertura informativa. */
import { Injectable, inject } from '@angular/core';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { firstValueFrom } from 'rxjs';
import { Cliente } from '../Modelos/clientes.model';
import { Factura } from '../Modelos/factura.model';
import { CtaCte } from '../Modelos/ctacte.model';
import { FacturaSaldoService, esPagoCtaCte, centavos } from './factura-saldo.service';
import { FlagsCliente } from '../../common/flags/flags-cliente';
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
  private movimientosSaldo = inject(FacturaSaldoService);
  private db = inject(NgxIndexedDBService);
  private sync = inject(SyncService);

  /** La visibilidad de la cuenta depende del flag, no de condicionPago histórico. */
  habilitado(cliente: Cliente): boolean {
    return !!(cliente.datos & FlagsCliente.CtaCte);
  }

  async clientes(): Promise<Cliente[]> {
    return firstValueFrom(this.db.getAll<Cliente>('clientes'));
  }

  async facturas(): Promise<Factura[]> {
    return firstValueFrom(this.db.getAll<Factura>('factura'));
  }

  async pagos(): Promise<CtaCte[]> {
    return firstValueFrom(this.db.getAll<CtaCte>('ctacte'));
  }

  private numero(valor: unknown): number {
    const n = Number(valor);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }

  /** Obtiene solamente la porción financiada, reconociendo medios históricos. */
  private importeCredito(f: Factura): number {
    if (String(f.estado).toLowerCase() === 'anulada' || String(f.estado).toLowerCase() === 'borrador') return 0;
    const pagos = f.pagos || [];
    const tieneCta = pagos.some(p => esPagoCtaCte(p.tipo));
    if (!tieneCta) return 0;
    // Si existe una línea de pago ctacte, representa exactamente la parte financiada.
    return this.numero(pagos.filter(p => esPagoCtaCte(p.tipo))
      .reduce((a, p) => a + this.numero(p.monto), 0));
  }

  /** Registra un cobro sin impedirlo por bloqueo comercial; confirma saldo atómicamente. */
  async registrarPago(clienteId: string, monto: number, medio: string, referencia = '', observaciones = ''): Promise<CtaCte> {
    const cliente = (await this.clientes()).find(c => c.id === clienteId);
    if (!cliente || !this.habilitado(cliente)) throw new Error('El cliente no está habilitado para cuenta corriente.');
    const importe = this.numero(monto);
    if (!Number.isFinite(monto) || importe <= 0) throw new Error('El pago debe ser mayor que cero.');
    const resumen = await this.resumenCliente(clienteId);
    if (importe > resumen.saldo + 0.001) throw new Error('El pago supera el saldo deudor.');
    const nuevo: CtaCte = this.sync.preparaParaSync({
      id: crypto.randomUUID(), clienteId, fecha: new Date().toISOString(), monto: importe,
      medio, referencia: referencia.trim(), observaciones: observaciones.trim(), anulado: false
    } as CtaCte);
    await this.movimientosSaldo.guardarCobro(nuevo);
    return nuevo;
  }

  /** Compone compras totales y pagos inmediatos; reconcilia la apertura con saldo persistido. */
  async resumenCliente(clienteId: string, facturas?: Factura[], pagos?: CtaCte[], clientes?: Cliente[]): Promise<CtaCteResumen> {
    const cs = clientes ?? await this.clientes();
    const cliente = cs.find(c => c.id === clienteId);
    if (!cliente) throw new Error('Cliente inexistente.');
    const fs = facturas ?? await this.facturas();
    const ps = pagos ?? await this.pagos();
    const movimientos: CtaCteMovimiento[] = [];
    let vencido = 0;
    for (const f of fs.filter(x => x.cliente?.id === clienteId && String(x.docTipo).startsWith('F'))) {
      if (['anulada', 'borrador'].includes(String(f.estado).toLowerCase())) continue;
      const credito = this.importeCredito(f);
      const debe = centavos(f.totales.total) / 100;
      const haber = (centavos(debe) - centavos(credito)) / 100;
      if (!debe) continue;
      const fecha = new Date(f.fecha);
      if (!Number.isFinite(fecha.getTime())) continue;
      // No se infiere mora: falta definir fecha base de cobros históricos.
      movimientos.push({
        id: `f-${f.id}`, clienteId, fecha, concepto: `Factura ${f.puntoVenta}-${f.numero}`,
        tipo: 'factura', debe, haber, saldo: 0, referencia: f.id
      });
    }
    for (const p of ps.filter(x => x.clienteId === clienteId && !x.anulado)) {
      const fecha = new Date(p.fecha);
      if (!Number.isFinite(fecha.getTime())) continue;
      movimientos.push({
        id: `p-${p.id}`, clienteId, fecha, concepto: `Pago - ${p.medio}`,
        tipo: 'pago', debe: 0, haber: this.numero(p.monto), saldo: 0, referencia: p.referencia
      });
    }
    movimientos.sort((a, b) => a.fecha.getTime() - b.fecha.getTime() || a.id.localeCompare(b.id));
    const variacion = movimientos.reduce((s, m) => s + centavos(m.debe) - centavos(m.haber), 0);
    // Se conserva la diferencia histórica como apertura informativa, nunca como ajuste persistido.
    const inicial = (centavos(cliente.saldo) - variacion) / 100;
    let saldo = inicial;
    for (const m of movimientos) { saldo = this.numero(saldo + m.debe - m.haber); m.saldo = saldo; }
    const facturado = this.numero(movimientos.reduce((s, m) => s + m.debe, 0));
    const cobrado = this.numero(movimientos.reduce((s, m) => s + m.haber, 0));
    if (inicial !== 0) movimientos.unshift({
      id: 'saldo-inicial', clienteId, fecha: movimientos[0]?.fecha ?? new Date(),
      concepto: 'Saldo inicial / diferencia histórica sin conciliar', tipo: 'factura',
      debe: Math.max(0, inicial), haber: Math.max(0, -inicial), saldo: inicial
    });
    const limite = this.numero(cliente.limiteCredito);
    // Mora pendiente de diseño: no se calculan alertas desde fechas de factura.
    return { cliente, facturado, cobrado, saldo, vencido, limite, disponible: this.numero(limite - Math.max(0, saldo)), movimientos };
  }

  /** Carga datos una vez para resumir las cuentas habilitadas. */
  async resumenes(): Promise<CtaCteResumen[]> {
    const [cs, fs, ps] = await Promise.all([this.clientes(), this.facturas(), this.pagos()]);
    return Promise.all(cs.filter(c => this.habilitado(c)).map(c => this.resumenCliente(c.id, fs, ps, cs)));
  }
}
