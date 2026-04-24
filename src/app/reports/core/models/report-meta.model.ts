/**
 * Modelo ReportMeta - Metadatos de cualquier reporte
 */
export interface ReportMeta {
  // Generación del reporte
  generadoEn: Date;
  generadoPor: string; // Email del usuario
  version: string; // Versión del formato (ej: "1.0.0")
  
  // Identificación
  id: string; // UUID único del reporte
  nombre: string; // Nombre asignado por usuario
  descripcion?: string;
  
  // Filtros aplicados
  filtrosAplicados: {
    fechaInicio: Date;
    fechaFin: Date;
    diasIncluidosCount: number;
    parquimetroCount: number;
  };
  
  // Tiempo de procesamiento
  tiempoGeneracion: number; // en ms
  estado: 'generando' | 'completado' | 'error' | 'cancelado';
  
  // Estadísticas del reporte
  estadisticas: {
    filasTotales: number;
    registrosProcesados: number;
    registrosExcluidos: number;
    tiempoPromedioPorRegistro: number; // en ms
  };
  
  // Información de descarga/export
  puede_exportar_pdf: boolean;
  puede_exportar_excel?: boolean;
  
  // Versionado
  versionAnterior?: string; // ID del anterior reporte para comparativas
}
