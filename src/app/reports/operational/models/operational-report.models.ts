/**
 * Modelos para el Reporte Operativo
 */

/**
 * Modelo de Corte Operativo
 */
export interface CorteOperativo {
  id: number;
  alias: string;
  zona?: string;
  fechaCorte: Date;
  fechaCierre?: Date;
  estado: 'abierto' | 'cerrado' | 'anulado';
  totalIngresos: number;
  cantidad: number;
  horasAbierto?: number;
  usuarioResponsable?: string;
  
  // Desglose de importes
  importes?: Importe[];
  
  // Discrepancias
  discrepancia?: {
    cantidad: number;
    porcentaje: number;
    descripcion?: string;
  };
  
  // Validaciones
  validacionesLocales?: ValidacionLocal[];
  
  // Auditoría
  creadoEn?: Date;
  creadoPor?: string;
  modificadoEn?: Date;
  modificadoPor?: string;
}

/**
 * Modelo de Importe en Corte
 */
export interface Importe {
  id?: number;
  denominacion: string;
  cantidad: number;
  monto: number;
  total: number;
  tipo?: 'moneda' | 'billete';
}

/**
 * Modelo de Validación Local
 */
export interface ValidacionLocal {
  id?: number;
  codigo: string;
  mensaje: string;
  severidad: 'info' | 'warning' | 'critica';
  campo?: string;
  sugerencia?: string;
}

/**
 * Modelo de Filtros de Reporte
 */
export interface FiltrosReporte {
  fechaInicio?: Date;
  fechaFin?: Date;
  zona?: string;
  estado?: string;
  parquimetros?: number[];
  conDiscrepancias?: boolean;
  pageNumber?: number;
  pageSize?: number;
}

/**
 * Modelo de Resumen Estadístico
 */
export interface ResumenEstadistico {
  totalCortes?: number;
  cortesAbiertos?: number;
  cortesCerrados?: number;
  cortesAnulados?: number;
  totalIngresos?: number;
  promedioPorCorte?: number;
  cortesConDiscrepancia?: number;
  porcentajeDiscrepancia?: number;
  
  // Por estado
  porEstado?: {
    abierto: number;
    cerrado: number;
    anulado: number;
  };
  
  // Por zona
  porZona?: {
    [zona: string]: number;
  };
  
  // Tendencias
  tendencia?: {
    periodo: string;
    ingresos: number;
    cortes: number;
  }[];
  
  // Periodos
  periodo?: {
    fechaInicio: Date;
    fechaFin: Date;
  };
}

/**
 * Modelo de Tendencia
 */
export interface TrendData {
  fecha: Date;
  ingresos: number;
  cantidad: number;
  promedio: number;
  zona?: string;
}

/**
 * Modelo de Análisis de Discrepancia
 */
export interface DiscrepanciaAnalisis {
  id: number;
  corteId: number;
  alias: string;
  zona?: string;
  fechaCorte: Date;
  diferencia: number;
  porcentaje: number;
  causa?: string;
  severidad: 'baja' | 'media' | 'alta' | 'critica';
  estado: 'sin_revisar' | 'revisada' | 'resuelta' | 'pendiente';
  resuelta?: boolean;
  resolucion?: string;
}

/**
 * Modelo de Comparación de Períodos
 */
export interface ComparacionPeriodos {
  periodo1: {
    fechaInicio: Date;
    fechaFin: Date;
    totalIngresos: number;
    totalCortes: number;
    promedio: number;
  };
  periodo2: {
    fechaInicio: Date;
    fechaFin: Date;
    totalIngresos: number;
    totalCortes: number;
    promedio: number;
  };
  variacion: {
    ingresosAbsoluto: number;
    ingresosRelativo: number;
    cortesAbsoluto: number;
    cortesRelativo: number;
  };
}

/**
 * Modelo de Certificado de Corte
 */
export interface CertificadoCorte {
  id: number;
  corteId: number;
  numeroSerie: string;
  fechaEmision: Date;
  totalIngresos: number;
  cantidad: number;
  parquimetro: string;
  zona: string;
  responsable: string;
  firma?: string;
  validado?: boolean;
}

/**
 * Modelo de Validación Automática
 */
export interface ValidacionAutomatica {
  corteId: number;
  validaciones: {
    codigo: string;
    resultado: boolean;
    mensaje: string;
    severidad: 'info' | 'warning' | 'error';
  }[];
  valido: boolean;
  timestamp: Date;
}
