import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { ApexOptions } from 'apexcharts';

@Injectable({
    providedIn: 'root'
})
export class ProjectsProgressService {
    private isBrowser: boolean;
    private chartInstance: any = null;

    constructor(@Inject(PLATFORM_ID) private platformId: any) {
        this.isBrowser = isPlatformBrowser(this.platformId);
    }

    async renderTotalesChart(totales: any, ventas: number, containerId: string = 'grafico-caja-chart'): Promise<void> {
        if (!this.isBrowser) return;

        try {
            const ApexCharts = (await import('apexcharts')).default;

            // 1. Destruir instancia previa de forma segura
            if (this.chartInstance) {
                this.chartInstance.destroy();
                this.chartInstance = null;
            }

            // Exactamente 7 claves (excluyendo 'movimientos')
            const claves = ['efectivo', 'debito', 'credito', 'transferencia', 'cheque', 'ctacte', 'billetera'];

            const etiquetas: Record<string, string> = {
                efectivo: 'Efectivo',
                debito: 'Débito',
                credito: 'Crédito',
                transferencia: 'Transferencia',
                cheque: 'Cheque',
                ctacte: 'Cta. Cte.',
                billetera: 'Billetera Virtual'
            };

            const seriesData: number[] = [];
            const labelsData: string[] = [];

            // 2. Garantizamos SIEMPRE 7 elementos en el array
            claves.forEach(key => {
                const valor = Number(totales?.[key]) || 0;
                let porcentaje = 0;

                if (ventas > 0) {
                    porcentaje = Number(((valor / ventas) * 100).toFixed(2));
                }

                seriesData.push(porcentaje);
                labelsData.push(etiquetas[key]);
            });

            console.log('[GraficoCaja] Datos para el gráfico (Porcentajes):', { seriesData, labelsData });

            // 3. Configuración dinámica del gráfico
            const options: ApexOptions = {
                series: seriesData,
                chart: {
                    type: 'donut',
                    height: 350,
                    toolbar: { show: false }
                },
                labels: labelsData,
                colors: ['#00cae3', '#0e7aee', '#796df6', '#28c76f', '#ff9f43', '#ea5455', '#7367f0'],
                legend: {
                    position: 'bottom',
                    fontSize: '14px',
                    labels: { colors: '#5e5f61' },
                    itemMargin: { horizontal: 12, vertical: 7 }
                },
                dataLabels: {
                    enabled: true,
                    // ✅ CORREGIDO: El tipo de 'val' ahora coincide con la definición de ApexCharts
                    formatter: (val: string | number | number[]) => {
                        const num = Array.isArray(val) ? val[0] : Number(val);
                        return isNaN(num) ? '0.00%' : `${num.toFixed(2)}%`;
                    },
                    style: {
                        fontSize: '12px',
                        colors: ['#fff']
                    }
                },
                tooltip: {
                    y: {
                        // ✅ CORREGIDO: El tipo de 'val' ahora coincide con la definición de ApexCharts
                        formatter: (val: string | number | number[]) => {
                            const num = Array.isArray(val) ? val[0] : Number(val);
                            return isNaN(num) ? '0.00%' : `${num.toFixed(2)}%`;
                        }
                    }
                },
                plotOptions: {
                    pie: {
                        donut: {
                            labels: {
                                show: true,
                                total: {
                                    show: true,
                                    label: 'Total Ventas',
                                    formatter: () => {
                                        return `$ ${Number(ventas).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`;
                                    }
                                }
                            }
                        }
                    }
                }
            };

            // 4. Renderizado con validación del contenedor DOM
            const container = document.querySelector(`#${containerId}`);
            if (container) {
                this.chartInstance = new ApexCharts(container, options);
                await this.chartInstance.render();
            } else {
                console.warn(`[GraficoCaja] Contenedor #${containerId} no encontrado en el DOM.`);
            }
        } catch (error) {
            console.error('[GraficoCaja] Error al cargar ApexCharts:', error);
        }
    }


    // Método de limpieza manual (útil para llamar desde ngOnDestroy del componente)
    destroyChart(): void {
        if (this.chartInstance) {
            this.chartInstance.destroy();
            this.chartInstance = null;
        }
    }
}