/**
 * Modelo ValidationAlert - Alertas de validación operativa
 */
export interface ValidationAlert {
  id?: string; // Generado al crear
  tipo: 
    | 'corte_abierto_24h'
    | 'sin_importes'
    | 'discrepancia_total'
    | 'sin_movimiento_48h'
    | 'actividad_fuera_horario'
    | 'hora_invalida'
    | 'duplicados'
    | 'monto_inusual';
  
  severidad: 'critica' | 'advertencia' | 'informacion';
  
  idCorte: number;
  idParquimetro?: number;
  metroAlias?: string;
  
  mensaje: string; // Descripción en español
  detalles?: string; // Información adicional
  
  sugerencia?: string; // Acción recomendada
  
  fechaDeteccion: Date;
  resuelto?: boolean;
  fechaResolucion?: Date;
  usuarioResolucion?: string;
  notaResolucion?: string;
}

/**
 * Tipo de severidad para alertas
 */
export enum AlertSeverity {
  CRITICAL = 'critica',
  WARNING = 'advertencia',
  INFO = 'informacion',
}

/**
 * Tipo de alerta para clasificación
 */
export enum AlertType {
  OPEN_CUT_24H = 'corte_abierto_24h',
  NO_IMPORTES = 'sin_importes',
  DISCREPANCY = 'discrepancia_total',
  NO_MOVEMENT_48H = 'sin_movimiento_48h',
  OFF_HOURS_ACTIVITY = 'actividad_fuera_horario',
  INVALID_TIME = 'hora_invalida',
  DUPLICATES = 'duplicados',
  UNUSUAL_AMOUNT = 'monto_inusual',
}
