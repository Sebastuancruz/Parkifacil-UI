import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { CorteOperativo, DiscrepanciaAnalisis } from '../../models/operational-report.models';

/**
 * DiscrepanciesComponent
 * 
 * Componente para análisis detallado de discrepancias
 * Incluye:
 * - Tabla de discrepancias
 * - Análisis por severidad
 * - Resolución de discrepancias
 * - Gráfico de histograma
 */
@Component({
  selector: 'app-discrepancies',
  templateUrl: './discrepancies.component.html',
  styleUrls: ['./discrepancies.component.scss']
})
export class DiscrepanciesComponent implements OnInit, OnChanges {

  @Input() cortes: CorteOperativo[] = [];

  discrepancias: DiscrepanciaAnalisis[] = [];
  filteredDiscrepancias: DiscrepanciaAnalisis[] = [];

  // Estadísticas
  totalDiscrepancias = 0;
  discrepanciasPorSeveridad = {
    critica: 0,
    alta: 0,
    media: 0,
    baja: 0
  };

  discrepanciasChartData: any;
  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          boxWidth: 24,
          boxHeight: 4,
          useBorderRadius: false,
          color: '#6b7280',
          padding: 20
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: '#e8edf4'
        },
        ticks: {
          color: '#6b7280'
        }
      },
      y: {
        beginAtZero: true,
        suggestedMax: 1,
        grid: {
          color: '#e8edf4'
        },
        ticks: {
          color: '#94a3b8',
          stepSize: 0.2
        }
      }
    }
  };

  constructor() { }

  ngOnInit(): void {
    this.processDiscrepancies();
    this.initializeChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['cortes']) {
      this.processDiscrepancies();
      this.initializeChart();
    }
  }

  /**
   * Procesa las discrepancias de los cortes
   */
  private processDiscrepancies(): void {
    this.discrepancias = [];
    this.discrepanciasPorSeveridad = {
      critica: 0,
      alta: 0,
      media: 0,
      baja: 0
    };

    this.cortes.forEach(corte => {
      if (corte.discrepancia) {
        const severidad = this.calculateSeverity(corte.discrepancia.porcentaje);
        
        const discrepancia: DiscrepanciaAnalisis = {
          id: corte.id,
          corteId: corte.id,
          alias: corte.alias,
          zona: corte.zona,
          fechaCorte: corte.fechaCorte,
          diferencia: corte.discrepancia.cantidad,
          porcentaje: corte.discrepancia.porcentaje,
          causa: this.identifyCause(corte),
          severidad: severidad,
          estado: 'sin_revisar',
          resuelta: false
        };

        this.discrepancias.push(discrepancia);
        this.discrepanciasPorSeveridad[severidad]++;
      }
    });

    this.totalDiscrepancias = this.discrepancias.length;
    this.applyFilters();
  }

  /**
   * Calcula la severidad basada en el porcentaje
   */
  private calculateSeverity(porcentaje: number): 'critica' | 'alta' | 'media' | 'baja' {
    if (porcentaje > 5) return 'critica';
    if (porcentaje > 2) return 'alta';
    if (porcentaje > 1) return 'media';
    return 'baja';
  }

  /**
   * Identifica la causa probable de la discrepancia
   */
  private identifyCause(corte: CorteOperativo): string {
    if (!corte.discrepancia) return 'Desconocida';
    
    const porcentaje = corte.discrepancia.porcentaje;
    
    if (porcentaje > 5) {
      return 'Posible error en conteo de dinero';
    }
    if (porcentaje > 2) {
      return 'Discrepancia en denominaciones';
    }
    if (porcentaje > 1) {
      return 'Diferencia menor en conteo';
    }
    return 'Variación mínima';
  }

  /**
   * Inicializa el gráfico de discrepancias
   */
  private initializeChart(): void {
    const severidadCount = this.getSeveridadCount(this.filteredDiscrepancias);

    this.discrepanciasChartData = {
      labels: ['Crítica', 'Alta', 'Media', 'Baja'],
      datasets: [
        {
          data: [
            severidadCount.critica,
            severidadCount.alta,
            severidadCount.media,
            severidadCount.baja
          ],
          label: 'Discrepancias',
          backgroundColor: ['#ff4d3a', '#ff8a24', '#ffc43a', '#45b36b'],
          borderColor: ['#ff4d3a', '#ff8a24', '#ffc43a', '#45b36b'],
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 46
        }
      ]
    };
  }

  /**
   * Sin filtros manuales: muestra todas las discrepancias
   */
  applyFilters(): void {
    this.filteredDiscrepancias = [...this.discrepancias];

    this.initializeChart();
  }

  private getSeveridadCount(discrepancias: DiscrepanciaAnalisis[]): { critica: number; alta: number; media: number; baja: number } {
    return discrepancias.reduce(
      (acc, discrepancia) => {
        acc[discrepancia.severidad]++;
        return acc;
      },
      { critica: 0, alta: 0, media: 0, baja: 0 }
    );
  }

  /**
   * Obtiene el color de severidad
   */
  getSeverityColor(severidad: string): string {
    switch (severidad) {
      case 'critica':
        return '#F44336';
      case 'alta':
        return '#FF9800';
      case 'media':
        return '#FFC107';
      case 'baja':
        return '#4CAF50';
      default:
        return '#999';
    }
  }

  /**
   * Obtiene el ícono de severidad
   */
  getSeverityIcon(severidad: string): string {
    switch (severidad) {
      case 'critica':
        return 'pi-exclamation-circle';
      case 'alta':
        return 'pi-exclamation-triangle';
      case 'media':
        return 'pi-info-circle';
      case 'baja':
        return 'pi-check-circle';
      default:
        return 'pi-info-circle';
    }
  }

  /**
   * Obtiene el ícono de estado
   */
  getStateIcon(estado: string): string {
    switch (estado) {
      case 'sin_revisar':
        return 'pi-clock';
      case 'revisada':
        return 'pi-eye';
      case 'resuelta':
        return 'pi-check';
      case 'pendiente':
        return 'pi-hourglass';
      default:
        return 'pi-info-circle';
    }
  }

  /**
   * Marca una discrepancia como resuelta
   */
  resolveDiscrepancy(discrepancia: DiscrepanciaAnalisis): void {
    discrepancia.estado = 'resuelta';
    discrepancia.resuelta = true;
  }

  /**
   * Genera reporte de discrepancias
   */
  generateReport(): void {
    const reportData = this.filteredDiscrepancias.map(d => ({
      parquimetro: d.alias,
      zona: d.zona,
      diferencia: d.diferencia,
      porcentaje: d.porcentaje.toFixed(2) + '%',
      severidad: d.severidad,
      causa: d.causa,
      estado: d.estado
    }));

    console.log('Reporte de discrepancias:', reportData);
    // Aquí iría la lógica de descarga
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
   * Formatea fecha
   */
  formatDate(date: Date): string {
    return new Intl.DateTimeFormat('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  }
}
