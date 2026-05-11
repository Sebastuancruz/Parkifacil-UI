import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CorteOperativo, FiltrosReporte, TrendData } from '../../models/operational-report.models';

/**
 * TrendChartComponent
 * 
 * Componente para visualización de tendencias
 * Incluye:
 * - Gráficos de línea de ingresos
 * - Comparación de períodos
 * - Análisis por zona
 * - Exportación de datos
 */
@Component({
  selector: 'app-trend-chart',
  templateUrl: './trend-chart.component.html',
  styleUrls: ['./trend-chart.component.scss']
})
export class TrendChartComponent implements OnInit, OnChanges {

  @Input() cortes: CorteOperativo[] = [];
  @Input() filtros: FiltrosReporte = {};

  // Datos de tendencias
  trendData: TrendData[] = [];
  lineChartData: unknown;
  dailyChartData: unknown;
  zoneChartData: unknown;

  // Opciones de gráficos
  lineChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: number | string) {
            return '$' + value.toLocaleString();
          }
        }
      }
    }
  };

  barChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const
      }
    }
  };

  // Estado
  selectedZone: string = '';
  selectedPeriod: string = 'daily';
  comparationMode = false;

  zonas: Array<{ label: string; value: string }> = [];
  periodOptions = [
    { label: 'Diario', value: 'daily' },
    { label: 'Semanal', value: 'weekly' },
    { label: 'Mensual', value: 'monthly' }
  ];

  constructor() { }

  ngOnInit(): void {
    this.rebuildTrendView();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['cortes']) {
      this.rebuildTrendView();
    }
  }

  /**
   * Procesa los datos de tendencias
   */
  private processTrendData(): void {
    const closedCuts = this.getClosedCutsInSelectedRange();

    // Agrupar cortes por fecha
    const groupedByDate: { [key: string]: CorteOperativo[] } = {};

    closedCuts.forEach(corte => {
      const dateKey = this.formatDateKey(corte.fechaCorte);
      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = [];
      }
      groupedByDate[dateKey].push(corte);
    });

    // Calcular tendencias
    this.trendData = Object.entries(groupedByDate).map(([date, cortesList]) => {
      const totalIngresos = cortesList.reduce((sum, c) => sum + c.totalIngresos, 0);
      const cantidad = cortesList.length;
      
      return {
        fecha: new Date(date + 'T00:00:00'), // T00:00:00 sin Z → hora local, evita desfase UTC
        ingresos: totalIngresos,
        cantidad: cantidad,
        promedio: totalIngresos / cantidad
      };
    });

    // Ordenar por fecha
    this.trendData.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());

    // Extraer zonas únicas
    const zonasSet = new Set(closedCuts.map(c => c.zona).filter(Boolean));
    this.zonas = Array.from(zonasSet).map(z => ({ label: z, value: z }));
  }

  /**
   * Inicializa los gráficos
   */
  private initializeCharts(): void {
    this.updateLineChart();
    this.updateZoneChart();
  }

  /**
   * Actualiza el gráfico de línea
   */
  private updateLineChart(): void {
    const labels = this.trendData.map(d => this.formatDateDisplay(d.fecha));
    const ingresoData = this.trendData.map(d => d.ingresos);

    this.lineChartData = {
      labels: labels,
      datasets: [
        {
          label: 'Ingresos Totales',
          data: ingresoData,
          borderColor: '#0099CC',
          backgroundColor: 'rgba(0, 153, 204, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#0099CC',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }
      ]
    };
  }

  /**
   * Actualiza el gráfico por zonas
   */
  private updateZoneChart(): void {
    const closedCuts = this.getClosedCuts();
    const groupedByZone: { [key: string]: number } = {};

    closedCuts.forEach(corte => {
      const zone = corte.zona || 'Sin zona';
      if (!groupedByZone[zone]) {
        groupedByZone[zone] = 0;
      }
      groupedByZone[zone] += corte.totalIngresos;
    });

    const zones = Object.keys(groupedByZone);
    const data = Object.values(groupedByZone);
    const colors = ['#0099CC', '#F5A623', '#4CAF50', '#FF9800', '#9C27B0'];

    this.zoneChartData = {
      labels: zones,
      datasets: [
        {
          label: 'Ingresos por Zona',
          data: data,
          backgroundColor: colors.slice(0, zones.length),
          borderColor: '#fff',
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Actualiza el gráfico de comparación diaria
   */
  private updateDailyChart(): void {
    const labels = this.trendData.map(d => this.formatDateDisplay(d.fecha));
    const cantidadData = this.trendData.map(d => d.cantidad);

    this.dailyChartData = {
      labels: labels,
      datasets: [
        {
          label: 'Cantidad de Cortes',
          data: cantidadData,
          backgroundColor: 'rgba(76, 175, 80, 0.6)',
          borderColor: '#4CAF50',
          borderWidth: 2,
          borderRadius: 4
        }
      ]
    };
  }

  /**
   * Cambia el período seleccionado
   */
  onPeriodChange(): void {
    this.updateLineChart();
    this.updateDailyChart();
  }

  /**
   * Cambia la zona seleccionada
   */
  onZoneChange(): void {
    if (this.selectedZone) {
      this.updateZoneChart();
    } else {
      this.updateZoneChart();
    }
  }

  /**
   * Alterna modo de comparación
   */
  toggleComparation(): void {
    this.comparationMode = !this.comparationMode;
  }

  /**
   * Exporta datos de tendencias
   */
  exportTrendData(): void {
    // Aquí iría la lógica de descarga
  }

  private rebuildTrendView(): void {
    this.processTrendData();
    this.initializeCharts();
  }

  private getClosedCuts(): CorteOperativo[] {
    return (this.cortes || []).filter(c => c.estado === 'cerrado');
  }

  private getClosedCutsInSelectedRange(): CorteOperativo[] {
    const closedCuts = this.getClosedCuts();
    const start = this.startOfDay(this.filtros?.fechaInicio);
    const end = this.endOfDay(this.filtros?.fechaFin);

    if (!start && !end) {
      return closedCuts;
    }

    return closedCuts.filter((cut) => {
      const cutDate = new Date(cut.fechaCorte);
      if (Number.isNaN(cutDate.getTime())) {
        return false;
      }

      if (start && cutDate < start) {
        return false;
      }
      if (end && cutDate > end) {
        return false;
      }
      return true;
    });
  }

  private startOfDay(value?: Date): Date | null {
    if (!value) {
      return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private endOfDay(value?: Date): Date | null {
    if (!value) {
      return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    date.setHours(23, 59, 59, 999);
    return date;
  }

  /**
   * Formatea la clave de fecha (YYYY-MM-DD)
   */
  private formatDateKey(date: Date): string {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  }

  /**
   * Formatea fecha para mostrar
   */
  private formatDateDisplay(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      month: 'short',
      day: 'numeric'
    }).format(date);
  }

  /**
   * Formatea moneda
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  /**
   * Calcula el total de ingresos
   */
  getTotalIngresos(): number {
    return this.trendData.reduce((sum, d) => sum + d.ingresos, 0);
  }

  /**
   * Calcula el promedio de ingresos
   */
  getPromedioIngresos(): number {
    if (this.trendData.length === 0) return 0;
    return this.getTotalIngresos() / this.trendData.length;
  }

  /**
   * Calcula la tendencia (positiva/negativa)
   */
  getTendencia(): string {
    if (this.trendData.length < 2) return 'neutral';
    
    const primeros = this.trendData.slice(0, Math.ceil(this.trendData.length / 2));
    const ultimos = this.trendData.slice(Math.ceil(this.trendData.length / 2));

    const promedioPrimeros = primeros.reduce((sum, d) => sum + d.ingresos, 0) / primeros.length;
    const promedioUltimos = ultimos.reduce((sum, d) => sum + d.ingresos, 0) / ultimos.length;

    if (promedioUltimos > promedioPrimeros) return 'positiva';
    if (promedioUltimos < promedioPrimeros) return 'negativa';
    return 'neutral';
  }
}
