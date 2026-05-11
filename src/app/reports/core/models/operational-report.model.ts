import { ReportMeta } from './report-meta.model';
import { Corte } from './corte.model';
import { Importe } from './importe.model';
import { ValidationAlert } from './validation-alert.model';

/**
 * Modelo OperationalReportData - Datos para reporte operativo
 * Para: Supervisores, Técnicos, Auditores
 */
export interface OperationalReportData {
  // Resumen general
  summary: {
    totalCortes: number;
    cortesAbiertos: number;
    cortesCerrados: number;
    totalIngresos: number;
    totalTickets: number;
    rangoFechas: {
      inicio: Date;
      fin: Date;
    };
  };

  // Detalles de cada corte (con paginación)
  detalles: CorteOperativo[];

  // Alertas de validación (clasificadas por severidad)
  alertasValidacion: ValidationAlert[];

  // Estadísticas de validación
  estadisticasValidacion: {
    totalAlertasCriticas: number;
    totalAdvertencias: number;
    totalInfo: number;
    tasaValidacion: number; // Porcentaje de cortes sin alertas críticas
  };

  // Incidencias detectadas
  incidencias: {
    cortesAbiertos24h: number;
    sinImportes: number;
    conDiscrepancia: number;
    sinMovimiento48h: number;
    actividad_fuera_horario: number;
  };

  // Metadatos
  _meta: ReportMeta;
}

export interface CorteOperativo {
  id: number;
  idParquimetro: number;
  alias: string;
  location?: string;
  zona?: string;
  fechaCorte: Date;
  fechaCierre?: Date;
  estado: 'abierto' | 'cerrado' | 'anulado';
  totalIngresos: number;
  cantidad: number;
  usuarioResponsable?: string;
  
  // Importes desglosados
  importes: Importe[];
  
  // Validaciones específicas de este corte
  validacionesLocales: ValidationAlert[];
  
  // Discrepancia entre total y suma de importes
  discrepancia?: {
    esperado: number;
    actual: number;
    diferencia: number;
    porcentaje: number;
  };
  
  // Horas desde que se abrió (si abierto)
  horasAbierto?: number;
  
  // Flag de anomalía detectada
  tieneAnomalia?: boolean;
}
