/**
 * Modelo ReportFilters - Filtros comunes para ambos tipos de reportes
 */
export interface ReportFilters {
  // Filtros de fecha
  fechaInicio: Date;
  fechaFin: Date;
  
  // Filtros de parquímetro
  parquimetroIds?: number[]; // Si vacío = todos
  soloConMovimiento?: boolean; // Si true = excluye sin movimiento
  
  // Filtros de estado
  incluirAbiertos?: boolean; // Incluir cortes abiertos
  incluirAnulados?: boolean; // Incluir cortes anulados
  
  // Tipo de reporte
  tipoReporte: 'ejecutivo' | 'operativo';
}

/**
 * Rango de fechas predefinidos
 */
export enum DateRangePreset {
  LAST_7_DAYS = 'ultimos7dias',
  LAST_30_DAYS = 'ultimos30dias',
  LAST_90_DAYS = 'ultimos90dias',
  CURRENT_MONTH = 'meActual',
  LAST_MONTH = 'mesAnterior',
  CUSTOM = 'personalizado',
}
