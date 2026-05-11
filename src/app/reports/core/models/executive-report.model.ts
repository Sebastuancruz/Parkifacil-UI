import { ReportMeta } from './report-meta.model';

/**
 * Modelo ExecutiveReportData - Datos para reporte ejecutivo
 * Para: Directores, Gerentes, Analistas Financieros
 */
export interface ExecutiveReportData {
  // Resumen de KPIs
  summary: {
    totalIngresos: number; // SUM(corte.total) donde cerrado
    totalTickets: number; // SUM(corte.cantidad)
    metrosActivos: number; // COUNT(DISTINCT metros con movimiento)
    ingresoPromedioPorMetro: number; // totalIngresos / metrosActivos
    variacionPorcentaje: number; // ((Actual - Anterior) / Anterior) * 100
    mejoraComparadoAlMes: 'positiva' | 'negativa' | 'neutral';
  };

  // Desglose diario (último 30 días máximo)
  desgloseDiario: DiaReporte[];

  // Mejores desempeños
  mejoresMetros: {
    alias: string;
    idParquimetro: number;
    ingresos: number;
    tickets: number;
    posicion: number;
  }[];

  // Alertas críticas para directores
  alertasCriticas: {
    tipo: 'caida_ingresos' | 'metro_bajo_rendimiento' | 'perdida_actividad' | 'discrepancia';
    severidad: 'critica' | 'advertencia' | 'informacion';
    mensaje: string;
    metroAlias?: string;
    percentaje?: number;
  }[];

  // Metadatos
  _meta: ReportMeta;
}

export interface DiaReporte {
  fecha: Date;
  ingresos: number;
  tickets: number;
  metrosUtilizados: number;
  ingresoPromedioPorMetro: number;
  variacionDiaria: number; // Comparado al día anterior
}
