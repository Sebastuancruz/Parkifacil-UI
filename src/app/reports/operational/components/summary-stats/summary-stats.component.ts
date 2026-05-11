import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CorteOperativo, ResumenEstadistico } from '../../models/operational-report.models';

interface ChartDataset {
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  label?: string;
}

interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

/**
 * SummaryStatsComponent
 * 
 * Componente para mostrar estadísticas resumidas
 * Incluye:
 * - KPIs principales
 * - Distribución por estado
 * - Análisis de discrepancias
 * - Gráficos de distribución
 */
@Component({
  selector: 'app-summary-stats',
  templateUrl: './summary-stats.component.html',
  styleUrls: ['./summary-stats.component.scss']
})
export class SummaryStatsComponent implements OnInit, OnChanges {

  @Input() estadisticas: ResumenEstadistico = {};
  @Input() cortes: CorteOperativo[] = [];
  @Output() viewDetails = new EventEmitter<void>();

  // Datos para gráficos
  estadoChartData: ChartData | null = null;
  zonaChartData: ChartData | null = null;
  discrepanciaChartData: ChartData | null = null;
  rows: Array<{ estado: string; cantidad: number; clase: string; porcentaje: number }> = [];

  // Opciones de gráficos
  chartOptions = {
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 15,
          font: { size: 12 }
        }
      }
    }
  };

  constructor() { }

  ngOnInit(): void {
    this.updateRows();
    this.initializeCharts();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['estadisticas'] || changes['cortes']) {
      this.updateRows();
      this.initializeCharts();
    }
  }

  private updateRows(): void {
    const cerrados = this.estadisticas.cortesCerrados || 0;
    const abiertos = this.estadisticas.cortesAbiertos || 0;
    const anulados = this.estadisticas.cortesAnulados || 0;

    this.rows = [
      { estado: 'Cerrados', cantidad: cerrados, clase: 'success', porcentaje: this.getPorcentaje(cerrados) },
      { estado: 'Abiertos', cantidad: abiertos, clase: 'warning', porcentaje: this.getPorcentaje(abiertos) },
      { estado: 'Anulados', cantidad: anulados, clase: 'danger', porcentaje: this.getPorcentaje(anulados) }
    ];
  }

  /**
   * Inicializa los datos de los gráficos
   */
  private initializeCharts(): void {
    this.initializeEstadoChart();
    this.initializeZonaChart();
    this.initializeDiscrepanciaChart();
  }

  /**
   * Inicializa gráfico de estados
   */
  private initializeEstadoChart(): void {
    const porEstado = this.estadisticas.porEstado || { abierto: 0, cerrado: 0, anulado: 0 };
    
    this.estadoChartData = {
      labels: ['Abiertos', 'Cerrados', 'Anulados'],
      datasets: [
        {
          data: [porEstado.abierto, porEstado.cerrado, porEstado.anulado],
          backgroundColor: ['#FF9800', '#4CAF50', '#F44336'],
          borderColor: ['#fff', '#fff', '#fff'],
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Inicializa gráfico de zonas
   */
  private initializeZonaChart(): void {
    const porZona = this.estadisticas.porZona || {};
    const labels = Object.keys(porZona);
    const data = Object.values(porZona);
    const colors = ['#0099CC', '#F5A623', '#4CAF50', '#FF9800', '#9C27B0'];

    this.zonaChartData = {
      labels: labels.map(z => this.capitalize(z)),
      datasets: [
        {
          data: data,
          backgroundColor: colors.slice(0, labels.length),
          borderColor: '#fff',
          borderWidth: 2
        }
      ]
    };
  }

  /**
   * Inicializa gráfico de discrepancias
   */
  private initializeDiscrepanciaChart(): void {
    const cortesConDiscrepancia = this.cortes.filter(c => c.discrepancia).length;
    const corteSinDiscrepancia = this.cortes.length - cortesConDiscrepancia;

    this.discrepanciaChartData = {
      labels: ['Con Discrepancia', 'Sin Discrepancia'],
      datasets: [
        {
          data: [cortesConDiscrepancia, corteSinDiscrepancia],
          backgroundColor: ['#F44336', '#4CAF50'],
          borderColor: ['#fff', '#fff'],
          borderWidth: 2
        }
      ]
    };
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
    }).format(amount || 0);
  }

  /**
   * Capitaliza texto
   */
  capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /**
   * Obtiene la severidad del porcentaje de discrepancia
   */
  getDiscrepanciaSeverity(porcentaje?: number): string {
    if (!porcentaje) return 'success';
    if (porcentaje > 5) return 'danger';
    if (porcentaje > 2) return 'warning';
    return 'success';
  }

  /**
   * Obtiene color de severidad
   */
  getSeverityColor(severidad: string): string {
    switch (severidad) {
      case 'danger':
        return '#F44336';
      case 'warning':
        return '#FF9800';
      case 'success':
        return '#4CAF50';
      default:
        return '#0099CC';
    }
  }

  onViewDetails(): void {
    this.viewDetails.emit();
  }

  get totalCortes(): number {
    return this.estadisticas.totalCortes || 0;
  }

  get cortesCerrados(): number {
    return this.estadisticas.cortesCerrados || 0;
  }

  get cortesAbiertos(): number {
    return this.estadisticas.cortesAbiertos || 0;
  }

  get cortesEliminados(): number {
    return this.estadisticas.cortesAnulados || 0;
  }

  get totalIngresosGeneral(): number {
    return this.estadisticas.totalIngresos || 0;
  }

  get totalIngresosCerrados(): number {
    return this.cortes
      .filter(corte => corte.estado === 'cerrado')
      .reduce((acc, corte) => acc + (corte.totalIngresos || 0), 0);
  }

  get promedioIngresosCerrados(): number {
    if (!this.cortesCerrados) {
      return 0;
    }

    return this.totalIngresosCerrados / this.cortesCerrados;
  }

  get cortesCerradosConDiscrepancia(): number {
    return this.cortes.filter(corte => corte.estado === 'cerrado' && !!corte.discrepancia).length;
  }

  get porcentajeDiscrepanciaCerrados(): number {
    if (!this.cortesCerrados) {
      return 0;
    }

    return (this.cortesCerradosConDiscrepancia / this.cortesCerrados) * 100;
  }

  private getPorcentaje(cantidad: number): number {
    const total = this.estadisticas.totalCortes || 0;
    if (!total) {
      return 0;
    }

    return Number(((cantidad / total) * 100).toFixed(1));
  }
}
